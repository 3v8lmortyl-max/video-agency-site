(function(){
var RM=matchMedia('(prefers-reduced-motion: reduce)').matches, FINE=matchMedia('(pointer:fine)').matches, PHONE=innerWidth<820;
var root=document.documentElement;
/* ---------- page transition (works even without GSAP) ---------- */
var wipe=document.createElement('div');wipe.className='pt-wipe';wipe.setAttribute('aria-hidden','true');wipe.innerHTML='<b>g.</b>';document.body.appendChild(wipe);
function wipeOut(){if(RM){wipe.style.display='none';return;}wipe.animate([{transform:'translateY(0)'},{transform:'translateY(-100%)'}],{duration:620,easing:'cubic-bezier(.76,0,.24,1)',fill:'forwards'});}
if(sessionStorage.getItem('gcWipe')){sessionStorage.removeItem('gcWipe');wipe.style.transform='none';requestAnimationFrame(function(){setTimeout(wipeOut,40)});}
document.addEventListener('click',function(e){var a=e.target.closest('a[href]');if(!a||RM||e.metaKey||e.ctrlKey)return;var h=a.getAttribute('href');var toPlans=/^plans\.html/.test(h),toHome=/^index\.html/.test(h);if(!(toPlans||toHome))return;
 var here=location.pathname.indexOf('plans.html')>-1;if((toPlans&&here&&!/#/.test(h))) return;
 e.preventDefault();sessionStorage.setItem('gcWipe','1');var an=wipe.animate([{transform:'translateY(100%)'},{transform:'translateY(0)'}],{duration:420,easing:'cubic-bezier(.76,0,.24,1)',fill:'forwards'});an.onfinish=function(){location.href=h};});
['pointerenter','touchstart','focusin'].forEach(function(ev){document.addEventListener(ev,function(e){var a=e.target.closest&&e.target.closest('a[href^="plans.html"],a[href^="index.html"]');if(!a||a.dataset.pf)return;a.dataset.pf=1;var l=document.createElement('link');l.rel='prefetch';l.href=a.getAttribute('href').split('#')[0];document.head.appendChild(l);},{passive:true,capture:true})});
addEventListener('pageshow',function(e){if(e.persisted){wipe.getAnimations().forEach(function(a){a.cancel()});wipe.style.transform='translateY(100%)';}});
/* ---------- custom cursor ---------- */
if(FINE&&!RM){var cur=document.createElement('div');cur.className='cur';cur.innerHTML='<span>View</span>';document.body.appendChild(cur);var cx=innerWidth/2,cy=innerHeight/2,tx=cx,ty=cy;
 addEventListener('mousemove',function(e){tx=e.clientX;ty=e.clientY;},{passive:true});
 (function loop(){cx+=(tx-cx)*.2;cy+=(ty-cy)*.2;cur.style.transform='translate('+cx+'px,'+cy+'px)';requestAnimationFrame(loop)})();
 document.addEventListener('mouseover',function(e){var v=e.target.closest('.tile,.hz figure,.lg figure,.reel figure');var l=e.target.closest('a,button');cur.classList.toggle('big',!!v);cur.classList.toggle('lnk',!v&&!!l);});
 root.classList.add('fx-on');}
/* ---------- magnetic buttons + card light ---------- */
if(FINE&&!RM){[].forEach.call(document.querySelectorAll('.pill'),function(b){b.addEventListener('mousemove',function(e){var r=b.getBoundingClientRect();b.style.transform='translate('+((e.clientX-r.left-r.width/2)*.3)+'px,'+((e.clientY-r.top-r.height/2)*.4)+'px)'});b.addEventListener('mouseleave',function(){b.style.transform=''});});
 [].forEach.call(document.querySelectorAll('.tc'),function(c){c.addEventListener('mousemove',function(e){var r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;c.style.setProperty('--mx',x*100+'%');c.style.setProperty('--my',y*100+'%');c.style.transform='perspective(900px) rotateX('+((.5-y)*6)+'deg) rotateY('+((x-.5)*8)+'deg)'});c.addEventListener('mouseleave',function(){c.style.transform=''});});
 var cxs=document.querySelector('.cx');if(cxs)cxs.addEventListener('mousemove',function(e){var r=cxs.getBoundingClientRect();cxs.style.setProperty('--gx',(e.clientX-r.left)+'px');cxs.style.setProperty('--gy',(e.clientY-r.top)+'px')});}
/* ---------- depth tilt on strong pieces ---------- */
if(FINE&&!RM){document.addEventListener('mousemove',function(e){var t=e.target.closest('.tile .fd');[].forEach.call(document.querySelectorAll('.tile .fd.tl'),function(x){if(x!==t){x.classList.remove('tl');x.style.transform='';var i=x.querySelector('img');if(i)i.style.translate='';}});if(!t)return;t.classList.add('tl');var r=t.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;t.style.transform='perspective(1000px) translateY(-4px) rotateX('+(-y*7)+'deg) rotateY('+(x*9)+'deg)';var im=t.querySelector('img');if(im)im.style.translate=(x*-14)+'px '+(y*-14)+'px';},{passive:true});}
/* ---------- liquid hover (SVG displacement) ---------- */
var svg='<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="liquid"><feTurbulence id="lqT" type="fractalNoise" baseFrequency="0.012 0.02" numOctaves="2" seed="3"/><feDisplacementMap id="lqD" in="SourceGraphic" scale="0"/></filter></svg>';document.body.insertAdjacentHTML('beforeend',svg);
var lqD=document.getElementById('lqD');
if(!RM&&FINE){document.addEventListener('mouseover',function(e){var t=e.target.closest('.tile,.hz figure');if(!t||t.classList.contains('lq'))return;[].forEach.call(document.querySelectorAll('.lq'),function(x){x.classList.remove('lq')});t.classList.add('lq');var s=0,st=performance.now();(function go(n){var p=Math.min(1,(n-st)/900);s=Math.sin(p*Math.PI)*38;lqD.setAttribute('scale',s.toFixed(1));if(p<1)requestAnimationFrame(go);else t.classList.remove('lq');})(st);});}
/* ---------- WebGL glossy hero (assembly, cursor light, chromatic edge) ---------- */
var DM=document.body.classList.contains('demo');var G=window.__G={a:root.classList.contains('intro')?0:1,cx:PHONE?.74:(DM?.72:.76),cy:PHONE?.84:(DM?.56:.6),d:PHONE?7.:(DM?4.9:5.6),hue:0,ok:false};
var cv=document.getElementById('gl');
if(cv){(function(){var hero=cv.parentNode;if(RM){hero.classList.add('no-gl');return;}
 var gl=cv.getContext('webgl',{premultipliedAlpha:false,alpha:true,antialias:false});if(!gl){hero.classList.add('no-gl');return;}
 var vs='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
 var fs=['precision highp float;uniform vec2 R;uniform float T;uniform vec2 M;uniform float S;uniform vec2 C;uniform float D;uniform float A;uniform float H;',
 'float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}',
 'mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}',
 'float map(vec3 p){p.xz*=rot(T*.15+M.x*.8+(1.-A)*2.);p.yz*=rot(M.y*.6-S*1.2);float k=mix(4.2,1.,A);',
 ' float d=length(p)-mix(.15,1.,A);d+=.09*A*sin(3.1*p.x+T*1.1)*sin(2.7*p.y+T*.9)*sin(3.3*p.z+T*.7);',
 ' vec3 a=vec3(sin(T*.7)*1.25,cos(T*.5)*.55,cos(T*.7)*.6)*k;d=smin(d,length(p-a)-.36,.55);',
 ' vec3 b=vec3(-cos(T*.6)*1.1,sin(T*.8)*.7,sin(T*.5)*.5)*k;d=smin(d,length(p-b)-.26,.5);',
 ' float f=1.-A;d=smin(d,length(p-vec3(-2.6,1.9,0.)*f*1.4)-.42*f,.6);d=smin(d,length(p-vec3(2.4,-1.8,.4)*f*1.4)-.5*f,.6);d=smin(d,length(p-vec3(.2,2.8,-.6)*f*1.4)-.34*f,.6);',
 ' return d;}',
 'vec3 nor(vec3 p){vec2 k=vec2(1.,-1.);float h=.0015;return normalize(k.xyy*map(p+k.xyy*h)+k.yyx*map(p+k.yyx*h)+k.yxy*map(p+k.yxy*h)+k.xxx*map(p+k.xxx*h));}',
 'vec3 env(vec3 r){float y=r.y*.5+.5;vec3 c=mix(vec3(.62,.40,.06),vec3(1.,.98,.92),smoothstep(.15,.95,y));',
 ' c+=vec3(1.)*pow(max(0.,dot(r,normalize(vec3(-.6,.7,.4)))),26.)*2.1;c+=vec3(1.,.9,.6)*pow(max(0.,dot(r,normalize(vec3(.8,.2,.6)))),12.)*.8;',
 ' c+=vec3(1.,.95,.8)*pow(max(0.,dot(r,normalize(vec3(sin(T*.4),.35,cos(T*.4))))),40.)*2.2;',
 ' c+=vec3(1.)*pow(max(0.,dot(r,normalize(vec3(M.x*2.2,-M.y*2.2,1.)))),22.)*1.9;return c;}',
 'void main(){vec2 uv=(gl_FragCoord.xy-C*R)/R.y;vec3 ro=vec3(0.,0.,D),rd=normalize(vec3(uv,-1.75));',
 ' float br=mix(7.4,2.15,A),bb=dot(ro,rd),hc=bb*bb-dot(ro,ro)+br*br;if(hc<0.){gl_FragColor=vec4(0.);return;}',
 ' hc=sqrt(hc);float t=max(0.,-bb-hc),tx=-bb+hc,d=1.,pw=1.6/(R.y*1.75),m=1e9,tm=t;bool hit=false;',
 ' for(int i=0;i<64;i++){d=map(ro+rd*t);float k=d/(pw*t);if(k<m){m=k;tm=t;}if(d<max(.0015,.3*pw*t)){hit=true;break;}if(t>tx)break;t+=d*.95;}',
 ' float al=1.;if(!hit){al=1.-smoothstep(0.,1.,m);if(al<.004){gl_FragColor=vec4(0.);return;}t=tm;}',
 ' vec3 p=ro+rd*t,n=nor(p),r=reflect(rd,n);float fr=pow(1.-max(0.,dot(n,-rd)),3.);',
 ' vec3 o=vec3(.06,.03,0.)*fr;vec3 rr=reflect(rd,normalize(n+o)),rb=reflect(rd,normalize(n-o));',
 ' vec3 ce=vec3(env(rr).r,env(r).g,env(rb).b);',
 ' vec3 gold=mix(vec3(1.,.8,.18),vec3(1.,.62,.12),H);',
 ' vec3 col=ce*mix(gold,vec3(1.),.3);col+=gold*.25*(.5+.5*n.y)+vec3(1.)*fr*.28;',
 ' col=col/(1.+col*.35);col=pow(col,vec3(.9));col+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;gl_FragColor=vec4(col,al);}'].join('\n');
 function sh(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)){throw gl.getShaderInfoLog(o)}return o;}
 var pr;try{pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,vs));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);gl.useProgram(pr);}catch(e){hero.classList.add('no-gl');return;}
 var bf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,bf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);var lp=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(lp);gl.vertexAttribPointer(lp,2,gl.FLOAT,false,0,0);
 var U={};['R','T','M','S','C','D','A','H'].forEach(function(k){U[k]=gl.getUniformLocation(pr,k)});
 var DPR=Math.min(devicePixelRatio||1,3),qIntro=PHONE?DPR*.62:Math.min(DPR,2)*.85,qHero=PHONE?DPR*.5:Math.min(DPR,2)*.72,qMin=PHONE?.9:.6;
 function inIntro(){return root.classList.contains('intro')||root.classList.contains('intro-out')}
 var q=inIntro()?qIntro:qHero,mx=0,my=0,tmx=0,tmy=0,vis=true,slow=0,fr=0,last=performance.now(),run=true,cap=0,ew=16.7,cnt=0;
 function size(){var rw=cv.offsetWidth,rh=cv.offsetHeight;if(!rw||!rh)return;var w=Math.round(rw*q),h=Math.round(rh*q);if(Math.abs(w-cv.width)<2&&Math.abs(h-cv.height)<2)return;cv.width=w;cv.height=h;gl.viewport(0,0,w,h);}
 size();if('ResizeObserver' in window)new ResizeObserver(size).observe(cv);else addEventListener('resize',size);
 addEventListener('pointermove',function(e){tmx=e.clientX/innerWidth-.5;tmy=e.clientY/innerHeight-.5;},{passive:true});
 if('IntersectionObserver' in window)new IntersectionObserver(function(es){vis=es[0].isIntersecting}).observe(hero);
 var t0=performance.now();G.ok=true;G.size=function(){q=Math.min(q,inIntro()?qIntro:qHero);size()};
 function draw(n){if(!run)return;requestAnimationFrame(draw);if(!vis||document.hidden){last=n;return;}if(cap&&n-last<cap)return;var dt=n-last;last=n;fr++;
  if(fr>10&&dt<250){ew+=(dt-ew)*.08;if(++cnt>=24){cnt=0;var qT=inIntro()?qIntro:qHero;
   if(ew>19.5&&q>qMin){q=Math.max(qMin,q*.9);size();}
   else if(ew<15&&q<qT&&!cap){q=Math.min(qT,q*1.06);size();}
   else if(q>qT){q=qT;size();}
   else if(ew>26&&q<=qMin&&!cap){cap=31;}
   else if(ew>70&&cap)slow++;}}
  if(slow>4){run=false;G.ok=false;hero.classList.add('no-gl');cv.style.display='none';return;}
  mx+=(tmx-mx)*.06;my+=(tmy-my)*.06;var sc=Math.min(1,scrollY/innerHeight);
  gl.uniform2f(U.R,cv.width,cv.height);gl.uniform1f(U.T,(n-t0)/1000);gl.uniform2f(U.M,mx,my);gl.uniform1f(U.S,sc);gl.uniform2f(U.C,G.cx,G.cy);gl.uniform1f(U.D,G.d+(DM?Math.sin((n-t0)/4200)*.25:0));gl.uniform1f(U.A,G.a);gl.uniform1f(U.H,G.hue);gl.drawArrays(gl.TRIANGLES,0,3);}
 requestAnimationFrame(draw);
})();}
/* ---------- gold dust ---------- */
var du=document.getElementById('dust');
if(du&&!RM){(function(){var c=du.getContext('2d'),hero=du.parentNode,N=PHONE?26:70,P=[],w,h,dpr=Math.min(devicePixelRatio,2),vis=true,mx=0,my=0;
 var lw=0,lh=0;function size(){var r=hero.getBoundingClientRect();if(PHONE&&Math.abs(r.width-lw)<1&&Math.abs(r.height-lh)<140&&lw)return;lw=r.width;lh=r.height;w=r.width;h=r.height;du.width=w*dpr;du.height=h*dpr;c.setTransform(dpr,0,0,dpr,0,0);}
 size();addEventListener('resize',size);
 for(var i=0;i<N;i++)P.push({x:Math.random(),y:Math.random(),z:.3+Math.random()*.7,s:.5+Math.random()*1.8,v:.0004+Math.random()*.0012,p:Math.random()*6.28});
 addEventListener('pointermove',function(e){mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5},{passive:true});
 if('IntersectionObserver' in window)new IntersectionObserver(function(es){vis=es[0].isIntersecting}).observe(hero);
 (function loop(t){requestAnimationFrame(loop);if(!vis||document.hidden)return;c.clearRect(0,0,w,h);
  for(var i=0;i<N;i++){var q=P[i];q.y-=q.v*q.z;if(q.y<-.05){q.y=1.05;q.x=Math.random();}var x=(q.x+mx*.04*q.z)*w,y=(q.y+my*.04*q.z)*h,a=.35+.35*Math.sin(t/700+q.p);
   c.beginPath();c.fillStyle='rgba(214,160,20,'+(a*q.z).toFixed(3)+')';c.arc(x,y,q.s*q.z,0,6.283);c.fill();}})(0);
})();}
/* ---------- GSAP + Lenis ---------- */
if(RM||!window.gsap||!window.ScrollTrigger){root.classList.remove('intro');G.a=1;[].forEach.call(document.querySelectorAll('.rv'),function(e){e.classList.add('in')});return;}
gsap.registerPlugin(ScrollTrigger);ScrollTrigger.config({ignoreMobileResize:true});
var lenis=null;if(window.Lenis){lenis=new Lenis({lerp:.1,smoothWheel:true,wheelMultiplier:1});lenis.on('scroll',ScrollTrigger.update);gsap.ticker.add(function(t){lenis.raf(t*1000)});gsap.ticker.lagSmoothing(0);
 document.addEventListener('click',function(e){var a=e.target.closest('a[href^="#"]');if(!a)return;var id=a.getAttribute('href');if(id.length<2)return;var el=document.querySelector(id);if(el){e.preventDefault();var ty=Math.max(0,el.getBoundingClientRect().top+scrollY-10),dist=Math.abs(ty-scrollY),pos={y:scrollY};gsap.killTweensOf(pos);gsap.to(pos,{y:ty,duration:Math.min(1.4,.5+dist/8000),ease:'power3.inOut',onUpdate:function(){lenis.scrollTo(pos.y,{immediate:true,force:true})}});}});}
