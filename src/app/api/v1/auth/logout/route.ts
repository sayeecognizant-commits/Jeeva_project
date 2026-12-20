import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/config/env";
import { assertSameOrigin } from "@/lib/security/csrf";
import { apiErrorResponse } from "@/lib/security/errors";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      await supabase.auth.signOut();
    }

    const accept = request.headers.get("accept") ?? "";
    if (accept.includes("application/json")) {
      return NextResponse.json({ ok: true, data: { signedOut: true } });
    }
    return NextResponse.redirect(new URL("/", request.url), { status: 303 });
  } catch (err) {
    return apiErrorResponse(err);
  }
}
