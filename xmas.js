/* NEN AUDIO 크리스마스 장식 — 12월 25일~31일에만 (보는 사람 컴퓨터 날짜 기준), 1월 1일 0시에 저절로 사라짐.
   쓰는 곳: 홈(전구 줄·미터 트리·눈), HUB 옆 두 칸, Set Monitor Lite 광고 칸 (움직이는 눈은 없음. Lite는 제품 화면을 가리지 않게 이름표 위 눈만)
   미리보기: ?xmas=on | ?xmas=off · 완전히 빼려면 이 파일을 부르는 <script> 줄만 지우면 됨 */
(function(){
  var q = (location.search.match(/[?&]xmas=(on|off)/)||[])[1], now = new Date();
  var on = q ? q === "on" : (now >= new Date(2026,11,25) && now < new Date(2027,0,1));
  if (!on) return;
  var R="#E0483C", G="#3FA55F", Y="#FFB21F", W="#F3F0E8", NS="http://www.w3.org/2000/svg";
  var css = document.createElement("style");
  css.textContent =
    ".xm{pointer-events:none;display:block}.xm i{display:block}"
  + "@keyframes xmb{0%,49%{opacity:1}50%,100%{opacity:.32}}"
  + ".xm .b0{animation:xmb 2.4s steps(1) infinite}.xm .b1{animation:xmb 2.4s steps(1) -1.2s infinite}.xm .b2{animation:xmb 3.6s steps(1) -.8s infinite}"
  + ".xm-l{background:none!important;position:absolute;overflow:visible;z-index:3}"
  + ".xm-t{overflow:visible}"
  + ".xm-s{position:absolute;inset:0 0 0 63%;overflow:hidden;z-index:0}"
  + ".xm-s i{position:absolute;top:-8px;background:#F3F0E8;animation:xmf linear infinite}"
  + "@keyframes xmf{to{transform:translate3d(var(--x),var(--h),0)}}"
  + ".xm-c{position:absolute;left:0;top:-6px;width:100%;height:10px;overflow:hidden}"
  + "@media (prefers-reduced-motion:reduce){.xm *{animation:none!important}.xm-s{display:none}}";
  document.head.appendChild(css);

  function svg(cls,w,h){ var s=document.createElementNS(NS,"svg"); s.setAttribute("class","xm "+cls); s.setAttribute("viewBox","0 0 "+w+" "+h); s.setAttribute("width",w); s.setAttribute("height",h); s.setAttribute("aria-hidden","true"); return s; }
  function rect(s,x,y,w,h,f,c){ var r=document.createElementNS(NS,"rect"); r.setAttribute("x",x); r.setAttribute("y",y); r.setAttribute("width",w); r.setAttribute("height",h); r.setAttribute("fill",f); if(c) r.setAttribute("class",c); s.appendChild(r); }

  /* 전구 줄: 폭에 맞춰 늘어진 선 + 네모 전구 */
  function lights(host, o){
    var old = host.querySelector(".xm-l"); if (old) old.remove();
    var w = host.clientWidth - (o.inset||0)*2; if (w < 40) return;
    var n = Math.max(2, Math.round(w/o.swag)), sw = w/n, s = svg("xm-l", w, o.sag+o.b*2), d="", k=0, cs=[R,Y,G,W];
    s.style.left=(o.inset||0)+"px"; s.style.top=o.top;
    for (var i=0;i<n;i++) d += (i?"":"M0 0")+"Q"+(sw*(i+.5))+" "+(o.sag*2)+" "+(sw*(i+1))+" 0";
    var p=document.createElementNS(NS,"path"); p.setAttribute("d",d); p.setAttribute("fill","none"); p.setAttribute("stroke",o.wire); p.setAttribute("stroke-width","1.5"); s.appendChild(p);
    for (i=0;i<n;i++) for (var j=0;j<o.per;j++){ var t=(j+.5)/o.per, x=sw*(i+t), y=4*o.sag*t*(1-t);
      rect(s, x-1.5, y-1, 3, 4, o.wire); rect(s, x-o.b/2, y+3, o.b, o.b*1.3, cs[k%4], "b"+(k%3)); k++; }
    host.appendChild(s);
  }

  /* 미터 트리: 레벨 미터 칸을 쌓은 모양 */
  function tree(cw, ch, g, dim){
    var rows=[1,3,5,3,5,7,9,7,9,11,13,11,13,15,17], N=17, w=N*(cw+g)-g, top=ch*3.9, s=svg("xm-t", w, top+(rows.length+2)*(ch+g)+4), cx=w/2;
    var u=ch/2.2; [[0,-4,1],[0,-3,1],[0,-2,3],[0,-1,7],[0,0,3],[0,1,1],[0,2,1]].forEach(function(a){ var ww=a[2]*u; rect(s, cx-ww/2, top-g-u*3+a[1]*u, ww, u+.4, Y); });
    var orn={ "2,1":R,"4,3":Y,"5,1":W,"6,6":R,"6,2":Y,"8,4":W,"8,7":Y,"9,1":R,"9,8":R,"10,5":Y,"10,11":W,"12,2":W,"12,6":R,"12,10":Y,"13,13":R,"13,4":Y,"14,1":R,"14,8":W,"14,11":Y,"14,15":W }, k=0;
    rows.forEach(function(n,r){ var x0=cx-(n*(cw+g)-g)/2, y=top+r*(ch+g);
      for (var c=0;c<n;c++){ var o=orn[r+","+c], e=Math.abs(c-(n-1)/2)/((n-1)/2||1);
        rect(s, x0+c*(cw+g), y, cw, ch, o || (e>.8?dim[2]:e>.4?dim[1]:dim[0]), o?"b"+(k++%3):""); } });
    for (var t=0;t<2;t++) for (var c=0;c<3;c++) rect(s, cx-(3*(cw+g)-g)/2+c*(cw+g), top+(rows.length+t)*(ch+g), cw, ch, "#6B5632");
    return s;
  }
  var DARK=["#1D4A2E","#27663E","#358A54"];

  function rnd(a){ var x=Math.sin(a*127.1)*43758.5453; return x-Math.floor(x); }
  function snow(host, n){
    var b=document.createElement("div"); b.className="xm xm-s"; b.setAttribute("aria-hidden","true");
    for (var i=0;i<n;i++){ var f=document.createElement("i"), z=[2,3,3,4,5][i%5], T=13+rnd(i+9)*14;
      f.style.cssText="left:"+(rnd(i+1)*100).toFixed(1)+"%;width:"+z+"px;height:"+z+"px;opacity:"+(.25+z*.11).toFixed(2)+";--x:"+Math.round(rnd(i+5)*70-35)+"px;--h:"+(host.clientHeight+20)+"px;animation-duration:"+T.toFixed(1)+"s;animation-delay:-"+(rnd(i+3)*T).toFixed(1)+"s";
      b.appendChild(f); }
    host.insertBefore(b, host.firstChild);
  }
  /* 윗변에 쌓인 픽셀 눈 */
  function cap(host, u, seed, up){
    if (getComputedStyle(host).position==="static") host.style.position="relative";
    var w=host.clientWidth, s=svg("xm-c", w, 3*u); s.style.top=-(up||u)+"px"; s.style.height=3*u+"px"; s.setAttribute("preserveAspectRatio","none");
    for (var x=0,i=0;x<w;i++){ var l=u*(2+Math.floor(rnd(i+seed)*5)), h=1+Math.floor(rnd(i*3+seed)*3); rect(s,x,u*(rnd(i+seed*2)>.5?0:1),l,h*u,W); x+=l; }
    host.appendChild(s);
  }

  function start(){
    var nav=document.querySelector("nav.top"), hero=document.querySelector(".hero3"), hub=document.querySelector("header .logo"), ad=document.querySelector("a.card");
    if (nav){
      if (getComputedStyle(nav).position==="static") nav.style.position="relative";
      var lay=function(){ var m=innerWidth<=860; lights(nav,{top:"100%",swag:m?130:220,per:m?4:6,sag:m?12:20,b:m?6:8,wire:"#4b4942"}); }; lay();
      var rt; addEventListener("resize",function(){ clearTimeout(rt); rt=setTimeout(lay,150); });
    }
    if (hero){
      hero.style.position="relative";
      var st=document.createElement("style");
      st.textContent=".hero3>*:not(.xm):not(.xm-tw){position:relative;z-index:1}.xm-tw{position:absolute;right:28px;top:clamp(64px,7vw,96px);z-index:0}.xm-tw svg{width:min(29vw,400px);height:auto}"
        +"@media (max-width:1000px){.xm-tw{position:static;justify-self:start;order:-1;margin:22px 0 -4px}.xm-tw svg{width:132px}.xm-s{left:0!important;bottom:auto!important;height:190px}.xm-s i:nth-child(2n){display:none}}";
      document.head.appendChild(st);
      var tw=document.createElement("div"); tw.className="xm xm-tw"; tw.appendChild(tree(20,17,4,DARK)); hero.appendChild(tw);
      snow(hero,34);
      [].forEach.call(hero.querySelectorAll(".door"),function(d,i){ cap(d,3,i*7+2); });
    }
    if (hub){                                   // HUB 옆 목록 칸
      var h=document.querySelector("header"); h.style.position="relative"; cap(hub,2,4);
      lights(h,{top:"calc(100% + 7px)",swag:94,per:4,sag:9,b:5,wire:"#77736a"});
    }
    if (ad){                                    // 광고 칸
      var tp=document.querySelector(".top"); var big=document.querySelector(".salebox .big"), tg=document.querySelector(".tag");
      if (tg){ cap(tg,2,3,4); document.addEventListener("click",function(e){ if (e.target.closest && e.target.closest(".lang")) setTimeout(function(){ if (!tg.querySelector(".xm-c")) cap(tg,2,3,4); },0); }); }   // 언어 바꾸면 이름표가 새로 그려짐
      if (tp && !/setmonitor/.test(location.pathname)){ tp.style.position="relative"; lights(tp,{top:"calc(100% + 5px)",swag:94,per:4,sag:9,b:5,wire:"#77736a"}); }
      if (big){ big.style.position="relative"; var t=tree(5,5,1.5,DARK), bx=document.createElement("div"); bx.className="xm xm-tw"; bx.style.cssText="position:absolute;right:2px;bottom:-46px;line-height:0;letter-spacing:0"; bx.appendChild(t); big.appendChild(bx); }
    }
  }
  if (document.readyState==="loading") document.addEventListener("DOMContentLoaded",start); else start();
})();