var E='expo.out';
// split helper
function split(el){if(el.dataset.split)return el.querySelectorAll('.ch');el.dataset.split=1;var out=[];function walk(n){[].slice.call(n.childNodes).forEach(function(c){if(c.nodeType===3){var f=document.createDocumentFragment();c.textContent.split(/(\s+)/).forEach(function(w){if(!w)return;if(/^\s+$/.test(w)){f.appendChild(document.createTextNode(w));return;}var wd=document.createElement('span');wd.className='wd';w.split('').forEach(function(ch){var s=document.createElement('span');s.className='ch';s.textContent=ch;wd.appendChild(s);out.push(s)});f.appendChild(wd);});n.replaceChild(f,c);}else if(c.nodeType===1&&!c.classList.contains('ch')){walk(c);}});}walk(el);el.setAttribute('aria-label',el.textContent.replace(/\s+/g,' ').trim());return out;}
// stop the CSS reveal fighting GSAP
[].forEach.call(document.querySelectorAll('.rv'),function(e){e.classList.add('in');e.style.transition='none';e.style.opacity='';e.style.transform='';});
// hero intro (waits for the opening animation to finish)
var wmc=document.querySelectorAll('.wm span'),h1=document.querySelector('.hrow h1'),c1=h1?split(h1):[];
if(wmc.length)gsap.set(wmc,{transition:'none',y:0,yPercent:110,rotate:6});gsap.set(c1,{yPercent:120,opacity:0});gsap.set('.hrow .who,.hrow .acts',{y:24,opacity:0});gsap.set('#gl',{opacity:0,scale:.9});
function intro(){gsap.to(wmc,{yPercent:0,rotate:0,duration:1.6,ease:E,stagger:.045});gsap.to(c1,{yPercent:0,opacity:1,duration:1.2,ease:E,stagger:.012,delay:.4});gsap.to('.hrow .who,.hrow .acts',{y:0,opacity:1,duration:1.2,ease:E,delay:.75,stagger:.1});gsap.to('#gl',{opacity:1,scale:1,duration:2.2,ease:E,delay:.2});}
function scramble(el,dur){var orig=el.textContent,ch='ABCDEFGHJKLMNPQRSTUVWXYZ#%&*+',f=0,tot=Math.round((dur||.9)*60);(function go(){f++;var p=f/tot,out='';for(var i=0;i<orig.length;i++){out+=(orig[i]===' '||i<p*orig.length)?orig[i]:ch[(Math.random()*ch.length)|0].toLowerCase();}el.textContent=out;if(f<tot)requestAnimationFrame(go);else el.textContent=orig;})();}
function afterIntro(){intro();var mk=document.querySelectorAll('.hrow h1 mark .ch');setTimeout(function(){[].forEach.call(mk,function(c,i){setTimeout(function(){scramble(c,.5)},i*40)})},1100);}
if(root.classList.contains('intro')){
 root.setAttribute('data-ir','1');scrollTo(0,0);if(lenis)lenis.stop();gsap.set('#gl',{opacity:1,scale:1});
 var ct=document.querySelector('.pl-ct'),o={v:0},fin={cx:G.cx,cy:G.cy,d:G.d};var hh=(document.querySelector('.hero')||{}).offsetHeight||innerHeight,hv=innerHeight,rt=hv/hh;G.cx=.5;G.cy=.53;G.d=PHONE?6.2:4.6;G.a=0;var finV={cx:fin.cx,cy:1-(1-fin.cy)/rt,d:fin.d*rt};
 var tl=gsap.timeline();setTimeout(function(){if(root.classList.contains('intro')||root.classList.contains('intro-out'))tl.progress(1)},14000);
 tl.from('.pl-ct,.pl-tx',{yPercent:100,opacity:0,duration:.8,ease:E,stagger:.1})
   .to(o,{v:100,duration:G.ok?2.4:1.3,ease:'power2.inOut',onUpdate:function(){ct.textContent=('00'+Math.round(o.v)).slice(-3)}},'<.1')
   .to(G,{a:1,duration:2.4,ease:'power3.inOut'},'<')
   .to('.pl-bar',{scaleX:1,duration:G.ok?2.4:1.3,ease:'power2.inOut'},'<')
   .add(function(){if(document.fonts&&document.fonts.status!=='loaded'){tl.pause();var go=function(){if(tl.paused())tl.resume()};document.fonts.ready.then(go);setTimeout(go,1500);}})
   .to('.pl-ct,.pl-tx',{yPercent:-100,opacity:0,duration:.6,ease:'power3.in',stagger:.05})
   .add(function(){root.classList.add('intro-out');root.classList.remove('intro');try{sessionStorage.setItem('gcPl','1');localStorage.setItem('gcSeen',Date.now())}catch(e){};gsap.from('.hd',{opacity:0,y:-20,duration:1,ease:E});afterIntro();},'-=.2')
   .to(G,{cx:finV.cx,cy:finV.cy,d:finV.d,duration:1.5,ease:'expo.inOut'},'<')
   .add(function(){scrollTo(0,0);G.cx=fin.cx;G.cy=fin.cy;G.d=fin.d;root.classList.remove('intro-out');if(G.size)G.size();if(lenis)lenis.start();ScrollTrigger.refresh();})
   .to('.pl-bar',{scaleX:0,transformOrigin:'right',duration:.8,ease:'power3.inOut'},'<');
}else afterIntro();
// wordmark drifts on scroll
gsap.to('.hero .wm',{yPercent:-18,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}});
// section titles: chars rise
[].forEach.call(document.querySelectorAll('.sh h2,.hz .cap h2,.cx h2,.kit h3,.pl h3'),function(h){var c=split(h);gsap.from(c,{yPercent:110,opacity:0,rotate:4,duration:1.3,ease:E,stagger:.022,scrollTrigger:{trigger:h,start:'top 88%'}});});
// statement: pinned while words light up
var st=document.querySelector('.stmt');if(st){var ws=st.querySelectorAll('.w');gsap.set(ws,{color:'rgba(17,17,17,.12)'});
 gsap.to(ws,{color:'#111',stagger:.1,ease:'none',scrollTrigger:{trigger:st,start:PHONE?'top 70%':'top top',end:PHONE?'bottom 40%':'+=55%',scrub:true,pin:!PHONE}});}
