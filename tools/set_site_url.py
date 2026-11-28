#!/usr/bin/env python3
"""After the first deploy: python3 tools/set_site_url.py https://your-site.pages.dev
Writes canonical, og:url, an absolute og:image and "url" in the Person JSON-LD into index.html, and public/sitemap.xml."""
import re, sys, pathlib, datetime
if len(sys.argv) < 2: sys.exit(__doc__)
url = sys.argv[1].rstrip('/')
root = pathlib.Path(__file__).resolve().parent.parent
p = root / 'index.html'; s = p.read_text()
s = re.sub(r'\s*<link rel="canonical"[^>]*>', '', s)
s = re.sub(r'\s*<meta property="og:url"[^>]*>', '', s)
s = s.replace('<meta property="og:image" content="/og.png" />', f'<meta property="og:image" content="{url}/og.png" />')
s = re.sub(r'<meta property="og:image" content="https?://[^"]*/og.png" />', f'<meta property="og:image" content="{url}/og.png" />', s)
s = s.replace('<meta property="og:type" content="website" />', f'<meta property="og:type" content="website" />\n    <meta property="og:url" content="{url}/" />\n    <link rel="canonical" href="{url}/" />')
s = re.sub(r'"@type":"Person","name":"Julien C. McClanahan"(,"url":"[^"]*")?', f'"@type":"Person","name":"Julien C. McClanahan","url":"{url}/"', s)
p.write_text(s)
(root / 'public' / 'sitemap.xml').write_text(f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>{url}/</loc><lastmod>{datetime.date.today()}</lastmod></url>\n</urlset>\n')
(root / 'public' / 'robots.txt').write_text(f'User-agent: *\nAllow: /\nSitemap: {url}/sitemap.xml\n')
print('set', url)
