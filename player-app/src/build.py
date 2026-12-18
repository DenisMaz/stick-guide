import re
import os
d=os.path.dirname(os.path.abspath(__file__))+'/'
sh=open(d+'shell.html').read()
app=''.join(open(d+f).read()+'\n' for f in ['app1.js','fr2.js','app0.js','app2.js','app3.js'])
out=sh.replace('/*ENGINE*/',open(d+'engine.js').read()).replace('/*APP*/',app)
assert 'Trio' not in out and 'check the POS' not in out
open(d+'../index.html','w').write(out);print(len(out))
