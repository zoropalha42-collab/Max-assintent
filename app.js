const $ = s => document.querySelector(s);
const messagesEl = $("#messages"), promptEl = $("#prompt"), typing = $("#typing");
let history = JSON.parse(localStorage.getItem("max_history") || "[]");
let memory = JSON.parse(localStorage.getItem("max_memory") || "{}");
let deferredInstall = null;
const save = () => localStorage.setItem("max_history", JSON.stringify(history.slice(-80)));
function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2800)}
function renderMessage(role, content){
  const div=document.createElement("div");div.className=`message ${role}`;
  const who=document.createElement("div");who.className="who";who.textContent=role==="user"?"VOCÊ":"MAX";
  const body=document.createElement("div");body.textContent=content;
  div.append(who,body);messagesEl.append(div);messagesEl.scrollTop=messagesEl.scrollHeight;
}
function renderHistory(){messagesEl.innerHTML="";history.forEach(m=>renderMessage(m.role,m.content));}
renderHistory();
if(!history.length) $("#hero").classList.remove("hidden"); else $("#hero").classList.add("hidden");

async function send(text){
  const content=(text||"").trim();if(!content)return;
  $("#hero").classList.add("hidden");promptEl.value="";promptEl.style.height="auto";
  history.push({role:"user",content});renderMessage("user",content);save();
  typing.classList.remove("hidden");$("#statusText").textContent="Pensando...";
  $("#sendBtn").disabled=true;
  try{
    const response=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({messages:history.slice(-20),memory:JSON.stringify(memory)})});
    const data=await response.json();
    if(!response.ok) throw new Error(data.error||"Não foi possível conversar com o MAX.");
    const reply=String(data.reply||"Não recebi uma resposta.");
    history.push({role:"assistant",content:reply});save();renderMessage("assistant",reply);
    speak(reply);
  }catch(err){
    const msg=err.message.includes("Failed to fetch")?"Não consegui acessar o servidor. Verifique sua conexão e se o MAX está publicado.":err.message;
    renderMessage("assistant",msg);toast(msg);
  }finally{typing.classList.add("hidden");$("#statusText").textContent="Pronto";$("#sendBtn").disabled=false;promptEl.focus();}
}
$("#sendBtn").addEventListener("click",()=>send(promptEl.value));
promptEl.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();send(promptEl.value)}});
promptEl.addEventListener("input",()=>{promptEl.style.height="auto";promptEl.style.height=Math.min(promptEl.scrollHeight,120)+"px"});
document.querySelectorAll(".suggestion").forEach(b=>b.addEventListener("click",()=>send(b.dataset.prompt)));
$("#clearBtn").addEventListener("click",()=>{if(confirm("Apagar o histórico desta conversa neste aparelho?")){history=[];save();renderHistory();$("#hero").classList.remove("hidden");toast("Conversa limpa.");}});
function speak(text){
  if(!("speechSynthesis" in window))return;
  speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text.slice(0,1800));u.lang="pt-BR";u.rate=1;u.pitch=.82;
  const voices=speechSynthesis.getVoices();const v=voices.find(x=>x.lang.toLowerCase().startsWith("pt-br")&&/male|mascul/i.test(x.name))||voices.find(x=>x.lang.toLowerCase().startsWith("pt-br"));
  if(v)u.voice=v;speechSynthesis.speak(u);
}
let recognition;
const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;
if(SpeechRecognition){recognition=new SpeechRecognition();recognition.lang="pt-BR";recognition.interimResults=false;recognition.maxAlternatives=1;recognition.onstart=()=>{$("#voiceStatus").textContent="Ouvindo...";$("#micBtn").classList.add("listening")};recognition.onend=()=>{$("#voiceStatus").textContent="Voz pronta";$("#micBtn").classList.remove("listening")};recognition.onerror=()=>toast("Não consegui reconhecer a voz. Verifique a permissão do microfone.");recognition.onresult=e=>{promptEl.value=e.results[0][0].transcript;send(promptEl.value)};}
$("#micBtn").addEventListener("click",()=>{if(!recognition){toast("Reconhecimento de voz não disponível neste navegador. Tente Chrome.");return;}try{recognition.start()}catch{recognition.stop()}});
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredInstall=e;$("#installBtn").classList.remove("hidden")});
$("#installBtn").addEventListener("click",async()=>{if(!deferredInstall){toast("No Chrome, abra o menu ⋮ e escolha 'Instalar app' ou 'Adicionar à tela inicial'.");return;}deferredInstall.prompt();await deferredInstall.userChoice;deferredInstall=null;$("#installBtn").classList.add("hidden")});
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("/sw.js").catch(()=>{}));
speechSynthesis?.getVoices();
