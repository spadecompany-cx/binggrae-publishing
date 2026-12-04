"""Re-encode embedded base64 PNG photos inside an SVG as high-quality JPEG (opaque photos only) to cut file size."""
import sys, re, base64, subprocess, tempfile, os
for path in sys.argv[1:]:
    s=open(path).read()
    def rep(m):
        raw=base64.b64decode(m.group(1))
        d=tempfile.mkdtemp(); p=os.path.join(d,'a.png'); j=os.path.join(d,'a.jpg')
        open(p,'wb').write(raw)
        info=subprocess.run(['sips','-g','hasAlpha',p],capture_output=True,text=True).stdout
        subprocess.run(['sips','-s','format','jpeg','-s','formatOptions','90',p,'--out',j],capture_output=True)
        out=open(j,'rb').read()
        print(path, 'png',len(raw)//1024,'KB -> jpg',len(out)//1024,'KB', 'alpha' if 'yes' in info else 'opaque')
        return 'data:image/jpeg;base64,'+base64.b64encode(out).decode()
    s=re.sub(r'data:image/png;base64,([A-Za-z0-9+/=]+)',rep,s)
    open(path,'w').write(s)
