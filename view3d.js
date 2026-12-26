// 3D views for the scan viewer. Plain WebGL, no library.
// relief: surface height = pixel brightness. stack: one layer per model.
window.View3D=function(box,names){
var cv=box.querySelector('canvas'),gl=cv.getContext('webgl',{antialias:true,alpha:false});if(!gl)return null;
var N=125,yaw=-.5,pitch=.85,mode='relief',H=.35,st=null,img=null,hts=null,sway=!matchMedia('(prefers-reduced-motion:reduce)').matches,vis=true,raf=0,t0=0,tok=0;
function sh(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o}
var P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,'attribute vec3 p;attribute vec3 n;uniform mat4 m;varying vec2 u;varying float l;void main(){u=p.xy*.5+.5;l=.62+.5*max(0.,dot(normalize(n),normalize(vec3(-.4,.5,.9))));gl_Position=m*vec4(p,1.);}'));
gl.attachShader(P,sh(gl.FRAGMENT_SHADER,'precision mediump float;varying vec2 u;varying float l;uniform sampler2D t;uniform vec4 c;uniform float f;void main(){vec4 k=texture2D(t,vec2(u.x,1.-u.y));gl_FragColor=mix(vec4(k.rgb*l*1.15+.02,1.),c,f);}'));
gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS))return null;gl.useProgram(P);
var A=gl.getAttribLocation(P,'p'),B=gl.getAttribLocation(P,'n'),Um=gl.getUniformLocation(P,'m'),Uc=gl.getUniformLocation(P,'c'),Uf=gl.getUniformLocation(P,'f');
gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.clearColor(.04,.067,.075,1);
var tex=gl.createTexture(),mesh=gl.createBuffer(),idx=gl.createBuffer(),rib=[],ix=new Uint16Array((N-1)*(N-1)*6),q=0;
for(var j=0;j<N-1;j++)for(var i=0;i<N-1;i++){var a=j*N+i;ix[q++]=a;ix[q++]=a+1;ix[q++]=a+N;ix[q++]=a+1;ix[q++]=a+N+1;ix[q++]=a+N}
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,idx);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW);
function hAt(x,y){if(mode!='relief')return 0;var u=Math.min(N-1.001,Math.max(0,x/250*(N-1))),v=Math.min(N-1.001,Math.max(0,y/250*(N-1))),i=u|0,j=v|0,f=u-i,g=v-j;return H*((hts[j*N+i]*(1-f)+hts[j*N+i+1]*f)*(1-g)+(hts[j*N+N+i]*(1-f)+hts[j*N+N+i+1]*f)*g)}
function heights(){var c=document.createElement('canvas');c.width=c.height=N;var x=c.getContext('2d');x.drawImage(img,0,0,N,N);var d=x.getImageData(0,0,N,N).data,h=new Float32Array(N*N),i;for(i=0;i<N*N;i++)h[i]=(d[i*4]+d[i*4+1]+d[i*4+2])/765;
 for(var r=0;r<2;r++){var o=new Float32Array(N*N);for(var j=0;j<N;j++)for(i=0;i<N;i++){var s=0,k=0;for(var b=-1;b<2;b++)for(var a=-1;a<2;a++)if(i+a>=0&&i+a<N&&j+b>=0&&j+b<N){s+=h[(j+b)*N+i+a];k++}o[j*N+i]=s/k}h=o}hts=h}
function surface(){var v=new Float32Array(N*N*6),k=0,z=function(i,j){return mode=='relief'?H*hts[Math.min(N-1,Math.max(0,j))*N+Math.min(N-1,Math.max(0,i))]:0},e=2/(N-1);
 for(var j=0;j<N;j++)for(var i=0;i<N;i++){v[k++]=i*e-1;v[k++]=1-j*e;v[k++]=z(i,j);v[k++]=(z(i-1,j)-z(i+1,j))/(2*e);v[k++]=(z(i,j+1)-z(i,j-1))/(2*e);v[k++]=1}
 gl.bindBuffer(gl.ARRAY_BUFFER,mesh);gl.bufferData(gl.ARRAY_BUFFER,v,gl.DYNAMIC_DRAW)}
function ribbon(path,z,w,c){(path.match(/M[^Z]+/g)||[]).forEach(function(s){var p=s.slice(1).split('L').map(function(a){return a.split(' ').map(Number)}),n=p.length,v=[];
 for(var i=0;i<=n;i++){var a=p[(i+n-1)%n],b=p[i%n],d=p[(i+1)%n],x=d[0]-a[0],y=d[1]-a[1],l=Math.hypot(x,y)||1,X=-y/l*w,Y=x/l*w,h=hAt(b[0],b[1])+z;
  v.push((b[0]+X)/125-1,1-(b[1]+Y)/125,h,0,0,1,(b[0]-X)/125-1,1-(b[1]-Y)/125,h,0,0,1)}
 var f=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,f);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);rib.push({b:f,n:v.length/6,c:c})})}
