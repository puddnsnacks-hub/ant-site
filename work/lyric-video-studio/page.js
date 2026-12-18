(function(){
"use strict";
var reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;

/* 111 lines, an in and an out each */
var ticks=document.getElementById("lvs-ticks");
if(ticks){for(var i=0;i<111;i++){var p=document.createElement("span");p.style.setProperty("--i",i);p.appendChild(document.createElement("b"));p.appendChild(document.createElement("b"));ticks.appendChild(p)}}

/* play once when a band comes into view */
var bands=document.querySelectorAll("[data-anim]");
if(reduce||!("IntersectionObserver" in window)){bands.forEach(function(b){b.classList.add("is-in")})}
else{document.documentElement.classList.add("lvs-js");
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("is-in");io.unobserve(e.target)}})},{threshold:0.25});
  bands.forEach(function(b){io.observe(b)})}
})();

/* the preview: the timed lines cut in and out of the frame at their held times */
(function(){
"use strict";
var line=document.getElementById("lvs-screen-line"),btn=document.getElementById("lvs-replay"),note=document.getElementById("lvs-screen-note"),live=document.getElementById("lvs-screen-live");
if(!line||!btn)return;
var BEAT=60/92,SAMPLE=[[2,5],[7,9.5],[11.5,15],[17,19.5]].map(function(g,i){return {text:(window.LVS_LINES||[])[i]||"",in:g[0]*BEAT,out:g[1]*BEAT}});
var timer=0,t0=0,cues=SAMPLE,playing=false;
function cuesNow(){var mine=window.LVS_TIMING&&window.LVS_TIMING();
  if(mine){note.textContent="Your timing from the Sync demo, in the colors you see on the cover.";return mine}
  note.textContent="Sample timing. Time the four lines in the Sync demo, and they play here at your timing.";return SAMPLE}
function show(t){line.textContent=t;line.parentNode.classList.toggle("is-blank",!t)}
function tick(){var now=(performance.now()-t0)/1000,on="";cues.forEach(function(c){if(now>=c.in&&now<c.out)on=c.text});
  show(on);var end=cues[cues.length-1].out;
  if(now>=end){stop(true)}}
function play(){cues=cuesNow();clearInterval(timer);playing=true;btn.textContent="Stop the preview";if(window.LVS_ACT)LVS_ACT("Played the preview");t0=performance.now()-cues[0].in*1000;timer=setInterval(tick,40);live.textContent="Preview playing."}
function stop(done){clearInterval(timer);playing=false;btn.textContent="Play the preview";show(cues[cues.length-1].text);if(done)live.textContent="Preview finished."}
btn.addEventListener("click",function(){if(playing)stop(false);else play()});
show(SAMPLE[0].text);
})();