// pinned horizontal gallery
var hz=document.querySelector('.hz');if(hz){var tk=hz.querySelector('.tk'),pg=hz.querySelector('.prog i');
 if(!PHONE){var dist=function(){return tk.scrollWidth-innerWidth+20};var hzTw=gsap.to(tk,{x:function(){return -dist()},ease:'none',scrollTrigger:{trigger:hz,anticipatePin:1,start:'top top',end:function(){return '+='+Math.round(dist()*.48)},scrub:1,pin:true,invalidateOnRefresh:true,onUpdate:function(s){if(pg)pg.style.transform='scaleX('+s.progress+')'}}});
  [].forEach.call(tk.querySelectorAll('figure'),function(fg){var im=fg.querySelector('img');gsap.fromTo(im,{xPercent:-3.4},{xPercent:3.4,ease:'none',scrollTrigger:{trigger:fg,containerAnimation:hzTw,start:'left right',end:'right left',scrub:true}});gsap.fromTo(fg,{scale:.88,rotateY:-8},{scale:1,rotateY:0,ease:'none',scrollTrigger:{trigger:fg,containerAnimation:hzTw,start:'left right',end:'center 60%',scrub:true}});});}
 gsap.from(tk.children,{y:80,opacity:0,duration:1.4,ease:E,stagger:.08,scrollTrigger:{trigger:hz,start:'top 80%'}});}
