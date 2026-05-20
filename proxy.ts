import createIntlMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const intlMiddleware = createIntlMiddleware(routing);

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Supabase redirects sometimes land at /?code= — forward to /auth/callback
  const isRoot = pathname === "/" || /^\/[a-z]{2}\/?$/.test(pathname);
  if (isRoot && request.nextUrl.searchParams.has("code")) {
    const callbackUrl = request.nextUrl.clone();
    callbackUrl.pathname = "/auth/callback";
    return NextResponse.redirect(callbackUrl);
  }

  // Run intl middleware first so locale cookies/headers are set on the response
  const intlResponse = intlMiddleware(request);

  // Build a Supabase client that writes session cookies onto intlResponse
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            intlResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Protected: /dashboard or /en/dashboard (any locale prefix)
  const isDashboard =
    pathname.startsWith("/dashboard") ||
    /^\/[a-z]{2}\/dashboard/.test(pathname);

  if (isDashboard && !user) {
    return NextResponse.redirect(new URL("/auth/login", request.url));
  }

  // Redirect authenticated users away from public/auth pages
  const isPublicOrAuth =
    isRoot ||
    pathname.startsWith("/auth/") ||
    /^\/[a-z]{2}\/auth\//.test(pathname);

  if (user && isPublicOrAuth) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return intlResponse;
}

export const config = {
  matcher: [
    /*
     * Match all paths EXCEPT:
     * - /api/*              API routes
     * - /auth/callback      Supabase OAuth callback
     * - /_next/*            Next.js internals
     * - /_vercel/*          Vercel internals
     * - paths with a dot    static files (.xml .txt .ico .svg .jpg .png …)
     *                       → keeps /sitemap.xml and /robots.txt out of i18n
     */
    "/((?!api|auth/callback|_next|_vercel|.*\\..*).*)",
  ],
};
