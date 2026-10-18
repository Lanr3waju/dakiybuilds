import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

// Notifies every OTHER member of a boardroom when a new message is
// posted. Same Resend-via-fetch pattern as notify-task-assignment -
// see that function for the reasoning on using plain fetch instead of
// an npm SDK on Deno.
Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization") ?? "";
    const { boardroomId, senderName, messageBody, projectId, projectName } = await req.json();

    if (!boardroomId || !projectId) {
      return new Response(
        JSON.stringify({ error: "boardroomId and projectId are required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // Caller-scoped client (carries their session) - used both to
    // identify who's calling and to verify boardroom membership via
    // is_boardroom_member, which reads auth.uid() internally. This is
    // the real security boundary: without it, anyone with a leaked
    // boardroom UUID could trigger fabricated notification emails to
    // real members without ever having posted a real message.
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

    const { data: isMember, error: memberCheckError } = await callerClient.rpc(
      "is_boardroom_member",
      { target_boardroom_id: boardroomId },
    );

    if (memberCheckError || !isMember) {
      return new Response(
        JSON.stringify({ error: "You are not a member of this boardroom." }),
        { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const resendApiKey = Deno.env.get("RESEND_API_KEY");
    if (!resendApiKey) {
      return new Response(
        JSON.stringify({ error: "RESEND_API_KEY is not configured for this project yet." }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // Service-role client only from here on - to look up recipient
    // emails (team_members isn't otherwise readable across the whole
    // roster by a regular member). Never exposed to the browser.
    const adminClient = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const { data: members, error: membersError } = await adminClient
      .from("boardroom_members")
      .select("team_members(email, name, user_id)")
      .eq("boardroom_id", boardroomId);

    if (membersError) {
      return new Response(JSON.stringify({ error: membersError.message }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const recipients = (members || [])
      .map((m: any) => m.team_members)
      .filter((tm: any) => tm && tm.email && tm.user_id !== user.id);

    if (recipients.length === 0) {
      return new Response(JSON.stringify({ success: true, notified: 0 }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const siteUrl = Deno.env.get("SITE_URL") ?? "https://dakiybuilds.app";
    const fromAddress = Deno.env.get("RESEND_FROM_EMAIL") ?? "dakiyBuilds <notifications@dakiybuilds.com>";
    const truncatedBody = (messageBody || "").slice(0, 200);

    const results = await Promise.all(
      recipients.map((r: any) =>
        fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${resendApiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: fromAddress,
            to: [r.email],
            subject: `New message${projectName ? ` on ${projectName}` : ""} from ${senderName || "a team member"}`,
            html: `
              <p>Hi ${r.name || "there"},</p>
              <p><strong>${senderName || "Someone"}</strong> sent a new message${projectName ? ` on <strong>${projectName}</strong>` : ""}:</p>
              <p style="padding: 12px; background: #f5f5f5; border-radius: 6px;">${truncatedBody}</p>
              <p><a href="${siteUrl}">Open dakiyBuilds</a> to reply.</p>
            `,
          }),
        })
      )
    );

    const failedCount = results.filter((r) => !r.ok).length;

    return new Response(
      JSON.stringify({ success: true, notified: recipients.length - failedCount, failed: failedCount }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
