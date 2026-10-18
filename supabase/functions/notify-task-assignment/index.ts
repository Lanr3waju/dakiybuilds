import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

// Sends a "you've been assigned a task" notification via Resend's
// plain REST API (api.resend.com/emails) - called directly with
// fetch rather than their npm SDK, since this runs on Deno and a
// couple of lines of fetch is far less risk than depending on an npm
// package's Deno compatibility.
//
// Requires a RESEND_API_KEY secret to be set on this project
// (Supabase dashboard -> Edge Functions -> notify-task-assignment ->
// Secrets, or `supabase secrets set RESEND_API_KEY=re_xxx`).
// Without a verified sending domain, RESEND_FROM_EMAIL can be left
// unset and this falls back to Resend's default onboarding@resend.dev
// sender, which works immediately but is best swapped for a real
// address on your own domain once one is verified in Resend.
Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization") ?? "";

    const {
      teamMemberId,
      taskName,
      assignedByName,
      projectName,
      projectId,
    } = await req.json();

    if (!teamMemberId || !taskName || !projectId) {
      return new Response(
        JSON.stringify({ error: "teamMemberId, taskName, and projectId are required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const callerClient = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } },
    );

    const {
      data: { user },
    } = await callerClient.auth.getUser();

    if (!user) {
      return new Response(JSON.stringify({ error: "Not authenticated" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const resendApiKey = Deno.env.get("RESEND_API_KEY");
    if (!resendApiKey) {
      return new Response(
        JSON.stringify({ error: "RESEND_API_KEY is not configured for this project yet." }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // Service-role client only to look up the recipient's email/name -
    // never exposed to the browser.
    const adminClient = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const { data: member, error: memberError } = await adminClient
      .from("team_members")
      .select("email, name")
      .eq("id", teamMemberId)
      .eq("project_id", projectId)
      .single();

    if (memberError || !member || !member.email) {
      return new Response(
        JSON.stringify({ error: "Could not find that team member on this project or member has no email address." }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const siteUrl = Deno.env.get("SITE_URL") ?? "https://dakiybuilds.app";
    const fromAddress = Deno.env.get("RESEND_FROM_EMAIL") ?? "dakiyBuilds <notifications@dakiybuilds.com>";
    const greetingName = member.name || "there";
    const byline = assignedByName ? `by ${assignedByName}` : "to you";

    const html = `
      <p>Hi ${greetingName},</p>
      <p>You've been assigned ${byline} to a task${projectName ? ` on <strong>${projectName}</strong>` : ""}:</p>
      <p style="font-size: 16px; font-weight: 600; margin: 16px 0;">${taskName}</p>
      <p><a href="${siteUrl}">Open dakiyBuilds</a> to see the full schedule.</p>
    `;

    const resendRes = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromAddress,
        to: [member.email],
        subject: `You've been assigned: ${taskName}`,
        html,
      }),
    });

    if (!resendRes.ok) {
      const errText = await resendRes.text();
      return new Response(
        JSON.stringify({ error: `Resend API error: ${errText}` }),
        { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
