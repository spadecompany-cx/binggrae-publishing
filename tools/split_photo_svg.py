"""Figma 사진 셰이프 SVG(패턴 채움) → [원본 사진 JPG] + [셰이프 clipPath + <image> 인라인 SVG 스니펫]
셰이프는 고정하고 내부 이미지(<image class="visual__zoom">)만 확대할 수 있도록 분리한다."""
import re, base64, json, sys, os
out = {}
for name in sys.argv[1:]:
    path = f'assets/photo/{name}.svg'
    s = open(path).read()
    W = float(re.search(r'<svg[^>]*\swidth="([\d.]+)"', s).group(1)); H = float(re.search(r'<svg[^>]*\sheight="([\d.]+)"', s).group(1))
    m = re.search(r'<(path|rect)\b([^>]*?)fill="url\(#(pattern[^)]*)\)"([^>]*)/?>', s)
    tag, attrs = m.group(1), (m.group(2) + m.group(4)).replace('/', '').strip()
    attrs = re.sub(r'\sid="[^"]*"', '', ' ' + attrs).strip()
    shape = f'<{tag} {attrs}/>'
    # filter on wrapping group?
    fm = re.search(r'<g[^>]*filter="url\(#([^)]+)\)"[^>]*>\s*<' + tag, s)
    fdef = ''
    key = name.replace('-', '_')
    if fm:
        fid = fm.group(1)
        fdef = re.search(r'<filter id="' + re.escape(fid) + r'".*?</filter>', s, re.S).group(0).replace(f'id="{fid}"', f'id="noise-{key}"')
        fdef = re.sub(r'\s+', ' ', fdef)
    pm = re.search(r'<use xlink:href="#(image[^"]*)" transform="matrix\(([^)]*)\)"', s)
    a, b, c, d, e, f = [float(v) for v in pm.group(2).split()]
    im = re.search(r'<image id="' + pm.group(1) + r'"[^>]*width="([\d.]+)" height="([\d.]+)"[^>]*xlink:href="data:image/(\w+);base64,([^"]+)"', s)
    IW, IH, fmt, data = float(im.group(1)), float(im.group(2)), im.group(3), im.group(4)
    brand = name.replace('-m', '')
    jpg = f'assets/photo/{brand}.jpg'
    if not os.path.exists(jpg):
        open(jpg, 'wb').write(base64.b64decode(data))
    x, y, w, h = e * W, f * H, IW * a * W, IH * d * H
    g_open = f'<g filter="url(#noise-{key})">' if fdef else '<g>'
    snippet = (f'<svg class="visual__svg" viewBox="0 0 {W:g} {H:g}" width="{W:g}" height="{H:g}" aria-hidden="true">'
               f'<defs><clipPath id="shape-{key}">{shape}</clipPath>{fdef}</defs>'
               f'<g clip-path="url(#shape-{key})">{g_open}<image class="visual__zoom" href="{jpg}" x="{x:.2f}" y="{y:.2f}" width="{w:.2f}" height="{h:.2f}" preserveAspectRatio="none"/></g></g></svg>')
    out[name] = snippet
html = open('index.html').read()
for name, snip in out.items():
    pat = re.compile(r'<img src="assets/photo/' + re.escape(name) + r'\.svg"[^>]*>')
    assert pat.search(html), name
    html = pat.sub(snip, html)
open('index.html', 'w').write(html)
print('replaced', list(out))