/* colors from the cover: a 28 by 28 grid sampled from the cover art, so no canvas is needed */
(function(){
"use strict";
var N=28,GRID="5a4f1c4a4c1444450b625c2060602a675e1fd9b547ddac39e4b11de9cd3fe7da68414816faf5bf7d782c71633b585323535315706935534a155c5d277a723c6d8835cbc8b6c08e52482e18e6e4eeb3a54cb2b4395e5c3754541b41481a5d561a615e2551501bc4b134d3b224e9c21ff8da19eedd653e411adbc6606a6e3d747038565d1e4e4e1858581d5547243e3715685f2e5a582aa4ae75c79d813f2c20e1dff6d7bb80c9b354505015645e115d780c7c8727b2b84e929d37847520dcbd2bc39e2dcaa224ecc60c3e4516414a1c78803f5c601f4748164e46189b9c407b61395c4e2854790a41420acaad65b5896d483124ccadbbceac53c2a24494a16e57612f556e2b4d780d6c8537ccd7776081227c9021718b184f760565790e84773d5c58196c692c4f5219728617b0b41b739511716e26968147587e14818e2dcb9f5bc28c63372c19c8ab4bb19c2bc1aa3df8f7eb281c0dbbbb96aca4772f320fdce2968e8d55a3be55bcc86346501a65821ae5e183bba55c112406163808a5a84fb3c5a0bbc37c958e34c3a43d90a282ccbd84e4bd95b5856540351ed1af7fb19c3fae9f3660961d5e58398ed74c93c94b75ce526ae66f8eed86b3f5aebdf9bc8f724ddcf4d1d8f0cd3a432b4e503c1b2b17161e0ff2f4daf5f8b9c1b4656c580df9f000ddc138d7a573553c22e2cf75bdb62ec5ba36d7c45cfbfdf2b9ba7cbbc36482913458601a689f117ba40795af2d98c11d5d4f20a2cb3b9cd62593a035c8937dbf786167632c64a4d0548fa9615d25efe600fef000ffdd00825e41503e2689f45a72e9485de9489dfa5c6252626355867a63af7e75c68087c88590bc8c9eafb8c99dd0e6a5b8d987a9de6da2ea77728c61f58d6cd17f679faf469ac87260a30a667814e0d508fadb00f5cf028159384f3a2695e31d9cdc1a7bd11573cd10583e4f5a4b7c55549d89709b6e940f5ba40072a200809e0082a50386a009a6ccaa849db486a3b9a1787a36302e7797b797a7717f9406ab9834d9c70be2c608e5b005fad9014534118ce871bcf39cbafa92adf471734c597f586e8d6e779a777f8e971e81b3007fa103859f0288a200b6893dbf8f8a9491a17585a75d8ab6537ba274a2d07869417a5614f1e9002406037c6125d8a70ff5ce00fdd40073970074a20172a8016ca102c2968ebf9089b98f90ba8f81373122ede477f0e696f8f1b8f2e6a1f0e289ecb48c6598bd4688bb4a86bf7681a46a8aabd38835be7915fdf500ffba00feb800efc301f6c300f8c8007b6b0a6a650d5d6c09546e01c89687c6928decc6c5e5beb2664019b57217c27c1ec98737d48946e09c54c77b453d5e6a2d71a23a4b61ffd3b1512614d38f5ad4c109fdee00eace02f1ca04ffca00daa60aefbd00e6be04c8ac3b83831a898b148e6574aa7987d5a7b6d793839b672adc8a20d58326de8a32e8a04ac27021c57f493e605e4e709dffbd96e078375c7054bb7537f0ec00f4e3047b5438c39b23b88b23834117d5aa08ffcf00b47f26bd8a4fb2855ba7846fb18597a3829e633921e1a40defa104ec9d12efa82cfac96899764b764d275b7c97ffc3a8d1783d5f796c798f7ed4881af8f300d9b207c79211dba80af0a3037a3c04603905ffcf00a69d1494931cb698372fa5015dbf0c283312a0701feb990eed9c21ea9a35e4a851efc57dca985c765f3fffc2a585563f23582f2544115c7256ca7a17b68c14f5e100f7dd00e8ba02f1cc00efb100fec900fbc4007ba90f729a104b7e031a8e035ec60d273016ab7818f3b322f0aa34f2b050f1ca85f1e2b7f6dbbced9569fec6bb1950271146210d1b06171f06ce8933955f12e1ad03e3b800fec700edb200febd00f6bd0058520e4194012f8601347b023a8a085abe04473718da9f1af2a906ea9905e09309de9309d7960c49441af59a84e2857b123b1c0208010a1303422f18dc811178440bfbd900e4a301f5bb00ffbd00fab000f1bc00ffdd002848651a4b1b163e08327a025290041515098582255a45167967148b7812a48e1d1a3a1b0b3d1f7f53423a553822481899825ab97d3fd28b32d5880ecca504ffca004f240aedaf01f8b10086560aa46f11ffe60044395a1b3d6e1c3c68518c0275a7066a94180f20090718050e240c1a2b139367208f643c113612102c131446221436100416021023050a2104051602ecd500ffd300090f03051402071703081303dcbe03f2db004541421d3368213862507327738a3652792b2f451f101c0c394c2a2a321b2b2c0d4a442332402a24331f0b2e0e0b2b0c0b18090f1d101a23130e1c0ae8d104ffd7004a4306030a02030e02020a01e9e000feea004c6a14395b1855662c507f4883b05c5a785929491c689e5b70a35e79a9727fb26f67885b12200d0c1c0a0b300c0f34113c4e4485baa47ab693234215776307ffd0001619063d773d111a06020801dbc908fef100576a254d712b4f6a2a4f795068914a13221147783b5081565787664f865918281428391a568967497e6f0d1d0907220835493d6a9ca064988a294420080b02ffd6005a6e384c8348355a2f050f03b5980ffbf200496320426d294b6c244c7137517d47101f0e5b926f588d83548a8e598e90628f814777566da1965987952431212028111722155f86915389804c7f730a0f04fce1004d622d437d444c7e3b0a1404b6a80df3ed06344b19385b1b41581c3966383969392e462b3e79483b75623f71653e6e69396e54396a5a3d7666467a795940236f44153e50405c877963866d4d7550384927fbf200536c264476424c78372b5322daca0e7a7912283d132f46153a49152e5529335b2c3b63392b613a3a683e3e6b3f406e414e8c4d3a7639518c4c569760392e1351350d5187534e844d5d6e5e506b486b5b29fefe00485425485d30425c2d3b4b1d675317fcf90025340f283b11273f1327471f234d25274f2e2d5925345a252d5b2438672b3b722e3e76353b7936447f4a497a3c4170314474323f6b31465e3e38522ff7f100fdfb0044441b4150244651223d461b313611e5ce07fbef002b34112c391323441c24441b25451b24481d304d1e304d1e3052213654243957243159273959283e5321305623334f1f3951273d5328374720bcad16e8d30948431e45421c45461d42411a303b13323610eab4002c3610313813233d15243d18213c162540182644142e42192b44152c46172f4a173142182d45192c4c1a2e4519363e1932431a39471c304117333a163a4219394017373e17394218313e152e38142e390e2e40112f3b112f3c13";
var cover=document.getElementById("lvs-cover"),at=document.getElementById("lvs-cover-at"),screen=document.getElementById("lvs-screen"),pair=document.getElementById("lvs-pair");
var btns=[].slice.call(document.querySelectorAll("#lvs-spots [data-spot]"));
if(!cover||!screen)return;
function h2r(h){return [1,3,5].map(function(i){return parseInt(h.slice(i,i+2),16)})}
function lum(h){var c=h2r(h).map(function(v){v/=255;return v<=0.04045?v/12.92:Math.pow((v+0.055)/1.055,2.4)});return .2126*c[0]+.7152*c[1]+.0722*c[2]}
function ratio(a,b){var x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
function hsl(h){var r=h2r(h).map(function(v){return v/255}),R=r[0],G=r[1],B=r[2],mx=Math.max(R,G,B),mn=Math.min(R,G,B),d=mx-mn,l=(mx+mn)/2,u=0,s=0;
  if(d){s=l>.5?d/(2-mx-mn):d/(mx+mn);u=(mx===R?(G-B)/d+(G<B?6:0):mx===G?(B-R)/d+2:(R-G)/d+4)/6}return [u,s,l]}
function hex(h,s,l){var a=s*Math.min(l,1-l);function f(n){var k=(n+h*12)%12,v=Math.round(255*(l-a*Math.max(-1,Math.min(k-3,9-k,1))));return (v<16?"0":"")+v.toString(16)}return "#"+f(0)+f(8)+f(4)}
/* the sampled hue as light type on a deep ground, lifted until it reads at 7 to 1 */
function colors(c){var t=hsl(c),s=t[1]<.12?t[1]:Math.max(t[1],.7),l=Math.min(Math.max(t[2],.5),.72),ground=hex(t[0],Math.min(s,.75),.1),ink=hex(t[0],s,l);
  while(ratio(ink,ground)<7&&l<.96){l+=.02;ink=hex(t[0],s,l)}return {ink:ink,ground:ground}}
function colorAt(u,v){var i=Math.min(N-1,Math.floor(u*N)),j=Math.min(N-1,Math.floor(v*N)),k=(j*N+i)*6;return "#"+GRID.slice(k,k+6)}
function pick(u,v,name,btn){var c=colors(colorAt(u,v));at.style.left=u*100+"%";at.style.top=v*100+"%";
  [screen,pair].forEach(function(e){e.style.setProperty("--page-screen-ground",c.ground);e.style.setProperty("--page-screen-ink",c.ink)});
  pair.textContent=name+": contrast "+ratio(c.ink,c.ground).toFixed(1)+" to 1.";
  btns.forEach(function(b){b.setAttribute("aria-pressed",String(b===btn))})}
btns.forEach(function(b,i){var p=b.getAttribute("data-spot").split(",").map(Number),name=b.textContent.trim();
  b.firstElementChild.style.background=colorAt(p[0],p[1]);
  b.addEventListener("click",function(){pick(p[0],p[1],name,b);if(window.LVS_ACT)LVS_ACT("Picked the "+name.toLowerCase()+" on the cover")});
  if(!i)pick(p[0],p[1],name,b)});
cover.addEventListener("click",function(e){var r=cover.getBoundingClientRect(),u=(e.clientX-r.left)/r.width,v=(e.clientY-r.top)/r.height;
  if(u<0||u>=1||v<0||v>=1)return;pick(u,v,"Your spot",null);if(window.LVS_ACT)LVS_ACT("Picked a spot on the cover")});
})();

/* the ladybug: opens on a hold, ignores a tap */
(function(){
"use strict";
var lady=document.getElementById("lvs-lady"),plain=document.getElementById("lvs-lady-open"),note=document.getElementById("lvs-lady-n"),rep=document.getElementById("lvs-report"),log=document.getElementById("lvs-log");
if(!lady)return;
var HOLD=600,timer=0,held=false,keyDown=false;
function ago(t){var s=Math.round((Date.now()-t)/1000);return s<5?"just now":s<60?s+"s ago":Math.round(s/60)+"m ago"}
function row(a,b){var li=document.createElement("li");[a,b].forEach(function(x){if(x){var s=document.createElement("span");s.textContent=x;li.appendChild(s)}});log.appendChild(li)}
function fill(){log.textContent="";var acts=(window.LVS_ACTS||[]).slice().reverse();
  if(!acts.length)row("No steps recorded yet. Time a line in the Sync demo, then hold the ladybug again.");
  acts.forEach(function(x){row(x.a,ago(x.t))})}
function set(on){if(on)fill();rep.hidden=!on;lady.setAttribute("aria-expanded",String(on));plain.setAttribute("aria-expanded",String(on));
  plain.textContent=on?"Close the report":"Open without holding";note.textContent=on?"Report open. Your last steps are in it.":"Hold it to open a report."}
function down(){if(held)return;held=true;lady.classList.add("is-holding");timer=setTimeout(function(){held=false;lady.classList.remove("is-holding");set(true)},HOLD)}
function up(tap){if(!held)return;held=false;clearTimeout(timer);lady.classList.remove("is-holding");if(tap&&rep.hidden)note.textContent="That was a tap. Hold it."}
lady.addEventListener("pointerdown",function(e){if(e.button>0)return;try{lady.setPointerCapture(e.pointerId)}catch(x){}down()});
lady.addEventListener("pointerup",function(){up(true)});lady.addEventListener("pointercancel",function(){up(false)});
lady.addEventListener("contextmenu",function(e){e.preventDefault()});
lady.addEventListener("keydown",function(e){if(e.key!==" "&&e.key!=="Enter")return;e.preventDefault();if(e.repeat||keyDown)return;keyDown=true;down()});
lady.addEventListener("keyup",function(e){if(e.key!==" "&&e.key!=="Enter")return;e.preventDefault();keyDown=false;up(true)});
lady.addEventListener("blur",function(){keyDown=false;up(false)});
/* assistive tech sends a click with no press behind it */
lady.addEventListener("click",function(e){if(e.detail===0)set(true)});
plain.addEventListener("click",function(){set(rep.hidden)});
})();
