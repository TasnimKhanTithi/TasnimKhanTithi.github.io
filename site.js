(function(){
var d=document,$=function(s,r){return (r||d).querySelector(s)},$$=function(s,r){return [].slice.call((r||d).querySelectorAll(s))},R=d.documentElement;
// theme
var tb=$('#theme');function dark(){return R.dataset.theme?R.dataset.theme=='dark':matchMedia('(prefers-color-scheme:dark)').matches}
function lab(){tb.textContent=dark()?'Light':'Dark';tb.setAttribute('aria-label','Switch to '+(dark()?'light':'dark')+' theme')}
tb.onclick=function(){R.dataset.theme=dark()?'light':'dark';try{localStorage.theme=R.dataset.theme}catch(e){}lab()};lab();
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',lab);
function press(list,on){list.forEach(function(b){b.setAttribute('aria-pressed',b===on)})}
// scan viewer
var v=$('.view');
if(v&&window.SCANS){var cur=3,m=5,v3=null,mb=$$('.mods button',v),tn=$$('.strip button',v);
 function draw(){var s=SCANS[cur];$('.scan img',v).src='img/scans/'+s.f+'.jpg';$('.scan img',v).alt=s.o+' ultrasound test scan '+s.n;
  $('.scan .gt',v).setAttribute('d',s.gt);$('.scan .pr',v).setAttribute('d',s.p[m]);
  mb.forEach(function(b,i){$('.num',b).textContent=s.d[i].toFixed(1)});press(mb,mb[m]);press(tn,tn[cur]);
  sync();$('#say').textContent=s.o+' scan '+s.n+', Dice '+s.d[m].toFixed(1)+'%';}
 function sync(){if(v3)v3.set({s:SCANS[cur],m:m,gt:$('input[value=gt]',v).checked,pr:$('input[value=pr]',v).checked})}
 var bx=$('.d3',v),md=$$('.modes button',v),tip=$('.tip',v),TIP={relief:'Drag to turn. Height shows brightness in the image, not real depth in the body.',stack:'Drag to turn. Each layer is one model over the same scan, with the expert outline in yellow.'};
 function go(b){var k=b.dataset.m;press(md,b);bx.hidden=!k;$('.ht',v).hidden=k!='relief';tip.hidden=!k;tip.textContent=TIP[k]||'';if(k)v3.show(k)}
 try{bx.hidden=false;v3=window.View3D&&View3D(bx,mb.map(function(b){return $('span',b).textContent}));bx.hidden=true}catch(e){v3=null;bx.hidden=true}
 if(v3){$('.modes',v).hidden=false;md.forEach(function(b){b.onclick=function(){go(b)}});$('.ht input',v).oninput=function(){v3.height(this.value/100)};go(md[0])}
 mb.forEach(function(b,i){b.onclick=function(){m=i;draw()}});tn.forEach(function(b,i){b.onclick=function(){cur=i;draw()}});
 $$('input[type=checkbox]',v).forEach(function(c){c.onchange=function(){$('.scan .'+c.value,v).classList.toggle('hide',!c.checked);sync()}});draw();}
// dice bars
var bars=$('#dice');
if(bars){var D=JSON.parse(bars.dataset.v),rows=$$('.bars>div',bars),sb=$$('.seg button',bars);
 sb.forEach(function(b,k){b.onclick=function(){press(sb,b);rows.forEach(function(r,i){$('i',r).style.width=D[i][k]+'%';$('b',r).textContent=D[i][k].toFixed(2)+'%'})}});}
// Haar transform, same four filters as DWT_Haar in the thesis code
var hv=$('#haar');
if(hv){var hb=$$('.seg button',hv),cs=$$('canvas',hv);
 var run=function(f){var im=new Image();im.onload=function(){var N=250,H=N/2,c=d.createElement('canvas');c.width=c.height=N;var x=c.getContext('2d');x.drawImage(im,0,0,N,N);var p=x.getImageData(0,0,N,N).data;
  var g=function(i,j){var q=(j*N+i)*4;return .299*p[q]+.587*p[q+1]+.114*p[q+2]};
  var o=cs.map(function(k){k.width=k.height=H;return k.getContext('2d').createImageData(H,H)});
  for(var j=0;j<H;j++)for(var i=0;i<H;i++){var a=g(2*i,2*j),b=g(2*i+1,2*j),e=g(2*i,2*j+1),h=g(2*i+1,2*j+1);
   [(a+b+e+h)/4,Math.abs(a+b-e-h)*2.5,Math.abs(a-b+e-h)*2.5,Math.abs(a-b-e+h)*2.5].forEach(function(z,k){var q=(j*H+i)*4,t=o[k].data;t[q]=t[q+1]=t[q+2]=z;t[q+3]=255})}
  cs.forEach(function(k,n){k.getContext('2d').putImageData(o[n],0,0)})};im.src='img/scans/'+f+'.jpg'};
 hb.forEach(function(b){b.onclick=function(){press(hb,b);run(b.dataset.f)}});run(hb[0].dataset.f);}
// URL features, ported from engineer_features() in app.py
var ui=$('#u');
if(ui){var out=$('.feat'),cnt=function(s,r){return (s.match(r)||[]).length};
 var feats=function(raw){var u=raw.trim(),st=u.replace(/^[a-zA-Z][a-zA-Z0-9+.\-]*:\/\//,''),h=st.split(/[\/?#]/)[0].toLowerCase(),i=st.search(/[\/?#]/),rest=i<0?'':st.slice(i+1),path=rest.split(/[?#]/)[0],qm=rest.match(/\?([^#]*)/),q=qm?qm[1]:'',C={},ch=Array.from(u),n=ch.length;
  ch.forEach(function(c){C[c]=(C[c]||0)+1});var en=0;for(var k in C)en-=C[k]/n*Math.log2(C[k]/n);
  var ip=/^\d{1,3}(\.\d{1,3}){3}$/.test(h),dg=cnt(u,/\d/g),yn=function(b){return b?'yes':'no'};
  return [['URL length',n],['Host length',h.length],['Path length',path.length],['Query length',q.length],['Dots',cnt(u,/\./g)],['Hyphens',cnt(u,/-/g)],['@ signs',cnt(u,/@/g)],['= signs',cnt(u,/=/g)],['% signs',cnt(u,/%/g)],['Slashes',cnt(u,/\//g)],['Digits',dg],['Digit ratio',(n?dg/n:0).toFixed(3)],['Subdomain dots',Math.max(0,cnt(h,/\./g)-1)],['Entropy',Math.max(0,en).toFixed(3)],['Ending',ip?'IP':(h.split('.').pop()||'unknown').slice(0,14)],['Host is an IP',yn(ip),ip],['Starts with https',yn(/^https:\/\//i.test(u))],['Shortener',yn(/(?:bit\.ly|goo\.gl|tinyurl|t\.co|ow\.ly|is\.gd|buff\.ly|adf\.ly|bitly)/i.test(h)),/(?:bit\.ly|goo\.gl|tinyurl|t\.co|ow\.ly|is\.gd|buff\.ly|adf\.ly|bitly)/i.test(h)],['Suspicious word',yn(/(?:login|secure|account|update|free|bonus|verify|bank|confirm|signin|password|paypal|webscr|ebayisapi)/i.test(u)),/(?:login|secure|account|update|free|bonus|verify|bank|confirm|signin|password|paypal|webscr|ebayisapi)/i.test(u)]]};
 var show=function(){out.textContent='';feats(ui.value).forEach(function(f){var r=d.createElement('div'),a=d.createElement('dt'),b=d.createElement('dd');if(f[2])r.className='on';a.textContent=f[0];b.textContent=f[1];b.className='num';r.append(a,b);out.append(r)})};
 ui.oninput=show;$$('.ex button').forEach(function(b){b.onclick=function(){ui.value=b.dataset.u;show()}});show();}
// table diagram
var er=$('.erd');
if(er){var gs=$$('g[role]',er),ls=$$('line',er),say=$('#rel'),pick=null;
 var mark=function(t){var near={};near[t]=1;ls.forEach(function(l){var on=l.dataset.a==t||l.dataset.b==t;l.classList.toggle('on',!!t&&on);l.classList.toggle('dim',!!t&&!on);if(on)near[l.dataset.a]=near[l.dataset.b]=1});
  gs.forEach(function(g){g.classList.toggle('on',g.dataset.t==t);g.classList.toggle('dim',!!t&&!near[g.dataset.t]);g.setAttribute('aria-pressed',g.dataset.t==t)});
  say.textContent=t?t+': '+(ls.filter(function(l){return l.dataset.a==t||l.dataset.b==t}).map(function(l){return l.dataset.a==t?'points to '+l.dataset.b:'used by '+l.dataset.a}).join(', ')):'Pick a table to see its links.'};
 gs.forEach(function(g){var go=function(){pick=pick==g.dataset.t?null:g.dataset.t;mark(pick)};g.onclick=go;g.onkeydown=function(e){if(e.key=='Enter'||e.key==' '){e.preventDefault();go()}}});}
// copy email
var cp=$('#copy');if(cp)cp.onclick=function(){navigator.clipboard.writeText('tasnimtithi41@gmail.com').then(function(){cp.textContent='Copied'},function(){cp.textContent='tasnimtithi41@gmail.com'})};
})();
