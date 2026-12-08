import pathlib
d=pathlib.Path(__file__).parent
s=(d/'shell.html').read_text()
for k,f in [('ENGINE','engine.js'),('DATA','data.js'),('APP','app.js')]:
    s=s.replace(f'/*{k}*/',(d/f).read_text())
(d/'index.html').write_text(s)
print('ok',len(s))
import shutil
(d/'deploy'/'public'/'vendor').mkdir(parents=True,exist_ok=True)
shutil.copy(d/'index.html', d/'deploy'/'public'/'index.html')
for f in (d/'vendor').glob('*.js'): shutil.copy(f, d/'deploy'/'public'/'vendor'/f.name)
