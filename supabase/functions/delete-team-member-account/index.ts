import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

// Deletes a person's entire Supabase Auth account - not just their
// membership on one project. Distinct from the regular "Remove"
// action (which only deletes their team_members row for a single
// project) because this is irreversible and affects every project
// they're on across the organization. Restricted to organization
// admins only.
Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization") ?? "";
    const { email, projectId } = await req.json();

    if (!email || !projectId) {
      return new Response(
        JSON.stringify({ error: "email and projectId are required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const callerClient = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } },
    );

    const {
      data: { user: caller },
    } = await callerClient.auth.getUser();

    if (!caller) {
      return new Response(JSON.stringify({ error: "Not authenticated" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Resolve the project's organization, then confirm the caller is
    // an org admin (creator or assigned Super Admin) for it - this is
    // deliberately NOT gated by the regular team_manage permission,
    // since deleting someone's entire account is a bigger action than
    // managing their access to one project.
    const { data: project, error: projectError } = await callerClient
      .from("projects")
      .select("organization_id")
      .eq("id", projectId)
      .single();

    if (projectError || !project) {
      return new Response(JSON.stringify({ error: "Project not found" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: isOrgAdmin } = await callerClient.rpc("is_org_admin", {
      target_org_id: project.organization_id,
    });

    if (!isOrgAdmin) {
      return new Response(
        JSON.stringify({ error: "Only organization admins can delete a person's account." }),
        { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const adminClient = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    // Find the auth user by email - the admin API has no direct
    // "get by email", so page through and match. Fine for
    // organization-scale user counts.
    let targetUserId: string | null = null;
    let page = 1;
    while (!targetUserId) {
      const { data: userPage, error: listError } = await adminClient.auth.admin.listUsers({
        page,
        perPage: 1000,
      });
      if (listError || !userPage || userPage.users.length === 0) break;

      const match = userPage.users.find(
        (u: any) => u.email?.toLowerCase() === email.toLowerCase(),
      );
      if (match) {
        targetUserId = match.id;
        break;
      }
      if (userPage.users.length < 1000) break;
      page += 1;
    }

    if (targetUserId) {
      const { error: deleteError } = await adminClient.auth.admin.deleteUser(targetUserId);
      if (deleteError) {
        return new Response(JSON.stringify({ error: deleteError.message }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    }

    // Clean up every team_members row for this email across the whole
    // organization (not just the current project) - their account no
    // longer exists, so leaving other rows around would show a
    // phantom "active" member with nothing behind it.
    const { data: orgProjects } = await adminClient
      .from("projects")
      .select("id")
      .eq("organization_id", project.organization_id);

    const projectIds = (orgProjects ?? []).map((p) => p.id);
    if (projectIds.length > 0) {
      await adminClient
        .from("team_members")
        .delete()
        .in("project_id", projectIds)
        .ilike("email", email);
    }

    return new Response(
      JSON.stringify({
        success: true,
        accountDeleted: !!targetUserId,
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
