import { NextResponse } from 'next/server';

export const config = {
  matcher: [
    /*
     * Match all paths except for:
     * 1. /api routes
     * 2. /_next (Next.js internals)
     * 3. /_static (inside /public)
     * 4. all root files inside /public (e.g. favicon.ico)
     */
    '/((?!api/|_next/|_static/|_vercel|.*\\.[a-zA-Z0-9]+$).*)',
  ],
};

export default function middleware(req) {
  const url = req.nextUrl;
  console.log("MIDDLEWARE RAN FOR:", url.pathname);

  // Early exit for static files or API routes (fallback in case matcher fails)
  if (url.pathname.includes('.') || url.pathname.startsWith('/api') || url.pathname.startsWith('/_next')) {
    return NextResponse.next();
  }

  // Authentication check for root and login pages
  if (url.pathname === '/' || url.pathname === '/login') {
    const accessToken = req.cookies.get('access_token')?.value;
    const refreshToken = req.cookies.get('refresh_token')?.value;
    
    // If user has any auth token, redirect them to appropriate dashboard
    if (accessToken || refreshToken) {
      const userRole = req.cookies.get('user_role')?.value;
      if (userRole === 'MAIN_ADMIN') {
        return NextResponse.redirect(new URL('/admin/dashboard', req.url));
      } else {
        return NextResponse.redirect(new URL('/dashboard', req.url));
      }
    }
  }

  // Get hostname of request (e.g. abc.dentcare360.in, localhost:3000)
  let hostname = req.headers.get('host') || 'localhost:3000';

  // Remove port if present
  hostname = hostname.split(':')[0];

  // Define the root domains we expect
  const rootDomains = ['dentcare360.in', 'localhost'];

  // Check if this is a subdomain (i.e. not the root domain and not exactly 'www.rootdomain')
  // For example, if hostname is 'abc.dentcare360.in', the subdomain is 'abc'.
  let isSubdomain = false;
  let subdomain = '';

  for (const root of rootDomains) {
    if (hostname.endsWith(`.${root}`) && hostname !== `www.${root}`) {
      isSubdomain = true;
      subdomain = hostname.replace(`.${root}`, '');
      break;
    }
  }

  // If we are on a valid subdomain, rewrite the request to the dynamic `/[domain]` route.
  if (isSubdomain && subdomain) {
    // We rewrite the URL to /_sites/[subdomain] or just /[subdomain]
    // Since our app directory will have app/[domain]/page.jsx, we rewrite to /[domain]
    const rewriteUrl = new URL(`/${subdomain}${url.pathname}`, req.url);
    rewriteUrl.search = url.search;
    return NextResponse.rewrite(rewriteUrl);
  }

  // Otherwise, let the request proceed normally
  return NextResponse.next();
}
