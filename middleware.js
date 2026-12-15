// Only the neutral entry points use IP location. Explicit links always win.
export const config = {
  matcher: ['/', '/index.html', '/pt/:path*', '/en/:path*',
    '/as-beauty.html', '/dra-siglena.html', '/marcelo-neto-advocacia.html',
    '/vanessa-antunes.html', '/vitoria-pamplona.html', '/cp-volei.html']
}

const euro = new Set('AD AT BE BG CY DE EE ES FI FR GR HR IE IT LT LU LV MC ME MT NL PT SI SK SM VA XK'.split(' '))

export default function middleware(request) {
  const url = new URL(request.url)
  const country = request.headers.get('x-vercel-ip-country')
  const pref = request.headers.get('cookie')?.match(/(?:^|;\s*)vx_pref=(pt|en)-(brl|usd|eur|gbp)(?:;|$)/)
  const language = url.pathname.match(/^\/(en|pt)(?:\/|$)/)?.[1] || pref?.[1] ||
    (country === 'BR' || country === 'PT' ? 'pt' : 'en')
  const currency = pref?.[2] || (country === 'BR' ? 'brl' : country === 'GB' ? 'gbp' : euro.has(country) ? 'eur' : 'usd')
  const file = url.pathname.replace(/^\/(?:en|pt)(?:\/|$)|^\//, '').replace(/^index\.html$/, '')
  url.pathname = '/' + language + '-' + currency + '/' + file
  return new Response(null, {
    status: 307,
    headers: { Location: url.href, 'Cache-Control': 'private, no-store' }
  })
}
