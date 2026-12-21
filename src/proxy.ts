import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Proxy (ex-middleware) : rafraîchit la session Supabase et protège /admin.
 * La vérification du rôle se fait ensuite côté serveur dans le layout de l'espace admin.
 */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    return request.nextUrl.pathname.startsWith("/admin/connexion") ? response : NextResponse.redirect(new URL("/admin/connexion", request.url));
  }
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  const { data } = await supabase.auth.getUser();
  const isLogin = request.nextUrl.pathname.startsWith("/admin/connexion");
  if (!data.user && !isLogin) {
    const to = new URL("/admin/connexion", request.url);
    to.searchParams.set("suite", request.nextUrl.pathname);
    return NextResponse.redirect(to);
  }
  if (data.user && isLogin) return NextResponse.redirect(new URL("/admin", request.url));
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  response.headers.set("Cache-Control", "no-store");
  return response;
}

export const config = { matcher: ["/admin/:path*"] };
