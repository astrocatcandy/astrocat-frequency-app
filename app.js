const defaults=[
  {id:"f174",name:"174 Hz",hz:174,note:"Solfeggio · Basis-Ton",kind:"starter"},
  {id:"f285",name:"285 Hz",hz:285,note:"Solfeggio · Ergänzter Ton",kind:"starter"},
  {id:"f396",name:"396 Hz",hz:396,note:"Solfeggio · UT",kind:"starter"},
  {id:"f417",name:"417 Hz",hz:417,note:"Solfeggio · RE",kind:"starter"},
  {id:"f432",name:"432 Hz",hz:432,note:"Alternative Musikstimmung",kind:"starter"},
  {id:"f440",name:"440 Hz",hz:440,note:"Kammerton · Standardstimmung",kind:"starter"},
  {id:"f528",name:"528 Hz",hz:528,note:"Solfeggio · MI",kind:"starter"},
  {id:"f639",name:"639 Hz",hz:639,note:"Solfeggio · FA",kind:"starter"},
  {id:"f741",name:"741 Hz",hz:741,note:"Solfeggio · SOL",kind:"starter"},
  {id:"f852",name:"852 Hz",hz:852,note:"Solfeggio · LA",kind:"starter"},
  {id:"f963",name:"963 Hz",hz:963,note:"Solfeggio · Ergänzter Ton",kind:"starter"}
];
const storageKey="frequenzraum.presets.v1";
let presets=loadPresets(),filter="all",selectedId=null,audioContext=null,oscillator=null,gainNode=null,isPlaying=false,toastTimer;
const $=s=>document.querySelector(s);
const grid=$("#presetGrid"),modal=$("#modalBackdrop"),form=$("#presetForm");
function loadPresets(){try{const stored=JSON.parse(localStorage.getItem(storageKey));return Array.isArray(stored)?stored:defaults}catch{return defaults}}
function savePresets(){localStorage.setItem(storageKey,JSON.stringify(presets))}
function safeText(value){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function render(){
  const shown=presets.filter(p=>filter==="all"||(filter==="starter"?p.kind==="starter":p.kind==="custom"));
  $("#allCount").textContent=presets.length;$("#starterCount").textContent=presets.filter(p=>p.kind==="starter").length;$("#customCount").textContent=presets.filter(p=>p.kind==="custom").length;
  grid.innerHTML=shown.map(p=>`<article class="preset-card ${selectedId===p.id?"selected":""}" data-id="${safeText(p.id)}" tabindex="0" role="button" aria-label="${safeText(p.name)}, ${p.hz} Hertz">
    <div class="card-top"><span class="tag ${p.kind==="custom"?"custom":""}">${p.kind==="custom"?"MEIN PRESET":"FREQUENZ"}</span>${p.kind==="custom"?`<button class="delete-button" data-delete="${safeText(p.id)}" aria-label="${safeText(p.name)} löschen" title="Preset löschen">×</button>`:""}</div>
    <div class="card-name">${safeText(p.name)}</div><p class="card-note">${safeText(p.note||"Eigenes Preset")}</p>
    <div class="card-bottom"><div class="card-hz">${p.hz}<small>Hz</small></div><div class="mini-play">${selectedId===p.id&&isPlaying?"Ⅱ":"▶"}</div></div>
  </article>`).join("");
  $("#emptyState").hidden=shown.length>0;
  grid.querySelectorAll(".preset-card").forEach(card=>{card.addEventListener("click",e=>{if(e.target.closest("[data-delete]"))return;selectPreset(card.dataset.id)});card.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();selectPreset(card.dataset.id)}})});
  grid.querySelectorAll("[data-delete]").forEach(button=>button.addEventListener("click",e=>{e.stopPropagation();deletePreset(button.dataset.delete)}));
}
function selectPreset(id){const p=presets.find(x=>x.id===id);if(!p)return;if(selectedId===id&&isPlaying){stopTone();render();return}if(isPlaying)stopTone();selectedId=id;$("#nowTitle").textContent=p.name;$("#nowFreq").textContent=p.hz;$("#mainPlay").disabled=false;$("#playGlyph").textContent="▶";$("#playerPanel").classList.remove("is-playing");render();startTone(p.hz)}
async function startTone(hz){try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC){showToast("Dieser Browser unterstützt keine Tonwiedergabe.");return}audioContext??=new AC();if(audioContext.state==="suspended")await audioContext.resume();oscillator=audioContext.createOscillator();gainNode=audioContext.createGain();oscillator.type="sine";oscillator.frequency.value=hz;gainNode.gain.value=0.0001;oscillator.connect(gainNode);gainNode.connect(audioContext.destination);oscillator.start();gainNode.gain.setTargetAtTime(.12,audioContext.currentTime,.035);isPlaying=true;$("#playerPanel").classList.add("is-playing");$("#playGlyph").textContent="Ⅱ";$("#mainPlay").setAttribute("aria-label","Ton stoppen");render()}catch{showToast("Ton konnte nicht gestartet werden. Tippe bitte erneut auf Play.")}}
function stopTone(){if(oscillator&&audioContext){try{gainNode.gain.setTargetAtTime(.0001,audioContext.currentTime,.025);oscillator.stop(audioContext.currentTime+.12)}catch{}oscillator=null;gainNode=null}isPlaying=false;$("#playerPanel").classList.remove("is-playing");$("#playGlyph").textContent="▶";$("#mainPlay").setAttribute("aria-label","Ton starten")}
$("#mainPlay").addEventListener("click",()=>{const p=presets.find(x=>x.id===selectedId);if(!p)return;if(isPlaying){stopTone();render()}else startTone(p.hz)});
function deletePreset(id){const p=presets.find(x=>x.id===id);if(!p||p.kind!=="custom")return;if(selectedId===id){stopTone();selectedId=null;$("#nowTitle").textContent="Noch kein Ton ausgewählt";$("#nowFreq").textContent="—";$("#mainPlay").disabled=true}presets=presets.filter(x=>x.id!==id);savePresets();render();showToast("Preset gelöscht")}
function openModal(){modal.hidden=false;$("#presetName").focus();$("#formError").textContent=""}
function closeModal(){modal.hidden=true;form.reset();$("#formError").textContent=""}
$("#openModal").addEventListener("click",openModal);$("#closeModal").addEventListener("click",closeModal);$("#cancelModal").addEventListener("click",closeModal);modal.addEventListener("click",e=>{if(e.target===modal)closeModal()});document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!modal.hidden)closeModal()});
form.addEventListener("submit",e=>{e.preventDefault();const name=$("#presetName").value.trim(),hz=Number($("#presetHz").value);if(!name){$("#formError").textContent="Bitte gib einen Namen ein.";return}if(!Number.isFinite(hz)||hz<20||hz>20000){$("#formError").textContent="Bitte gib eine Frequenz zwischen 20 und 20.000 Hz ein.";return}const item={id:"custom-"+(crypto.randomUUID?.()||Date.now()),name,hz,note:"Eigenes Preset",kind:"custom"};presets.push(item);savePresets();closeModal();filter="all";document.querySelectorAll(".filter").forEach(b=>b.classList.toggle("active",b.dataset.filter==="all"));render();showToast("Preset gespeichert");});
document.querySelectorAll(".filter").forEach(button=>button.addEventListener("click",()=>{filter=button.dataset.filter;document.querySelectorAll(".filter").forEach(b=>b.classList.toggle("active",b===button));render()}));
function showToast(message){const el=$("#toast");el.textContent=message;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),2300)}
render();