var cx=0,cy=0,GAP=.2,labs=names.map(function(t){var s=document.createElement('span');s.textContent=t;box.append(s);return s});
function build(){if(!st||!hts)return;rib.forEach(function(r){gl.deleteBuffer(r.b)});rib=[];surface();var g=(st.s.gt.match(/[-\d.]+ [-\d.]+/g)||[]).map(function(a){return a.split(' ').map(Number)});cx=cy=0;g.forEach(function(a){cx+=a[0]/g.length;cy+=a[1]/g.length});cx=cx/125-1;cy=1-cy/125;var Y=[1,.77,.27],G=[.25,.88,.8];
 if(mode=='relief'){if(st.gt)ribbon(st.s.gt,.022,1.5,Y.concat(1));if(st.pr)ribbon(st.s.p[st.m],.03,1.5,G.concat(1))}
 else for(var i=0;i<6;i++){var on=i==st.m,z=GAP*(i+1);if(st.gt)ribbon(st.s.gt,z,.8,Y.concat(on?.9:.4));if(st.pr)ribbon(st.s.p[i],z+.002,on?2:1.1,on?G.concat(1):[.75,.84,.86,.75])}
 kick()}
function mul(a,b){var o=[];for(var c=0;c<4;c++)for(var r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o}
function bind(b){gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.vertexAttribPointer(A,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(B,3,gl.FLOAT,false,24,12);gl.enableVertexAttribArray(A);gl.enableVertexAttribArray(B)}
function draw(now){raf=0;if(!hts||!st||box.hidden)return;var W=box.clientWidth,D=Math.min(2,devicePixelRatio||1),w=Math.round(W*D);if(!w)return;if(cv.width!=w)cv.width=cv.height=w;gl.viewport(0,0,w,w);
 var y=yaw;if(sway&&vis){t0=t0||now;y+=Math.sin((now-t0)/1900)*.32}
 var c=Math.cos(y),s=Math.sin(y),C=Math.cos(pitch),S=Math.sin(pitch),f=2.6,far=9,near=.5,up=mode=='stack'?-.55:-.12,dist=mode=='stack'?3.95:3.4;
 var R=[c,s*C,-s*S,0,-s,c*C,-c*S,0,0,S,C,0,0,up*S,up*C-dist,1];
 var M=mul([f,0,0,0,0,f,0,0,0,0,-(far+near)/(far-near),-1,0,0,-2*far*near/(far-near),0],R);
 gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniformMatrix4fv(Um,false,M);gl.uniform1f(Uf,0);bind(mesh);gl.drawElements(gl.TRIANGLES,ix.length,gl.UNSIGNED_SHORT,0);
 gl.uniform1f(Uf,1);rib.forEach(function(r){gl.uniform4fv(Uc,r.c);bind(r.b);gl.drawArrays(gl.TRIANGLE_STRIP,0,r.n)});
 labs.forEach(function(e,i){e.hidden=mode!='stack';if(e.hidden)return;var z=GAP*(i+1),ww=M[3]*cx+M[7]*cy+M[11]*z+M[15],Y=(M[1]*cx+M[5]*cy+M[9]*z+M[13])/ww;e.style.top=(50-Y*50)+'%';e.className=i==st.m?'on':''});
 if(sway&&vis)kick()}
function kick(){if(!raf)raf=requestAnimationFrame(draw)}
var dn=null;cv.onpointerdown=function(e){if(sway){yaw+=t0?Math.sin((performance.now()-t0)/1900)*.32:0;sway=false}dn=[e.clientX,e.clientY];cv.setPointerCapture(e.pointerId)};
cv.onpointermove=function(e){if(!dn)return;turn((e.clientX-dn[0])*.009,(e.clientY-dn[1])*.009);dn=[e.clientX,e.clientY]};cv.onpointerup=cv.onpointercancel=function(){dn=null};
function turn(a,b){sway=false;yaw+=a;pitch=Math.min(mode=='stack'?1.02:1.4,Math.max(0,pitch-b));kick()}
cv.onkeydown=function(e){var k={ArrowLeft:[-.12,0],ArrowRight:[.12,0],ArrowUp:[0,.1],ArrowDown:[0,-.1]}[e.key];if(k){e.preventDefault();turn(k[0],k[1])}};
addEventListener('resize',kick);if(window.IntersectionObserver)new IntersectionObserver(function(e){vis=e[0].isIntersecting;kick()}).observe(box);
return {show:function(m){mode=m;pitch=m=='stack'?.92:.85;build()},height:function(h){H=h;build()},set:function(o){var nw=!st||st.s!==o.s;st=o;if(!nw)return build();var k=++tok,im=new Image();im.onload=function(){if(k!=tok)return;img=im;heights();gl.bindTexture(gl.TEXTURE_2D,tex);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im);[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR]].forEach(function(p){gl.texParameteri(gl.TEXTURE_2D,p[0],p[1])});build()};im.src='img/scans/'+o.s.f+'.jpg'}};
};