// work tiles: clip-path unmask + slow image scale
[].forEach.call(document.querySelectorAll('.tile'),function(t){var fd=t.querySelector('.fd'),im=t.querySelector('img');
 gsap.fromTo(fd,{clipPath:'inset(100% 0% 0% 0% round 6px)'},{clipPath:'inset(0% 0% 0% 0% round 6px)',duration:1.5,ease:'expo.inOut',scrollTrigger:{trigger:t,start:'top 90%'}});
 gsap.fromTo(im,{scale:1.25,yPercent:6},{scale:1,yPercent:-6,ease:'none',scrollTrigger:{trigger:t,start:'top bottom',end:'bottom top',scrub:true}});
 gsap.from(t.querySelector('figcaption'),{opacity:0,y:12,duration:1,ease:E,scrollTrigger:{trigger:t,start:'top 75%'}});});
// filters/show all re-measure
document.addEventListener('click',function(e){if(e.target.closest('.flt button,#more'))setTimeout(function(){ScrollTrigger.refresh()},60)});
// services rows
gsap.from('.sv li',{y:40,opacity:0,duration:1.2,ease:E,stagger:.07,scrollTrigger:{trigger:'.sv',start:'top 85%'}});
// velocity marquee
var vm=document.querySelector('.vm .tr');if(vm){var x=0,w=vm.scrollWidth/2,vel=0;ScrollTrigger.create({trigger:'.vm',start:'top bottom',end:'bottom top',onUpdate:function(s){vel=s.getVelocity()}});
 gsap.ticker.add(function(){x-=1.1+Math.min(18,Math.abs(vel)/220);if(x<-w)x+=w;vel*=.92;vm.style.transform='translateX('+x+'px) skewX('+Math.max(-12,Math.min(12,-vel/250))+'deg)';});}
