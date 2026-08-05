import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

// Supabase enforces a strict default rate limit on auth emails
// (invite/recovery/magic-link) - typically once per address within a
// short cooldown window, and a low overall hourly cap if using
// Supabase's built-in email sender rather than a custom SMTP provider.
// Repeated testing against the same addresses trips this easily.
// Detect it and say so plainly instead of forwarding a cryptic raw
// error.
function isRateLimitError(message: string | undefined): boolean {
  if (!message) return false;
  const m = message.toLowerCase();
  return (
    m.includes("rate limit") ||
    m.includes("only request this once every") ||
    m.includes("too many requests")
  );
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization") ?? "";

    const {
      email,
      name,
      role,
      projectId,
      projectName,
      organizationName,
      mode = "invite",
    } = await req.json();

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
      data: { user },
    } = await callerClient.auth.getUser();

    if (!user) {
      return new Response(JSON.stringify({ error: "Not authenticated" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: canManage } = await callerClient.rpc(
      "has_project_permission",
      { target_project_id: projectId, permission_key: "team_manage" },
    );

    if (!canManage) {
      return new Response(
        JSON.stringify({ error: "You do not have permission to invite team members to this project" }),
        { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const adminClient = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const siteUrl = Deno.env.get("SITE_URL") ?? "https://dakiybuilds.vercel.app";
    const redirectTo = `${siteUrl}/auth/set-password`;

    const rateLimitMessage =
      "You're re-sending to this address too quickly - Supabase limits how often the same email can receive an auth email (usually once per minute, and a low hourly total on the free/default email sender). Wait a bit and try again. If this keeps happening, consider connecting a custom SMTP provider in Supabase's Auth settings for reliable delivery.";

    const sendRecoveryEmail = async () => {
      return await adminClient.auth.resetPasswordForEmail(email, { redirectTo });
    };

    if (mode === "resend") {
      const { error } = await sendRecoveryEmail();
      if (error) {
        return new Response(
          JSON.stringify({
            error: isRateLimitError(error.message) ? rateLimitMessage : error.message,
          }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }
      return new Response(JSON.stringify({ success: true }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data, error } = await adminClient.auth.admin.inviteUserByEmail(
      email,
      {
        redirectTo,
        data: {
          invited_name: name || null,
          invited_role: role || null,
          invited_project_id: projectId,
          invited_project_name: projectName || null,
          invited_organization_name: organizationName || null,
        },
      },
    );

    if (error) {
      if (isRateLimitError(error.message)) {
        return new Response(JSON.stringify({ error: rateLimitMessage }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const alreadyExists =
        error.message?.toLowerCase().includes("already") ||
        (error as { code?: string }).code === "email_exists";

      if (alreadyExists) {
        const { error: recoveryError } = await sendRecoveryEmail();
        if (!recoveryError) {
          return new Response(
            JSON.stringify({
              success: true,
              note: "This email already had a pending account, so a fresh set-password link was sent instead of a new invite.",
            }),
            { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
          );
        }
        return new Response(
          JSON.stringify({
            error: isRateLimitError(recoveryError.message)
              ? rateLimitMessage
              : "This email is already registered, and resending also failed. Try again shortly.",
          }),
          { status: 409, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }

      return new Response(JSON.stringify({ error: error.message }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ success: true, userId: data.user?.id }), {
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
