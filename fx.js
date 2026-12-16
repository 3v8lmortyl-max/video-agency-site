(function(){
var RM=matchMedia('(prefers-reduced-motion: reduce)').matches, FINE=matchMedia('(pointer:fine)').matches, PHONE=innerWidth<820;
var root=document.documentElement;
/* ---------- page transition (works even without GSAP) ---------- */
var wipe=document.createElement('div');wipe.className='pt-wipe';wipe.setAttribute('aria-hidden','true');wipe.innerHTML='<b>g.</b>';document.body.appendChild(wipe);
function wipeOut(){if(RM){wipe.style.display='none';return;}wipe.animate([{transform:'translateY(0)'},{transform:'translateY(-100%)'}],{duration:900,easing:'cubic-bezier(.76,0,.24,1)',fill:'forwards'});}
if(sessionStorage.getItem('gcWipe')){sessionStorage.removeItem('gcWipe');wipe.style.transform='none';requestAnimationFrame(function(){setTimeout(wipeOut,120)});}
document.addEventListener('click',function(e){var a=e.target.closest('a[href]');if(!a||RM||e.metaKey||e.ctrlKey)return;var h=a.getAttribute('href');var toPlans=/^plans\.html/.test(h),toHome=/^index\.html/.test(h);if(!(toPlans||toHome))return;
 var here=location.pathname.indexOf('plans.html')>-1;if((toPlans&&here&&!/#/.test(h))) return;
 e.preventDefault();sessionStorage.setItem('gcWipe','1');var an=wipe.animate([{transform:'translateY(100%)'},{transform:'translateY(0)'}],{duration:700,easing:'cubic-bezier(.76,0,.24,1)',fill:'forwards'});an.onfinish=function(){location.href=h};});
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
/* ---------- liquid hover (SVG displacement) ---------- */
var svg='<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="liquid"><feTurbulence id="lqT" type="fractalNoise" baseFrequency="0.012 0.02" numOctaves="2" seed="3"/><feDisplacementMap id="lqD" in="SourceGraphic" scale="0"/></filter></svg>';document.body.insertAdjacentHTML('beforeend',svg);
var lqD=document.getElementById('lqD');
if(!RM&&FINE){document.addEventListener('mouseover',function(e){var t=e.target.closest('.tile,.hz figure');if(!t||t.classList.contains('lq'))return;[].forEach.call(document.querySelectorAll('.lq'),function(x){x.classList.remove('lq')});t.classList.add('lq');var s=0,st=performance.now();(function go(n){var p=Math.min(1,(n-st)/900);s=Math.sin(p*Math.PI)*38;lqD.setAttribute('scale',s.toFixed(1));if(p<1)requestAnimationFrame(go);else t.classList.remove('lq');})(st);});}
/* ---------- WebGL glossy hero ---------- */
var cv=document.getElementById('gl');
if(cv){(function(){var hero=cv.parentNode;if(RM){hero.classList.add('no-gl');return;}
 var gl=cv.getContext('webgl',{premultipliedAlpha:false,alpha:true,antialias:false});if(!gl){hero.classList.add('no-gl');return;}
 var vs='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
 var fs=['precision highp float;uniform vec2 R;uniform float T;uniform vec2 M;uniform float S;uniform vec2 C;uniform float D;',
 'float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}',
 'mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}',
 'float map(vec3 p){p.xz*=rot(T*.15+M.x*.8);p.yz*=rot(M.y*.6-S*1.2);',
 ' float d=length(p)-1.;d+=.09*sin(3.1*p.x+T*1.1)*sin(2.7*p.y+T*.9)*sin(3.3*p.z+T*.7);',
 ' vec3 a=vec3(sin(T*.7)*1.25,cos(T*.5)*.55,cos(T*.7)*.6);d=smin(d,length(p-a)-.36,.55);',
 ' vec3 b=vec3(-cos(T*.6)*1.1,sin(T*.8)*.7,sin(T*.5)*.5);d=smin(d,length(p-b)-.26,.5);return d;}',
 'vec3 nor(vec3 p){vec2 e=vec2(.002,0.);return normalize(vec3(map(p+e.xyy)-map(p-e.xyy),map(p+e.yxy)-map(p-e.yxy),map(p+e.yyx)-map(p-e.yyx)));}',
 'vec3 env(vec3 r){float y=r.y*.5+.5;vec3 c=mix(vec3(.62,.40,.06),vec3(1.,.98,.92),smoothstep(.15,.95,y));c=mix(c,vec3(1.,.86,.45),.25*sin(r.x*3.+T*.3)*.5+.12);c+=vec3(1.)*pow(max(0.,dot(r,normalize(vec3(-.6,.7,.4)))),40.)*2.5;c+=vec3(1.,.9,.6)*pow(max(0.,dot(r,normalize(vec3(.8,.2,.6)))),12.)*.8;return c;}',
 'void main(){vec2 uv=(gl_FragCoord.xy-C*R)/R.y;vec3 ro=vec3(0.,0.,D),rd=normalize(vec3(uv,-1.75));float t=0.,d;',
 ' for(int i=0;i<64;i++){d=map(ro+rd*t);if(d<.002||t>8.)break;t+=d*.9;}',
 ' if(t>8.){gl_FragColor=vec4(0.);return;}',
 ' vec3 p=ro+rd*t,n=nor(p),r=reflect(rd,n);float fr=pow(1.-max(0.,dot(n,-rd)),3.);',
 ' vec3 gold=vec3(1.,.8,.18);vec3 film=.5+.5*cos(6.2831*(fr*.6+vec3(0.,.12,.3))+T*.2);',
 ' vec3 col=env(r)*mix(gold,vec3(1.),.3);col=mix(col,mix(col,film*vec3(1.,.9,.6),.5),fr*.35);col+=gold*.25*(.5+.5*n.y)+vec3(1.)*fr*.25;',
 ' col=col/(1.+col*.35);gl_FragColor=vec4(pow(col,vec3(.9)),1.);}'].join('\n');
 function sh(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)){throw gl.getShaderInfoLog(o)}return o;}
 var pr;try{pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,vs));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);gl.useProgram(pr);}catch(e){hero.classList.add('no-gl');return;}
 var bf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,bf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);var lp=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(lp);gl.vertexAttribPointer(lp,2,gl.FLOAT,false,0,0);
 var uR=gl.getUniformLocation(pr,'R'),uT=gl.getUniformLocation(pr,'T'),uM=gl.getUniformLocation(pr,'M'),uS=gl.getUniformLocation(pr,'S'),uC=gl.getUniformLocation(pr,'C'),uD=gl.getUniformLocation(pr,'D');
 var q=PHONE?.7:Math.min(devicePixelRatio,1.5)*.75,mx=0,my=0,tmx=0,tmy=0,vis=true,slow=0,fr=0,last=performance.now(),run=true;
 function size(){var r=hero.getBoundingClientRect();cv.width=Math.round(r.width*q);cv.height=Math.round(r.height*q);gl.viewport(0,0,cv.width,cv.height);}
 size();addEventListener('resize',size);
 addEventListener('pointermove',function(e){tmx=e.clientX/innerWidth-.5;tmy=e.clientY/innerHeight-.5;},{passive:true});
 if('IntersectionObserver' in window)new IntersectionObserver(function(es){vis=es[0].isIntersecting}).observe(hero);
 var t0=performance.now();
 function draw(n){if(!run)return;requestAnimationFrame(draw);if(!vis||document.hidden)return;var dt=n-last;last=n;fr++;if(fr>20&&fr<140&&dt>42)slow++;if(slow>40){run=false;hero.classList.add('no-gl');cv.style.display='none';return;}
  mx+=(tmx-mx)*.06;my+=(tmy-my)*.06;var sc=Math.min(1,scrollY/innerHeight);
  gl.uniform2f(uR,cv.width,cv.height);gl.uniform1f(uT,(n-t0)/1000);gl.uniform2f(uM,mx,my);gl.uniform1f(uS,sc);gl.uniform2f(uC,PHONE?.74:.76,PHONE?.84:.6);gl.uniform1f(uD,PHONE?7.:5.6);gl.drawArrays(gl.TRIANGLES,0,3);}
 requestAnimationFrame(draw);
})();}
/* ---------- GSAP + Lenis ---------- */
if(RM||!window.gsap||!window.ScrollTrigger){[].forEach.call(document.querySelectorAll('.rv'),function(e){e.classList.add('in')});return;}
gsap.registerPlugin(ScrollTrigger);
var lenis=null;if(window.Lenis){lenis=new Lenis({duration:1.15,smoothWheel:true});lenis.on('scroll',ScrollTrigger.update);gsap.ticker.add(function(t){lenis.raf(t*1000)});gsap.ticker.lagSmoothing(0);
 document.addEventListener('click',function(e){var a=e.target.closest('a[href^="#"]');if(!a)return;var id=a.getAttribute('href');if(id.length<2)return;var el=document.querySelector(id);if(el){e.preventDefault();lenis.scrollTo(el,{offset:-10});}});}
