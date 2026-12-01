import { createClient } from "@supabase/supabase-js";

let supabaseAdmin = null;

export function getSupabaseAdmin() {
  if (!supabaseAdmin) {
    supabaseAdmin = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY
    );
  }
  return supabaseAdmin;
}

// The Supabase user behind the request's "Authorization: Bearer <access token>" header.
export async function getRequestUser(request) {
  const authHeader = request.headers.get("authorization") || "";
  const token = authHeader.replace(/^Bearer\s+/i, "");
  if (!token) {
    return { error: "UNAUTHORIZED", status: 401 };
  }

  const { data: { user }, error: userError } = await getSupabaseAdmin().auth.getUser(token);
  if (userError || !user) {
    return { error: "UNAUTHORIZED", status: 401 };
  }

  return { user };
}

export async function requireAdmin(request) {
  const supabaseAdmin = getSupabaseAdmin();

  const { user, error, status } = await getRequestUser(request);
  if (error) {
    return { error, status };
  }

  const { data: roleRow, error: roleError } = await supabaseAdmin
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id)
    .single();

  if (roleError || roleRow?.role !== "admin") {
    return { error: "FORBIDDEN", status: 403 };
  }

  return { supabaseAdmin, userId: user.id };
}
