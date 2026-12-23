import json,base64
def du(p): return 'data:image/png;base64,'+base64.b64encode(open(p,'rb').read()).decode()
d=json.load(open('clients/kin-social/deck.json',encoding='utf8'))
slim=[{k:x[k] for k in ('card','en','for','session')} for x in d]
t=open('clients/kin-social/tv.src.html',encoding='utf8').read()
t=t.replace('__DECK__',json.dumps(slim,ensure_ascii=False)).replace('__GCG__',du('assets/gcg-logo.png')).replace('__KINT__',du('clients/kin-social/logo-t.png')).replace('__KIN__',du('clients/kin-social/logo.png')).replace('__IGQR__','data:image/png;base64,'+base64.b64encode(open('clients/kin-social/ig-gcg.png','rb').read()).decode()).replace('__IGKIN__','data:image/png;base64,'+base64.b64encode(open('clients/kin-social/ig-kin.png','rb').read()).decode()).replace('__POSTER__','data:image/jpeg;base64,'+base64.b64encode(open('clients/kin-social/poster-tv.jpg','rb').read()).decode())
open('kin-host.html','w',encoding='utf8').write(t)
c=open('clients/kin-social/team.src.html',encoding='utf8').read().replace('__KIN__',du('clients/kin-social/logo.png'))
open('kin-team.html','w',encoding='utf8').write(c)
d2=open('clients/kin-social/door.src.html',encoding='utf8').read().replace('__GIFTJ__',open('clients/kin-social/gifts.json',encoding='utf8').read()).replace('__KIN__',du('clients/kin-social/logo-door.png'))
open('kin-door.html','w',encoding='utf8').write(d2)
print('host',len(t)//1024,'KB; team',len(c)//1024,'KB')