var E='expo.out';
// split helper
function split(el){if(el.dataset.split)return el.querySelectorAll('.ch');el.dataset.split=1;var out=[];function walk(n){[].slice.call(n.childNodes).forEach(function(c){if(c.nodeType===3){var f=document.createDocumentFragment();c.textContent.split(/(\s+)/).forEach(function(w){if(!w)return;if(/^\s+$/.test(w)){f.appendChild(document.createTextNode(w));return;}var wd=document.createElement('span');wd.className='wd';w.split('').forEach(function(ch){var s=document.createElement('span');s.className='ch';s.textContent=ch;wd.appendChild(s);out.push(s)});f.appendChild(wd);});n.replaceChild(f,c);}else if(c.nodeType===1&&!c.classList.contains('ch')){walk(c);}});}walk(el);el.setAttribute('aria-label',el.textContent.replace(/\s+/g,' ').trim());return out;}
// stop the CSS reveal fighting GSAP
[].forEach.call(document.querySelectorAll('.rv'),function(e){e.classList.add('in');e.style.transition='none';e.style.opacity='';e.style.transform='';});
// hero intro (waits for the opening animation to finish)
var wmc=document.querySelectorAll('.wm span'),h1=document.querySelector('.hrow h1'),c1=h1?split(h1):[];
if(wmc.length)gsap.set(wmc,{transition:'none',y:0,yPercent:110,rotate:6});gsap.set(c1,{yPercent:120,opacity:0});gsap.set('.hrow .who,.hrow .acts',{y:24,opacity:0});gsap.set('#gl',{opacity:0,scale:.9});
function intro(){gsap.to(wmc,{yPercent:0,rotate:0,duration:1.6,ease:E,stagger:.045});gsap.to(c1,{yPercent:0,opacity:1,duration:1.2,ease:E,stagger:.012,delay:.4});gsap.to('.hrow .who,.hrow .acts',{y:0,opacity:1,duration:1.2,ease:E,delay:.75,stagger:.1});gsap.to('#gl',{opacity:1,scale:1,duration:2.2,ease:E,delay:.2});}
(function wait(n){if(document.querySelector('.lw-curtain')&&n<80){setTimeout(function(){wait(n+1)},100);}else intro();})(0);
// wordmark drifts on scroll
gsap.to('.hero .wm',{yPercent:-18,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}});
// section titles: chars rise
[].forEach.call(document.querySelectorAll('.sh h2,.hz .cap h2,.cx h2,.kit h3,.pl h3'),function(h){var c=split(h);gsap.from(c,{yPercent:110,opacity:0,rotate:4,duration:1.3,ease:E,stagger:.022,scrollTrigger:{trigger:h,start:'top 88%'}});});
// statement: pinned while words light up
var st=document.querySelector('.stmt');if(st){var ws=st.querySelectorAll('.w');gsap.set(ws,{color:'rgba(17,17,17,.12)'});
 gsap.to(ws,{color:'#111',stagger:.1,ease:'none',scrollTrigger:{trigger:st,start:PHONE?'top 70%':'top top',end:PHONE?'bottom 40%':'+=120%',scrub:true,pin:!PHONE}});}
