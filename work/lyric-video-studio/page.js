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
  if(mine){note.textContent="Your timing from the Sync demo.";return mine}
  note.textContent="Sample timing. Time the four lines in the Sync demo, and they play here at your timing.";return SAMPLE}
function show(t){line.textContent=t;line.parentNode.classList.toggle("is-blank",!t)}
function tick(){var now=(performance.now()-t0)/1000,on="";cues.forEach(function(c){if(now>=c.in&&now<c.out)on=c.text});
  show(on);var end=cues[cues.length-1].out;
  if(now>=end){stop(true)}}
function play(){cues=cuesNow();clearInterval(timer);playing=true;btn.textContent="Stop the preview";t0=performance.now()-cues[0].in*1000;timer=setInterval(tick,40);live.textContent="Preview playing."}
function stop(done){clearInterval(timer);playing=false;btn.textContent="Play the preview";show(cues[cues.length-1].text);if(done)live.textContent="Preview finished."}
btn.addEventListener("click",function(){if(playing)stop(false);else play()});
show(SAMPLE[0].text);
})();
