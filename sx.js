(function(){
var RM=matchMedia('(prefers-reduced-motion: reduce)').matches,FINE=matchMedia('(pointer:fine)').matches;
function isPhone(){return innerWidth<820}
var G=window.gsap,ST=window.ScrollTrigger,HAS=!!(G&&ST);
if(HAS)G.registerPlugin(ST);
/* ---------- marquee: two rows, scroll velocity ---------- */
(function(){var rows=document.querySelectorAll('.vmx-tr');if(!rows.length||RM)return;var x=[0,0],vel=0,last=scrollY,vis=false,W=[0,0];addEventListener('resize',function(){W=[0,0]});
 if('IntersectionObserver' in window)new IntersectionObserver(function(e){vis=e[0].isIntersecting}).observe(document.querySelector('.vmx'));
 (function loop(){requestAnimationFrame(loop);var d=scrollY-last;last=scrollY;vel+=(d-vel)*.15;if(!vis)return;
  for(var i=0;i<2;i++){var w=W[i]||(W[i]=rows[i].scrollWidth/2),dir=i?1:-1,sp=(1.2+Math.min(14,Math.abs(vel)*.6));x[i]+=dir*sp;if(x[i]<-w)x[i]+=w;if(x[i]>0)x[i]-=w;
   var sk=Math.max(-10,Math.min(10,vel*.35))*(i?-1:1);var v='translate3d('+x[i].toFixed(1)+'px,0,0) skewX('+sk.toFixed(2)+'deg)';if(rows[i]._t!==v){rows[i].style.transform=v;rows[i]._t=v;}}})();})();
/* ---------- what I do: pinned showcase ---------- */
(function(){var st=document.querySelector('.svx-stage');if(!st)return;var its=st.querySelectorAll('.svx-it'),pr=st.querySelectorAll('.svx-prog i');
 function split(h){if(h.dataset.s)return h.querySelectorAll('.ch');h.dataset.s=1;var t=h.textContent;h.setAttribute('aria-label',t);h.innerHTML=t.split(' ').map(function(w){return '<span style="display:inline-block;white-space:nowrap">'+w.split('').map(function(c){return '<span class="ch">'+c+'</span>'}).join('')+'</span>'}).join(' ');return h.querySelectorAll('.ch');}
 if(!HAS||RM){[].forEach.call(its,function(it){it.style.visibility='visible';it.style.position='relative'});st.style.height='auto';return;}
 if(isPhone()){[].forEach.call(its,function(it){var h=it.querySelector('.svx-h'),c=split(h);G.from(c,{yPercent:110,opacity:0,duration:1,ease:'expo.out',stagger:.02,scrollTrigger:{trigger:it,start:'top 80%'}});G.from(it.querySelector('.svx-disc'),{scale:.6,rotate:-30,opacity:0,duration:1.4,ease:'expo.out',scrollTrigger:{trigger:it,start:'top 85%'}});it.classList.add('play');});var eq=function(){var m=0;[].forEach.call(its,function(it){it.style.minHeight='';m=Math.max(m,it.offsetHeight)});[].forEach.call(its,function(it){it.style.minHeight=m+'px'})};eq();addEventListener('load',eq);[].forEach.call(its,function(it,i){var nx=its[i+1];if(!nx)return;G.to(it,{scale:.93,ease:'none',scrollTrigger:{trigger:nx,start:'top bottom',end:'top 30%',scrub:true}})});return;}
 var tl=G.timeline({scrollTrigger:{trigger:st,anticipatePin:1,start:'top 9%',end:'+='+(its.length*38)+'%',pin:true,scrub:.8,onUpdate:function(s){var k=Math.min(its.length-1,Math.floor(s.progress*its.length*.999));[].forEach.call(pr,function(p,i){p.classList.toggle('on',i<=k)});}}});
 [].forEach.call(its,function(it,i){var c=split(it.querySelector('.svx-h')),d=it.querySelector('.svx-disc'),o=it.querySelectorAll('.svx-no,.svx-p');
  if(i===0){pr[0]&&pr[0].classList.add('on');}else{
   var prev=its[i-1],pc=prev.querySelectorAll('.svx-h .ch'),pd=prev.querySelector('.svx-disc'),po=prev.querySelectorAll('.svx-no,.svx-p');
   tl.to(pc,{yPercent:-120,opacity:0,stagger:.01,duration:.5,ease:'power2.in'},'+=.6').to(po,{y:-30,opacity:0,duration:.4},'<').to(pd,{scale:.5,rotate:60,opacity:0,duration:.6,ease:'power2.in'},'<')
     .set(prev,{visibility:'hidden'}).set(it,{visibility:'visible'})
     .fromTo(c,{yPercent:120,opacity:0},{yPercent:0,opacity:1,stagger:.015,duration:.7,ease:'expo.out'}).fromTo(o,{y:30,opacity:0},{y:0,opacity:1,duration:.6},'<.1').fromTo(d,{scale:.5,rotate:-60,opacity:0},{scale:1,rotate:0,opacity:1,duration:.8,ease:'expo.out'},'<');}
 });tl.to({},{duration:.6});
 if(FINE)st.addEventListener('mousemove',function(e){var r=st.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;[].forEach.call(st.querySelectorAll('.svx-disc'),function(d){d.style.translate=(x*20)+'px '+(y*20)+'px'})});
 [].forEach.call(its,function(it){it.classList.add('play')});
})();
/* ---------- brand kit: book opens, pieces fly out ---------- */
(function(){var s=document.querySelector('.bkx');if(!s)return;var cv=s.querySelector('.bk-cover'),book=s.querySelector('.book'),cs=s.querySelectorAll('.bkx-c');
 if(!HAS||RM){G&&G.set(cv,{rotateY:-160});[].forEach.call(cs,function(c){c.style.opacity=1});if(!isPhone())place(1);return;}
 function pos(i,n){var st=s.querySelector('.bkx-stage'),W=st.clientWidth,H=st.clientHeight,b=book.offsetWidth*1.08,bh=book.offsetHeight*1.08,cw=cs[0].offsetWidth,ch=cs[0].offsetHeight,RX=Math.min(W/2-cw/2-6,b+cw/2+26),RY=Math.min(H/2-ch/2-6,bh/2+ch/2+20),a=-Math.PI/2+i/n*Math.PI*2,co=Math.cos(a),si=Math.sin(a);return {x:RX*(co<0?-1:1)*Math.pow(Math.abs(co),.55),y:RY*(si<0?-1:1)*Math.pow(Math.abs(si),.55),r:co*-4}}
 function place(p){[].forEach.call(cs,function(c,i){var q=pos(i,cs.length);c.style.transform='translate('+q.x*p+'px,'+q.y*p+'px) rotate('+q.r*p+'deg)';c.style.opacity=1})}
 if(isPhone()){var tl=G.timeline({scrollTrigger:{trigger:s,start:'top 70%'}});tl.to(cv,{rotateY:-160,duration:1.4,ease:'power3.inOut'}).fromTo(cs,{y:40,opacity:0,scale:.8},{y:0,opacity:1,scale:1,duration:.8,ease:'back.out(1.6)',stagger:.06},'-=.4');return;}
 var tl=G.timeline({scrollTrigger:{trigger:s,anticipatePin:1,start:'top 8%',end:'+=65%',pin:true,scrub:.8,invalidateOnRefresh:true}});
 tl.to(book,{rotateY:-8,rotateX:8,scale:1.08,duration:.5}).to(cv,{rotateY:-162,duration:1,ease:'power2.inOut'},'<.1');
 [].forEach.call(cs,function(c,i){tl.fromTo(c,{x:0,y:0,rotate:0,scale:.4,opacity:0},{x:function(){return pos(i,cs.length).x},y:function(){return pos(i,cs.length).y},rotate:function(){return pos(i,cs.length).r},scale:1,opacity:1,duration:.7,ease:'back.out(1.4)'},'-=0.55')});
 tl.to(book,{rotateY:-18,duration:.6});
})();
/* ---------- add-ons: 3D carousel ---------- */
(function(){var vp=document.querySelector('.adx-vp');if(!vp)return;var cs=vp.querySelectorAll('.adx-c'),big=document.querySelector('.adx-big'),ct=document.querySelector('.adx-ct b'),cur=-1;
 function upd(){var cx=vp.scrollLeft+vp.clientWidth/2,best=0,bd=1e9;
  [].forEach.call(cs,function(c,i){var d=(c.offsetLeft+c.offsetWidth/2-cx)/c.offsetWidth,ad=Math.abs(d);if(ad<bd){bd=ad;best=i}
   if(!RM){var ph=isPhone();c.style.transform=(ph?'translateX('+(-Math.max(-1.6,Math.min(1.6,d))*22)+'%) ':'')+'perspective(1200px) rotateY('+Math.max(-55,Math.min(55,-d*(ph?20:32)))+'deg) translateZ('+(-Math.min(ad,3)*(ph?70:130))+'px) scale('+(1-Math.min(ad,3)*(ph?.08:.06))+')';c.style.opacity=Math.max(ph?.45:.25,1-ad*(ph?.4:.3));c.style.zIndex=100-Math.round(ad*10);}});
  if(best!==cur){cur=best;[].forEach.call(cs,function(c,i){c.classList.toggle('on',i===best)});var t=('0'+(best+1)).slice(-2);if(ct)ct.textContent=t;if(big){big.textContent=t;if(HAS&&!RM)G.fromTo(big,{yPercent:30,opacity:0},{yPercent:0,opacity:1,duration:.6,ease:'expo.out'});}}}
 var raf=0;vp.addEventListener('scroll',function(){if(!raf)raf=requestAnimationFrame(function(){raf=0;upd()})},{passive:true});addEventListener('resize',upd);
 function go(k){var c=cs[Math.max(0,Math.min(cs.length-1,k))];vp.scrollTo({left:c.offsetLeft+c.offsetWidth/2-vp.clientWidth/2,behavior:RM?'auto':'smooth'})}
 document.querySelector('.adx-b.pv').addEventListener('click',function(){go(cur-1)});document.querySelector('.adx-b.nx').addEventListener('click',function(){go(cur+1)});
 vp.addEventListener('keydown',function(e){if(e.key==='ArrowRight'){go(cur+1);e.preventDefault()}if(e.key==='ArrowLeft'){go(cur-1);e.preventDefault()}});
 var dn=false,sx=0,sl=0,v=0,lx=0,moved=false;
 vp.addEventListener('pointerdown',function(e){if(e.pointerType!=='mouse')return;dn=true;moved=false;sx=lx=e.clientX;sl=vp.scrollLeft;vp.classList.add('drag');vp.setPointerCapture(e.pointerId)});
 vp.addEventListener('pointermove',function(e){if(!dn)return;v=e.clientX-lx;lx=e.clientX;if(Math.abs(e.clientX-sx)>4)moved=true;vp.scrollLeft=sl-(e.clientX-sx)});
 function up(){if(!dn)return;dn=false;vp.classList.remove('drag');var k=cur-Math.sign(v)*(Math.abs(v)>8?1:0);go(k)}
 vp.addEventListener('pointerup',up);vp.addEventListener('pointercancel',up);
 vp.addEventListener('click',function(e){if(moved){e.preventDefault();e.stopPropagation()}},true);
 requestAnimationFrame(function(){go(0);upd()});
 if(HAS&&!RM)G.from(cs,{y:120,rotateY:40,opacity:0,duration:1.4,ease:'expo.out',stagger:.05,scrollTrigger:{trigger:vp,start:'top 85%'},onComplete:upd,onUpdate:function(){}});
})();
/* ---------- how we work: gold path ---------- */
(function(){var s=document.querySelector('.hwx-stage');if(!s)return;var path=s.querySelector('.hwx-path'),gh=s.querySelector('.hwx-ghost'),svg=s.querySelector('.hwx-svg'),orb=s.querySelector('.hwx-orb'),sts=s.querySelectorAll('.hwx-st'),L=0,pts=[];
 function build(){var r=s.getBoundingClientRect();pts=[].map.call(sts,function(st){var n=st.querySelector('.hwx-node').getBoundingClientRect();return [n.left+n.width/2-r.left,n.top+n.height/2-r.top]});
  var d='M'+pts[0][0]+' '+(pts[0][1]-40)+' L'+pts[0][0]+' '+pts[0][1];
  for(var i=1;i<pts.length;i++){var a=pts[i-1],b=pts[i],my=(a[1]+b[1])/2,w=Math.abs(a[0]-b[0])<4?(i%2?22:-22):0;d+=' C'+(a[0]+w)+' '+my+' '+(b[0]+w)+' '+my+' '+b[0]+' '+b[1];}
  d+=' L'+pts[pts.length-1][0]+' '+(pts[pts.length-1][1]+60);
  svg.setAttribute('viewBox','0 0 '+r.width+' '+r.height);path.setAttribute('d',d);gh.setAttribute('d',d);L=path.getTotalLength();path.style.strokeDasharray=L;set(cur);}
 var cur=RM||!HAS?1:0;
 function set(p){cur=p;path.style.strokeDashoffset=L*(1-p);var pt=path.getPointAtLength(L*p);orb.style.transform='translate('+pt.x+'px,'+pt.y+'px)';
  [].forEach.call(sts,function(st,i){var lit=pt.y>=pts[i][1]-4||p>.999;st.classList.toggle('lit',lit)})}
 build();addEventListener('resize',build);addEventListener('load',build);
 if(!HAS||RM){set(1);return;}
 ST.create({trigger:s,start:'top 65%',end:'bottom 70%',scrub:.6,onUpdate:function(t){set(t.progress)},onRefresh:build});
 [].forEach.call(sts,function(st){G.from(st.querySelectorAll('.hwx-n,h3,p'),{y:50,opacity:0,duration:1.1,ease:'expo.out',stagger:.08,scrollTrigger:{trigger:st,start:'top 72%'}})});
})();
/* ---------- brands: 3D orbit ---------- */
(function(){var s=document.querySelector('.bwx');if(!s)return;var rings=s.querySelectorAll('.bwx-ring');if(RM){s.classList.add('flat');return;}
 var ang=[0,180],sp=[.12,-.09],boost=0,last=scrollY,vis=false,drag=false,dx=0,lx=0,iv=0;
 if('IntersectionObserver' in window)new IntersectionObserver(function(e){vis=e[0].isIntersecting}).observe(s);
 function R(i){var W=s.clientWidth;return isPhone()?(i?110:150):Math.min(W*.36,(i?330:470))}
 var tilt=[-14,10];
 s.addEventListener('pointerdown',function(e){drag=true;lx=e.clientX});['pointerup','pointercancel','blur'].forEach(function(t){addEventListener(t,function(){drag=false})});
 s.addEventListener('pointermove',function(e){if(drag){dx=e.clientX-lx;lx=e.clientX;ang[0]+=dx*.3;ang[1]-=dx*.3;iv=iv*.5+dx*.15}});
 (function loop(){requestAnimationFrame(loop);var d=scrollY-last;last=scrollY;boost+=(d*.08-boost)*.1;if(!vis)return;
  if(!drag)iv*=.95;var ph=isPhone();[].forEach.call(rings,function(rg,ri){if(!drag)ang[ri]+=sp[ri]+boost*(ri?-1:1)+(ri?-iv:iv);var ps=rg.children,n=ps.length,r=R(ri);
   [].forEach.call(ps,function(p,i){var a=(ang[ri]+i*360/n)*Math.PI/180,x=Math.sin(a)*r,z=Math.cos(a)*r,y=(ri?1:-1)*(isPhone()?70:110)+Math.sin(a)*tilt[ri]*(isPhone()?2:4),f=(z/r+1)/2;
    p.style.transform='translate(-50%,-50%) translate3d('+x+'px,'+y+'px,'+z+'px) scale('+(.72+f*.38)+')';p.style.opacity=(.18+f*.82).toFixed(2);});});})();
 if(HAS)G.from(s.querySelector('.bwx-core'),{scale:.2,opacity:0,duration:1.6,ease:'expo.out',scrollTrigger:{trigger:s,start:'top 75%'}});
})();
/* ---------- plans page: swipe dots + compare tabs ---------- */
(function(){var tg=document.querySelector('.tg'),ds=document.querySelectorAll('.tg-dots i');if(tg&&ds.length){var cs=tg.children;tg.addEventListener('scroll',function(){var c=tg.scrollLeft+tg.clientWidth/2,b=0,bd=1e9;[].forEach.call(cs,function(x,i){var d=Math.abs(x.offsetLeft+x.offsetWidth/2-c);if(d<bd){bd=d;b=i}});[].forEach.call(ds,function(d,i){d.classList.toggle('on',i===b)})},{passive:true});}
 var mw=document.querySelector('.mxw[data-p]'),tb=document.querySelectorAll('.mxt button');[].forEach.call(tb,function(b){b.addEventListener('click',function(){mw.setAttribute('data-p',b.dataset.p);[].forEach.call(tb,function(x){x.setAttribute('aria-selected',x===b?'true':'false')})})});})();
/* images fade in once they are ready, no pop */
(function(){[].forEach.call(document.querySelectorAll('.tile img,.hz figure img,.pic img'),function(im){if(im.complete&&im.naturalWidth)return;im.classList.add('ldg');var done=function(){im.classList.remove('ldg')};im.addEventListener('load',function(){(im.decode?im.decode():Promise.resolve()).then(done,done)});im.addEventListener('error',done);})})();
/* pause looping illustrations while they are off screen */
(function(){if(!('IntersectionObserver' in window))return;var io=new IntersectionObserver(function(es){es.forEach(function(e){e.target.classList.toggle('pz',!e.isIntersecting)})},{rootMargin:'120px'});[].forEach.call(document.querySelectorAll('.svx-it,.adx-c,.bkx-stage,.vmx,.bwx'),function(el){io.observe(el)})})();
setTimeout(function(){window.ScrollTrigger&&ScrollTrigger.refresh()},400);
/* phone <-> desktop layout switch (rotation, window resize): rebuild cleanly */
(function(){var was=isPhone(),t;addEventListener('resize',function(){clearTimeout(t);t=setTimeout(function(){if(isPhone()!==was)location.reload()},350)})})();
})();