// pinned horizontal gallery
var hz=document.querySelector('.hz');if(hz){var tk=hz.querySelector('.tk'),pg=hz.querySelector('.prog i');
 if(!PHONE){var dist=function(){return tk.scrollWidth-innerWidth+20};gsap.to(tk,{x:function(){return -dist()},ease:'none',scrollTrigger:{trigger:hz,start:'top top',end:function(){return '+='+dist()},scrub:1,pin:true,invalidateOnRefresh:true,onUpdate:function(s){if(pg)pg.style.transform='scaleX('+s.progress+')'}}});
  [].forEach.call(tk.querySelectorAll('img'),function(im){gsap.fromTo(im,{xPercent:-6},{xPercent:6,ease:'none',scrollTrigger:{trigger:hz,start:'top top',end:function(){return '+='+dist()},scrub:true}})});}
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
gsap.from('.ac-card',{y:60,opacity:0,duration:1.2,ease:E,stagger:.06,scrollTrigger:{trigger:'.ac-grid',start:'top 85%'}});
[].forEach.call(document.querySelectorAll('.st b'),function(b){var n=parseInt(b.textContent,10),o={v:0};gsap.to(o,{v:n,duration:1.4,ease:'power2.out',scrollTrigger:{trigger:b,start:'top 90%'},onUpdate:function(){b.textContent=('0'+Math.round(o.v)).slice(-2)}});});
gsap.from('.st article',{y:50,opacity:0,duration:1.2,ease:E,stagger:.1,scrollTrigger:{trigger:'.st',start:'top 85%'}});
var cl=document.querySelector('.cl .big');if(cl){var cc=split(cl);gsap.from(cc,{opacity:.08,duration:.6,stagger:.006,ease:'none',scrollTrigger:{trigger:cl,start:'top 85%',end:'bottom 55%',scrub:true}});}
// plans page cards
gsap.from('.tc',{y:80,opacity:0,rotateX:8,duration:1.4,ease:E,stagger:.12,scrollTrigger:{trigger:'.tg',start:'top 90%'}});
gsap.from('.mx tbody tr',{opacity:0,x:-20,duration:.8,ease:E,stagger:.02,scrollTrigger:{trigger:'.mx',start:'top 85%'}});
// closer
gsap.from('.cx .acts .pill',{y:30,opacity:0,duration:1.2,ease:E,stagger:.1,scrollTrigger:{trigger:'.cx',start:'top 70%'}});
addEventListener('load',function(){ScrollTrigger.refresh()});
})();
