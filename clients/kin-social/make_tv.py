import json,base64
def du(p,m='image/png'): return 'data:%s;base64,%s'%(m,base64.b64encode(open(p,'rb').read()).decode())
d=json.load(open('clients/kin-social/deck.json',encoding='utf8'))
slim=[{k:x[k] for k in ('card','en','for','session')} for x in d]
t=open('clients/kin-social/tv.src.html',encoding='utf8').read()
t=t.replace('__DECK__',json.dumps(slim,ensure_ascii=False)).replace('__GCG__',du('assets/gcg-logo.png')).replace('__KINT__',du('clients/kin-social/logo-t.png')).replace('__KIN__',du('clients/kin-social/logo.png'))
open('clients/kin-social/tv.html','w',encoding='utf8').write(t); print(len(t)//1024,'KB')

a=t
a=a.replace('<!doctype html><html lang=en><head><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">','')
a=a.replace('</head><body>\n<div id=app></div>','<div id=app></div>').replace('</body></html>','')
open('clients/kin-social/tv-artifact.html','w',encoding='utf8').write(a); print('artifact variant',len(a)//1024,'KB')
