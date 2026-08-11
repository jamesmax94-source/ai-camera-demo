const video = document.getElementById("video");
const canvas = document.getElementById("overlay");
const ctx = canvas.getContext("2d");
const wrap = document.querySelector(".camera-wrap");
const startBtn = document.getElementById("startBtn");
const stopBtn = document.getElementById("stopBtn");
const voiceBtn = document.getElementById("voiceBtn");
const captureBtn = document.getElementById("captureBtn");
const statusEl = document.getElementById("status");
const countEl = document.getElementById("count");
const cameraMode = document.getElementById("cameraMode");
const objectsEl = document.getElementById("objects");
let stream = null;
let timer = null;

const demoObjects = [
  {name:"Person", confidence:96, x:.12,y:.15,w:.25,h:.58},
  {name:"Car", confidence:94, x:.53,y:.34,w:.34,h:.36}
];

function resizeCanvas(){
  canvas.width = video.videoWidth || 1280;
  canvas.height = video.videoHeight || 720;
  draw();
}
function draw(){
  ctx.clearRect(0,0,canvas.width,canvas.height);
  if(!stream) return;
  const sx=canvas.width, sy=canvas.height;
  demoObjects.forEach(o=>{
    const x=o.x*sx,y=o.y*sy,w=o.w*sx,h=o.h*sy;
    ctx.strokeStyle="#67e8f9"; ctx.lineWidth=Math.max(3,sx/400);
    ctx.strokeRect(x,y,w,h);
    ctx.fillStyle="#67e8f9";
    const label=`${o.name} ${o.confidence}%`;
    ctx.font=`bold ${Math.max(14,sx/65)}px system-ui`;
    const tw=ctx.measureText(label).width;
    ctx.fillRect(x,y-30,tw+16,30);
    ctx.fillStyle="#06121a"; ctx.fillText(label,x+8,y-9);
  });
}
function renderObjects(){
  countEl.textContent=demoObjects.length;
  objectsEl.innerHTML=demoObjects.map(o=>`
    <div class="object">
      <div class="object-top"><span class="object-name">${o.name}</span><span class="confidence">${o.confidence}%</span></div>
      <div class="bar"><i style="width:${o.confidence}%"></i></div>
    </div>`).join("");
}
async function startCamera(){
  try{
    stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:"environment"},width:{ideal:1280},height:{ideal:720}},audio:false});
    video.srcObject=stream;
    await video.play();
    wrap.classList.add("active");
    statusEl.textContent="LIVE"; statusEl.classList.add("on");
    cameraMode.textContent="Live";
    [stopBtn,voiceBtn,captureBtn].forEach(b=>b.disabled=false);
    startBtn.disabled=true;
    video.addEventListener("loadedmetadata",resizeCanvas,{once:true});
    renderObjects(); draw();
    timer=setInterval(draw,120);
  }catch(e){
    alert("Kamera tidak dapat dibuka. Pastikan anda memberi permission kamera dan gunakan HTTPS atau localhost.");
  }
}
function stopCamera(){
  if(timer) clearInterval(timer);
  if(stream) stream.getTracks().forEach(t=>t.stop());
  stream=null; video.srcObject=null;
  wrap.classList.remove("active");
  statusEl.textContent="OFFLINE"; statusEl.classList.remove("on");
  cameraMode.textContent="Idle"; countEl.textContent="0";
  objectsEl.innerHTML='<div class="empty">Belum ada objek dikesan.</div>';
  [stopBtn,voiceBtn,captureBtn].forEach(b=>b.disabled=true);
  startBtn.disabled=false; ctx.clearRect(0,0,canvas.width,canvas.height);
}
function voice(){
  if(!("speechSynthesis" in window)) return alert("Voice tidak disokong oleh browser ini.");
  const text="Saya nampak seorang manusia dan sebuah kereta.";
  speechSynthesis.cancel();
  speechSynthesis.speak(new SpeechSynthesisUtterance(text));
}
function capture(){
  if(!stream) return;
  const out=document.createElement("canvas");
  out.width=video.videoWidth; out.height=video.videoHeight;
  const c=out.getContext("2d");
  c.drawImage(video,0,0,out.width,out.height);
  c.drawImage(canvas,0,0,out.width,out.height);
  const a=document.createElement("a");
  a.download="ai-camera-capture.png";
  a.href=out.toDataURL("image/png");
  a.click();
}
startBtn.onclick=startCamera;
stopBtn.onclick=stopCamera;
voiceBtn.onclick=voice;
captureBtn.onclick=capture;
window.addEventListener("resize",draw);