// logos
gsap.from('.lg figure',{opacity:0,scale:.9,duration:1.1,ease:E,stagger:{each:.05,from:'start'},scrollTrigger:{trigger:'.lg',start:'top 85%'}});
// brand kit pics
var kp=document.querySelectorAll('.kit .pic img');if(kp.length){gsap.from(kp,{y:120,rotate:function(i){return [-8,0,8][i]||0},opacity:0,duration:1.6,ease:E,stagger:.12,scrollTrigger:{trigger:'.kit .pic',start:'top 80%'}});gsap.to(kp,{y:function(i){return [-40,-90,-20][i]||0},ease:'none',scrollTrigger:{trigger:'.kit',start:'top bottom',end:'bottom top',scrub:true}});}
// add-ons, steps, clients

[].forEach.call(document.querySelectorAll('.st b'),function(b){var n=parseInt(b.textContent,10),o={v:0};gsap.to(o,{v:n,duration:1.4,ease:'power2.out',scrollTrigger:{trigger:b,start:'top 90%'},onUpdate:function(){b.textContent=('0'+Math.round(o.v)).slice(-2)}});});
gsap.from('.st article',{y:50,opacity:0,duration:1.2,ease:E,stagger:.1,scrollTrigger:{trigger:'.st',start:'top 85%'}});
var cl=document.querySelector('.cl .big');if(cl){var cc=split(cl);gsap.from(cc,{opacity:.08,duration:.6,stagger:.006,ease:'none',scrollTrigger:{trigger:cl,start:'top 85%',end:'bottom 55%',scrub:true}});}
// plans page cards
gsap.from('.tc',{y:80,opacity:0,rotateX:8,duration:1.4,ease:E,stagger:.12,scrollTrigger:{trigger:'.tg',start:'top 90%'}});
gsap.from('.mx tbody tr',{opacity:0,x:-20,duration:.8,ease:E,stagger:.02,scrollTrigger:{trigger:'.mx',start:'top 85%'}});
// closer
gsap.from('.cx .acts .pill',{y:30,opacity:0,duration:1.2,ease:E,stagger:.1,scrollTrigger:{trigger:'.cx',start:'top 70%'}});
// hero form warms as you scroll away
if(document.querySelector('.hero'))gsap.to(G,{hue:1,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}});
// background tone shifts between sections
var tones=[['.hero','#F5F4F2'],['.stmt','#F5F4F2'],['.hz','#121212',1],['#work','#F5F4F2'],['.cl','#F5F4F2']];
tones.forEach(function(t){var el=document.querySelector(t[0]);if(!el)return;if(el.parentNode.classList.contains('pin-spacer'))el=el.parentNode;ScrollTrigger.create({trigger:el,start:'top 55%',end:'bottom 55%',onToggle:function(s){if(s.isActive){gsap.to(root,{'--page':t[1],duration:.9,ease:'power2.out',overwrite:'auto'});root.classList.toggle('dark',!!t[2]);}}});});
// depth: headings drift slower than the page
if(!PHONE)[].forEach.call(document.querySelectorAll('.sh h2,.hz .cap h2'),function(h){gsap.fromTo(h,{y:50},{y:-50,ease:'none',scrollTrigger:{trigger:h,start:'top bottom',end:'bottom top',scrub:true}})});
// masked line reveals
function lines(el){var html=el.innerHTML,txt=el.textContent.trim().split(/\s+/);el.innerHTML=txt.map(function(w){return '<span class="mw">'+w+'</span>'}).join(' ');var ws=el.querySelectorAll('.mw'),L=[],top=null;[].forEach.call(ws,function(w){var t=w.offsetTop;if(t!==top){L.push([]);top=t;}L[L.length-1].push(w.textContent)});el.innerHTML=L.map(function(l){return '<span class="mln"><span>'+l.join(' ')+'</span></span>'}).join('');el.dataset.html=html;return el.querySelectorAll('.mln>span');}
[].forEach.call(document.querySelectorAll('.sh p.r,.cx .row p,.kit p,.pl p,.hz .cap p'),function(p){if(p.querySelector('a,b,strong,em,br'))return;var ls=lines(p);gsap.from(ls,{yPercent:105,duration:1.1,ease:E,stagger:.08,scrollTrigger:{trigger:p,start:'top 90%'},onComplete:function(){p.innerHTML=p.dataset.html}});});
// closer kicker scrambles in
var kick=document.querySelector('.cx>span.sm');if(kick)ScrollTrigger.create({trigger:kick,start:'top 85%',once:true,onEnter:function(){scramble(kick,1)}});
// service scenes run only while on screen
[].forEach.call(document.querySelectorAll('.sv li'),function(li){ScrollTrigger.create({trigger:li,start:'top bottom',end:'bottom top',toggleClass:'play'})});
// steps line draws, brand chips rise in, kit pieces float
var sl=document.querySelector('.st-line');if(sl)gsap.fromTo(sl,{scaleX:0},{scaleX:1,ease:'none',scrollTrigger:{trigger:'.st',start:'top 85%',end:'bottom 70%',scrub:true}});
gsap.from('.cl-chips li',{y:30,opacity:0,scale:.9,duration:.9,ease:E,stagger:.04,scrollTrigger:{trigger:'.cl-chips',start:'top 88%'}});
gsap.from('.vm',{scaleX:.9,opacity:0,duration:1.2,ease:E,scrollTrigger:{trigger:'.vm',start:'top 92%'}});
// footer wordmark
var fw=document.querySelector('.fwm');if(fw)gsap.fromTo(fw,{clipPath:'inset(0 0 100% 0)',y:60},{clipPath:'inset(0 0 0% 0)',y:0,duration:1.6,ease:'expo.out',scrollTrigger:{trigger:fw,start:'top 95%'}});
addEventListener('load',function(){ScrollTrigger.refresh()});if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){ScrollTrigger.refresh()});
})();
