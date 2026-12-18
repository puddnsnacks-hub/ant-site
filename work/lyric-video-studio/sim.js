// Placeholder lines, no lyrics
var LVS_LINES = [
  "First line of the song",
  "Second line of the song",
  "Third line of the song",
  "Fourth line of the song"
];

(function(){
"use strict";
var reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;

/* one simulation per root; parts are found by data-k */
function LVS_SIM(root,opts){
var $=function(k){return root.querySelector('[data-k="'+k+'"]')};
var LINES=(opts.lines||[]).filter(function(s){return String(s).trim()}).map(String);
if(!LINES.length)LINES=["First line of the song"];
var N=LINES.length;

/* ---- Sync simulation: 92 BPM, 4/4, readout to the nearest sixteenth, nothing snaps ---- */
var BEAT=60/92,SIX=BEAT/4,LEN=[3,2.5,3.5,2.5],GUIDE=[],b0=2;
for(var g=0;g<N;g++){GUIDE.push([b0,b0+LEN[g%4]]);b0+=LEN[g%4]+2}
var END=(b0)*BEAT;
var win=$("win"),big=$("big"),bigA=$("bigA"),bigB=$("bigB"),stopB=$("stop"),hint=$("hint"),posO=$("pos"),head=$("head"),tSong=$("tSong"),tMe=$("tMe"),live=$("live");
var rowsEl=$("rows"),rowBtns=[];
LINES.forEach(function(t,i){var li=document.createElement("li");var b=document.createElement("button");b.type="button";b.className="lvs-row";b.disabled=true;
  ["-",t,""].forEach(function(x){var s=document.createElement("span");s.textContent=x;b.appendChild(s)});
  b.addEventListener("click",function(){redo(i)});li.appendChild(b);rowsEl.appendChild(li);rowBtns.push(b)});
var result="",st="idle",t0=0,now=0,line=0,holds=[],segs=[],down=false,raf=0,iv=0,swallow=false,keyHeld=false,redoing=-1;
var HINT0=hint.textContent;
GUIDE.forEach(function(gd){var b=document.createElement("b");b.style.left=(gd[0]*BEAT/END*100)+"%";b.style.width=((gd[1]-gd[0])*BEAT/END*100)+"%";tSong.appendChild(b)});
function pos(t){var s=Math.round(t/SIX);return (Math.floor(s/16)+1)+"."+(Math.floor((s%16)/4)+1)+"."+(s%4+1)}
function label(a,b){bigA.textContent=a;bigB.textContent=b}
function setHead(t){var w=tSong.getBoundingClientRect().width;head.style.left=(tSong.offsetLeft+Math.min(1,t/END)*w)+"px";posO.textContent=pos(t)}
function timedCount(){return holds.filter(function(h){return h&&h.out>h.in}).length}
function rowsClickable(on){rowBtns.forEach(function(b,i){var ok=on&&!!holds[i];b.disabled=!ok;b.setAttribute("aria-label",ok?"Mark "+LINES[i]+" again":LINES[i])})}
function loop(){
  now=(performance.now()-t0)/1000;
  if(now>=END){now=END;setHead(now);if(st==="run"){if(down)release();if(st==="run")finish(false)}else if(st==="redo"){if(down)release();if(st==="redo")endRedo(false)}else if(st==="review")endReview();return}
  setHead(now);
  if((st==="run"||st==="redo")&&down&&segs[line])segs[line].style.width=((now-holds[line].in)/END*100)+"%";
  if(st==="review")paintReview();
  if(!reduce)raf=requestAnimationFrame(loop);
}
function startClock(from){t0=performance.now()-(from||0)*1000;cancelAnimationFrame(raf);clearInterval(iv);if(reduce)iv=setInterval(loop,80);else raf=requestAnimationFrame(loop)}
function stopClock(){cancelAnimationFrame(raf);clearInterval(iv)}
function showWaiting(){win.classList.remove("lvs-lit","lvs-play");win.textContent=line<N?LINES[line]:""}
function clearRows(){rowBtns.forEach(function(b){b.parentNode.className="";b.children[0].textContent="-";b.children[2].textContent=""})}
function start(){st="run";line=0;holds=[];segs=[];down=false;tMe.textContent="";stopB.disabled=false;stopB.textContent="Stop";clearRows();rowsClickable(false);
  label("Press / hold / release","press when the lyric starts");showWaiting();
  hint.textContent="Hold the button while each gray block passes the marker.";startClock(0)}
function press(){if((st!=="run"&&st!=="redo")||down||line>=N)return;now=(performance.now()-t0)/1000;down=true;holds[line]={in:now,out:now};
  if(segs[line])segs[line].remove();var seg=document.createElement("b");seg.style.left=(now/END*100)+"%";seg.style.width="0%";tMe.appendChild(seg);segs[line]=seg;
  win.classList.add("lvs-lit");big.classList.add("lvs-down");label("Pressed","release when the line ends");}
function markRow(i){var h=holds[i],b=rowBtns[i];b.parentNode.className="lvs-timed";b.children[0].textContent=pos(h.in);b.children[2].textContent="held "+(h.out-h.in).toFixed(1)+" s"}
function release(){if(!down)return;now=Math.min(END,(performance.now()-t0)/1000);down=false;var h=holds[line];h.out=now;
  if(segs[line])segs[line].style.width=((h.out-h.in)/END*100)+"%";markRow(line);
  live.textContent="Line "+(line+1)+" starts at "+pos(h.in)+", held "+(h.out-h.in).toFixed(1)+" seconds.";
  big.classList.remove("lvs-down");
  if(st==="redo"){endRedo(true);return}
  line++;
  if(line>=N){finish(true)}else{label("Press / hold / release","press when the lyric starts");showWaiting()}}
function doneState(msg){st="done";down=false;big.classList.remove("lvs-down");stopB.disabled=false;stopB.textContent="Re-sync";
  var n=timedCount();result="Sync Complete · "+n+" of "+N+" lines timed";if(n<N)result="Stopped · "+n+" of "+N+" lines timed";
  win.classList.remove("lvs-lit","lvs-play");win.textContent=result;label("Play review","the line shows only between its in and out");rowsClickable(true);
  hint.textContent=msg}
function finish(all){stopClock();
  var n=timedCount();
  if(!n){st="idle";down=false;big.classList.remove("lvs-down");label("Start Sync","tap once to begin");stopB.disabled=true;stopB.textContent="Stop";line=0;showWaiting();setHead(0);
    hint.textContent="No line was timed. Tap Start Sync, then hold the button while each gray block passes the marker.";return}
  doneState(all?"Sync Complete. Missed one? Tap its row to mark it again.":"Stopped with "+n+" of "+N+" lines timed. Tap a row to mark it again.");
  live.textContent=result+".";
  if(all)review();}
function redo(i){if(st==="run"||st==="redo"||!holds[i])return;stopClock();st="redo";redoing=i;line=i;down=false;rowsClickable(false);
  rowBtns.forEach(function(b){b.parentNode.classList.remove("lvs-on")});rowBtns[i].parentNode.classList.add("lvs-on");
  var from=i>0?GUIDE[i-1][0]*BEAT:0;stopB.disabled=false;stopB.textContent="Stop";
  label("Press / hold / release","press when the lyric starts");showWaiting();
  hint.textContent="The song starts one line early for a run-up. Press when line "+(i+1)+" starts.";startClock(from);big.focus()}
function endRedo(ok){stopClock();var i=redoing;redoing=-1;line=N;rowBtns[i].parentNode.classList.remove("lvs-on");
  if(!ok&&holds[i]&&!(holds[i].out>holds[i].in))holds[i]=null;
  doneState(ok?"Line "+(i+1)+" marked again at "+pos(holds[i].in)+". Play review to watch it land.":"No new mark. Tap a row to try again.");
  if(ok)live.textContent="Line "+(i+1)+" marked again at "+pos(holds[i].in)+"."}
function review(){st="review";rowsClickable(false);label("Stop review","the window shows what the video will show");stopB.disabled=true;win.classList.add("lvs-play");startClock(0)}
function paintReview(){var on=-1;holds.forEach(function(h,i){if(h&&now>=h.in&&now<h.out)on=i});
  win.classList.toggle("lvs-lit",on>-1);win.textContent=on>-1?LINES[on]:"";
  rowBtns.forEach(function(b,i){b.parentNode.classList.toggle("lvs-on",i===on)})}
function endReview(){stopClock();rowBtns.forEach(function(b){b.parentNode.classList.remove("lvs-on")});
  doneState(timedCount()===N?"That is the lyric video: each line on screen only while your thumb was down. Missed one? Tap its row to mark it again.":"Tap a row to mark it again, or Re-sync to start over.")}
function reset(){stopClock();st="idle";line=0;holds=[];segs=[];down=false;tMe.textContent="";setHead(0);stopB.disabled=true;stopB.textContent="Stop";clearRows();rowsClickable(false);
  label("Start Sync","tap once to begin");showWaiting();hint.textContent=HINT0;big.focus()}

big.addEventListener("pointerdown",function(e){if(e.button>0)return;if(st==="run"||st==="redo"){swallow=true;try{big.setPointerCapture(e.pointerId)}catch(x){}press();e.preventDefault()}else swallow=false});
big.addEventListener("pointerup",function(){if(down&&!keyHeld)release()});
big.addEventListener("pointercancel",function(){if(down&&!keyHeld)release()});
big.addEventListener("contextmenu",function(e){e.preventDefault()});
big.addEventListener("click",function(){if(swallow){swallow=false;return}
  if(st==="idle")start();else if(st==="done")review();else if(st==="review"){endReview()}});
big.addEventListener("keydown",function(e){if(e.key!==" "&&e.key!=="Enter")return;
  if(st==="run"||st==="redo"){e.preventDefault();if(!e.repeat&&!down){keyHeld=true;press()}}});
big.addEventListener("keyup",function(e){if(e.key!==" "&&e.key!=="Enter")return;if(keyHeld){e.preventDefault();keyHeld=false;release()}});
big.addEventListener("blur",function(){if(down){keyHeld=false;release()}});
stopB.addEventListener("click",function(){if(st==="run"){if(down)release();if(st==="run"){finish(false)}}
  else if(st==="redo"){if(down)release();if(st==="redo"){endRedo(false)}}
  else if(st==="done")reset()});
window.addEventListener("resize",function(){setHead(st==="idle"?0:now)});
showWaiting();setHead(0);
if(opts.preset){opts.preset.forEach(function(p,i){holds[i]={in:p[0]*BEAT,out:p[1]*BEAT};var seg=document.createElement("b");seg.style.left=(holds[i].in/END*100)+"%";seg.style.width=((holds[i].out-holds[i].in)/END*100)+"%";tMe.appendChild(seg);segs[i]=seg;markRow(i)});
  line=N;now=END;setHead(END);doneState(opts.presetHint||"");}
if(opts.main){window.LVS_TIMING=function(){return st==="done"&&timedCount()===N?holds.map(function(h,i){return {text:LINES[i],in:h.in,out:h.out}}):null}}
}
var mainRoot=document.getElementById("lvs-sim");if(mainRoot)LVS_SIM(mainRoot,{lines:LVS_LINES,main:true});
var redoRoot=document.getElementById("lvs-sim2");if(redoRoot)LVS_SIM(redoRoot,{lines:LVS_LINES.slice(0,2),preset:[[2.25,4.75],[7.5,9.75]],presetHint:"Sample timing. Tap the second line to mark it again."});
})();
