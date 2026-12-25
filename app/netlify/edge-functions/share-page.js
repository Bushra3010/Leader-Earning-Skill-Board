// Netlify version of api/share-page.js: serves the app for /p/:slug with
// Open Graph tags filled in, so WhatsApp, Facebook and Telegram show a preview card.

// Public values: the same ones ship inside the website and the app.
const SUPABASE_URL = 'https://oiqdtjayfepkahcdfeja.supabase.co'
const SUPABASE_KEY = 'sb_publishable_jqUex_FI0sVLAElLkLwwiw_qauLDblG'

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

async function getProduct(slug) {
  if (!/^[a-z0-9-]{1,120}$/.test(slug)) return null
  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/products?slug=eq.${slug}&active=eq.true&select=title,subtitle,pitch,price,billing,duration,image_url&limit=1`, { headers: { apikey: SUPABASE_KEY } })
    if (!r.ok) return null
    return (await r.json())[0] ?? null
  } catch { return null }
}

export default async function handler(request, context) {
  const { origin, href } = new URL(request.url)
  const [shell, p] = await Promise.all([fetch(new URL('/index.html', origin)), getProduct(String(context.params?.slug ?? ''))])
  if (!shell.ok) return context.next()
  let html = await shell.text()
  if (p) {
    const title = `${p.title.trim()} — ₹${Number(p.price).toLocaleString('en-IN')}${p.billing === 'monthly' ? '/month' : ''}`
    const desc = [`${(p.pitch || p.subtitle || '').trim()}${p.duration ? ` • ${p.duration.trim()}` : ''}`, 'Leaders Earning & Skill Board'].filter(Boolean).join(' | ')
    const tags = [
      `<meta property="og:site_name" content="Leaders Earning &amp; Skill Board" />`,
      `<meta property="og:type" content="product" />`,
      `<meta property="og:title" content="${esc(title)}" />`,
      `<meta property="og:description" content="${esc(desc)}" />`,
      `<meta property="og:image" content="${esc(p.image_url || `${origin}/logo.jpeg`)}" />`,
      `<meta property="og:url" content="${esc(href)}" />`,
      `<meta name="description" content="${esc(desc)}" />`,
      `<meta name="twitter:card" content="${p.image_url ? 'summary_large_image' : 'summary'}" />`,
    ].join('\n    ')
    // Replacement functions, so "$" in product text is never treated as a pattern.
    html = html.replace(/<title>[^<]*<\/title>/, () => `<title>${esc(title)} | Leaders</title>`).replace('</head>', () => `    ${tags}\n  </head>`)
  }
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=0, s-maxage=300' } })
}

export const config = { path: '/p/:slug' }
