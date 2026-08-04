import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function updateSession(request: NextRequest) {
  try {
    let supabaseResponse = NextResponse.next({
      request,
    });

    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!url || !key) {
      return supabaseResponse;
    }

    const supabase = createServerClient(url, key, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    });

    // Prefer cookie session for routing so Edge middleware cannot hang
    // waiting on a network call to Supabase Auth.
    const {
      data: { session },
    } = await supabase.auth.getSession();
    const user = session?.user ?? null;

    // Still refresh tokens when a session exists (best-effort, timed).
    if (session) {
      await Promise.race([
        supabase.auth.getUser(),
        new Promise((resolve) => setTimeout(resolve, 2500)),
      ]).catch(() => null);
    }

    const path = request.nextUrl.pathname;
    const isAuthPage = path === "/login" || path === "/";
    const isPublic = isAuthPage || path.startsWith("/auth");

    if (!user && !isPublic) {
      const redirectUrl = request.nextUrl.clone();
      redirectUrl.pathname = "/login";
      return NextResponse.redirect(redirectUrl);
    }

    if (user && isAuthPage) {
      const redirectUrl = request.nextUrl.clone();
      redirectUrl.pathname = "/dashboard";
      return NextResponse.redirect(redirectUrl);
    }

    return supabaseResponse;
  } catch {
    return NextResponse.next({ request });
  }
}
