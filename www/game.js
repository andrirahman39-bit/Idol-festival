(() => {
 const $=id=>document.getElementById(id), home=$("home"), game=$("game"), canvas=$("gameCanvas"), ctx=canvas.getContext("2d");
 let notes=[],running=false,startAt=0,score=0,combo=0,hits=0,misses=0,judged=0,audio=null,raf=0;
 const lanes=5, fallMs=1700, hitY=0.82, keys=["a","s","d","f","g"];
 function resize(){const r=canvas.getBoundingClientRect(),d=devicePixelRatio||1;canvas.width=Math.round(r.width*d);canvas.height=Math.round(r.height*d);ctx.setTransform(d,0,0,d,0,0)}
 addEventListener("resize",resize);
 function makeChart(){notes=[];for(let beat=2;beat<42;beat+=1){if(beat%4===0||Math.random()>.28)notes.push({lane:Math.floor(Math.random()*5),time:beat*560,done:false})}}
 function audioStart(){try{audio=new(window.AudioContext||window.webkitAudioContext)()}catch(e){audio=null}}
 function beep(freq=660){if(!audio)return;const o=audio.createOscillator(),g=audio.createGain();o.type="sine";o.frequency.value=freq;g.gain.setValueAtTime(.07,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.09);o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+.1)}
 function start(){cancelAnimationFrame(raf);home.classList.add("hidden");game.classList.remove("hidden");$("result").classList.add("hidden");score=combo=hits=misses=judged=0;updateHud();makeChart();resize();audioStart();startAt=performance.now();running=true;$("judgement").textContent="GO!";loop()}
 function updateHud(){$("score").textContent=String(score).padStart(6,"0");$("combo").textContent=combo;$("accuracy").textContent=(judged?((hits/judged)*100):100).toFixed(1)+"%"}
 function judge(lane){if(!running)return;const elapsed=performance.now()-startAt;let best=null,dist=Infinity;for(const n of notes){if(n.done||n.lane!==lane)continue;const d=Math.abs(n.time-elapsed);if(d<dist){dist=d;best=n}}if(best&&dist<190){best.done=true;judged++;if(dist<75){hits++;combo++;score+=1000;$("judgement").textContent="PERFECT";beep(880)}else{hits++;combo++;score+=650;$("judgement").textContent="GREAT";beep(620)}}else{combo=0;$("judgement").textContent="MISS";beep(180)}updateHud()}
 function loop(){if(!running)return;const now=performance.now(),t=now-startAt,w=canvas.clientWidth,h=canvas.clientHeight,hit=h*hitY;ctx.clearRect(0,0,w,h);
  const laneW=w/lanes;for(let i=0;i<lanes;i++){ctx.fillStyle=i%2?"rgba(255,255,255,.035)":"rgba(190,120,255,.055)";ctx.fillRect(i*laneW,0,laneW,h);ctx.strokeStyle="rgba(255,255,255,.15)";ctx.strokeRect(i*laneW,0,laneW,h);ctx.fillStyle="#f58acb";ctx.globalAlpha=.16;ctx.fillRect(i*laneW,hit-3,laneW-2,6);ctx.globalAlpha=1}
  for(const n of notes){if(n.done)continue;const y=hit-(n.time-t)/fallMs*(hit+30);if(t>n.time+210){n.done=true;judged++;misses++;combo=0;$("judgement").textContent="MISS";updateHud();continue}if(y>-30&&y<h+20){const x=n.lane*laneW+laneW*.13;ctx.shadowColor="#ff75c9";ctx.shadowBlur=18;ctx.fillStyle="#ff9bd4";ctx.beginPath();ctx.roundRect(x,y-12,laneW*.74,24,9);ctx.fill();ctx.shadowBlur=0;ctx.fillStyle="#fff";ctx.fillRect(x+8,y-3,laneW*.74-16,3)}}
  if(t>24000){finish();return}raf=requestAnimationFrame(loop)}
 function finish(){running=false;$("finalScore").textContent=String(score).padStart(6,"0");$("finalStats").textContent=`${hits} hits • ${misses} misses • ${judged?((hits/judged)*100).toFixed(1):"100.0"}% accuracy`;$("result").classList.remove("hidden")}
 function laneFromX(x){return Math.max(0,Math.min(4,Math.floor(x/(canvas.clientWidth/5))))}
 canvas.addEventListener("pointerdown",e=>{e.preventDefault();judge(laneFromX(e.offsetX))});
 addEventListener("keydown",e=>{const i=keys.indexOf(e.key.toLowerCase());if(i>=0)judge(i)});
 window.startDemo = start;

document.getElementById("playBtn").addEventListener("click", function(e) {
    e.preventDefault();
    start();
});$("exitBtn").onclick=()=>{running=false;cancelAnimationFrame(raf);game.classList.add("hidden");home.classList.remove("hidden")};$("againBtn").onclick=start;$("homeBtn").onclick=()=>{$("exitBtn").click()};
})();
