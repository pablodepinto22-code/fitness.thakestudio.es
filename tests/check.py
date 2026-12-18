from pathlib import Path
import re, subprocess
root=Path(__file__).resolve().parents[1]/'generica'
pages=list(root.glob('*.html'))
assert len(pages)==4
ids=[]
for page in pages:
    html=page.read_text()
    assert html.count('<h1 ')==1 and html.count('aria-current="page"')==1
    for url in re.findall(r'(?:href|src)="([^"]+)"',html):
        if not url.startswith(('https:', 'mailto:', '#')):
            assert (root/url).is_file(),url
    ids.extend(re.findall('data-open="([^"]+)"',html))
assert len(set(ids))==12
for name in ids+['hero']:
    subprocess.run(['ffprobe','-v','error',root/'media'/(name+'.mp4')],check=True)
print('4 páginas y 13 vídeos verificados')
