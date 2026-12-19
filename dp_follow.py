# The closing card of the winners announcement (Design & Play): follow Gold Coast Games for game nights and the Agoo Play Store release.
HTML = ('<canvas id="cld" aria-hidden="true"></canvas><div class="rin fol"><div class="fq"><img src="assets/dp-follow.jpg" alt="Scan to follow @gold_coast_games on Instagram"></div>'
        '<div class="ft"><small>Thank you for playing</small><h2>Follow us for what is next</h2>'
        '<ul><li>Epic game nights</li><li>Launching of new social games like Agoo!</li><li>Custom games made for you</li></ul>'
        '<p class="fh">@gold_coast_games</p><p class="fs">Scan the code, or search the name</p></div></div><i>Tap to close</i>')
CSS = ('#rev.follow{background:radial-gradient(circle at 28% 45%,#124A9E,#082D68 78%)!important}'
       '#rev .fol{display:flex;align-items:center;justify-content:center;gap:5vw;width:min(1100px,94vw);text-align:left;flex-wrap:wrap}'
       '#rev .fol .fq img{display:block;width:min(52vh,38vw);min-width:220px;height:auto;border-radius:24px;background:#fff;padding:10px;box-shadow:0 0 0 4px #B8F52C,0 0 60px rgba(255,255,255,.6)}'
       '#rev .fol .ft{flex:1 1 300px;max-width:560px}#rev .fol small{display:block;margin-bottom:1.4vh}'
       '#rev .fol h2{margin:0 0 2.4vh;font:800 clamp(30px,5.6vw,72px)/1.05 "Barlow Condensed",Manrope,sans-serif;text-transform:uppercase;color:#fff;letter-spacing:.005em}'
       '#rev .fol ul{list-style:none;margin:0 0 3vh;padding:0;display:grid;gap:1.2vh}'
       '#rev .fol li{font:700 clamp(17px,2.5vw,30px)/1.25 Manrope,sans-serif;color:#fff;padding-left:1.6em;position:relative}'
       '#rev .fol li:before{content:"";position:absolute;left:0;top:.28em;width:.8em;height:.8em;border-radius:3px;background:#B8F52C;box-shadow:2px 2px 0 rgba(255,255,255,.55)}'
       '#rev .fol .fh{opacity:1!important;display:inline-block;margin:0;padding:.35em .9em;border-radius:999px;background:#D0171B;color:#fff;font:800 clamp(20px,3.2vw,40px) Manrope,sans-serif;box-shadow:0 4px 0 rgba(255,255,255,.55)}'
       '#rev .fol .fs{margin:1.4vh 0 0;font:600 clamp(13px,1.8vw,20px) Manrope,sans-serif;color:#fff;opacity:.85}'
       '#rev.follow i{color:#fff;opacity:.8}'
       '@media(max-width:700px){#rev .fol{flex-direction:column;text-align:center}#rev .fol .fq img{width:min(40vh,70vw)}#rev .fol li{text-align:left}}')

# Pixel clouds: white clouds drifting across a sky, drawn at low resolution and scaled up so every cell is a visible pixel.
JS = (
 'var NT=null;function cloudRun(){var c=$("cld");if(!c)return;var cw=Math.ceil(innerWidth/12),ch=Math.ceil(innerHeight/12);c.width=cw;c.height=ch;var g=c.getContext("2d"),im=g.createImageData(cw,ch),d=im.data,t0=performance.now(),last=0,s=777,i;'
 'if(!NT){NT=new Float32Array(4096);for(i=0;i<4096;i++){s=(s*1664525+1013904223)>>>0;NT[i]=s/4294967296}}'
 'function vn(x,y){var xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf),a=NT[((yi&63)<<6)|(xi&63)],b=NT[((yi&63)<<6)|((xi+1)&63)],c2=NT[(((yi+1)&63)<<6)|(xi&63)],e2=NT[(((yi+1)&63)<<6)|((xi+1)&63)];return a+(b-a)*u+(c2-a)*v+(a-b-c2+e2)*u*v}'
 'function f(ts){if(RPH!=="follow"||!$("cld"))return;requestAnimationFrame(f);if(document.hidden||ts-last<50)return;last=ts;var t=(performance.now()-t0)/1000,x,y,k,n,r,gg,b,e;'
 'for(y=0;y<ch;y++){e=y/ch;for(x=0;x<cw;x++){n=.6*vn(x*.08+t*.12,y*.13)+.4*vn(x*.19+t*.2+9,y*.27+4);n+=((x+y)&1)?.012:-.012;'
 'r=62+e*62;gg=155+e*41;b=232+e*14;'
 'if(n>.7){r=255;gg=255;b=255}else if(n>.63){r=232;gg=245;b=254}else if(n>.57){r=196;gg=228;b=250}'
 'k=(y*cw+x)*4;d[k]=r;d[k+1]=gg;d[k+2]=b;d[k+3]=255}}'
 'g.putImageData(im,0,0)}requestAnimationFrame(f)}\n'
)
CSS += ('#rev.follow{background:#45A9ED!important}'
        '#rev #cld{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;z-index:0;will-change:transform}'
        '#rev .fol{position:relative;z-index:1;background:#082D68;border-radius:34px;padding:5vh 4.5vw;box-shadow:0 10px 0 rgba(8,45,104,.35),0 0 0 4px #fff}'
        '#rev.follow i{position:absolute;z-index:1;color:#082D68;opacity:.9;font-weight:700}')
