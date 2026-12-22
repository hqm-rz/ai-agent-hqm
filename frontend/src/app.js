(() => {
  const backdrop = document.getElementById("chatBackdrop");
  const messages = document.getElementById("messages");
  const input = document.getElementById("chatInput");
  const activityList = document.getElementById("activityList");
  let activityCount = 1;

  function openChat(){backdrop.classList.remove("hidden");setTimeout(()=>input.focus(),50);addActivity("Tuan Penasihat selected","Conversation window opened");}
  function closeChat(){backdrop.classList.add("hidden");}
  document.getElementById("openChat").addEventListener("click",openChat);
  document.getElementById("advisorSelect").addEventListener("click",openChat);
  document.getElementById("closeChat").addEventListener("click",closeChat);
  window.addEventListener("advisor-selected",openChat);
  backdrop.addEventListener("click",e=>{if(e.target===backdrop)closeChat();});
  document.addEventListener("keydown",e=>{if(e.key==="Escape")closeChat();});

  function addActivity(title,detail){
    const now=new Date().toLocaleTimeString("ms-MY",{hour:"2-digit",minute:"2-digit"});
    const item=document.createElement("div");item.className="activity-item";
    item.innerHTML=`<span class="activity-icon">✦</span><div><strong></strong><small></small></div><time></time>`;
    item.querySelector("strong").textContent=title;item.querySelector("small").textContent=detail;item.querySelector("time").textContent=now;
    activityList.prepend(item);activityCount++;document.getElementById("activityCount").textContent=String(activityCount).padStart(2,"0");
    while(activityList.children.length>4)activityList.removeChild(activityList.lastChild);
  }
  function addMessage(text,role){
    const el=document.createElement("div");el.className=`message ${role}`;
    const label=document.createElement("div");label.className="message-label";label.textContent=role==="user"?"HEAD TRADER":"TUAN PENASIHAT";
    const p=document.createElement("p");p.textContent=text;
    const time=document.createElement("time");time.textContent="Just now";
    el.append(label,p,time);messages.append(el);messages.scrollTop=messages.scrollHeight;
  }
  function demoReply(question){
    const q=question.toLowerCase();
    if(q.includes("nasdaq"))return "Baik. Untuk menilai Nasdaq, saya akan semak keadaan Treasury yields, DXY, jangkaan kadar Fed, earnings sektor teknologi dan sentimen risk appetite. Dalam prototype ini saya belum mempunyai akses kepada data live, jadi saya tidak akan mereka-reka bias semasa. Sambungan AI dan sumber data akan dibina pada fasa seterusnya.";
    if(q.includes("gold"))return "Untuk Gold, faktor utama yang perlu dinilai ialah real yields, USD, jangkaan kadar faedah, pembelian bank pusat dan risiko geopolitik. Saya belum disambungkan kepada live market data, jadi ini ialah rangka research dan bukannya bias semasa.";
    if(q.includes("outlook")||q.includes("market"))return "Saya akan mulakan dengan macroeconomic conditions, kemudian fundamental developments dan market sentiment. Selepas data semasa disahkan, saya akan klasifikasikan US100, US500, US30, DE40 dan XAUUSD sebagai Bullish, Bearish atau Neutral berserta confidence. Buat masa ini, sambungan live research belum diaktifkan.";
    return "Arahan diterima. Dalam versi penuh, saya akan menyelidik soalan ini menggunakan sumber ekonomi dan berita yang boleh disahkan, kemudian membezakan fakta, interpretasi dan risiko. Buat masa ini chat ini masih simulasi frontend dan belum memanggil model AI.";
  }
  function send(text){
    const clean=text.trim();if(!clean)return;
    addMessage(clean,"user");input.value="";addActivity("Research request received",clean.slice(0,42));
    setTimeout(()=>{addMessage(demoReply(clean),"assistant");addActivity("Demo response generated","Local simulation · No live data");},450);
  }
  document.getElementById("chatForm").addEventListener("submit",e=>{e.preventDefault();send(input.value);});
  document.querySelectorAll(".quick-prompts button").forEach(b=>b.addEventListener("click",()=>send(b.dataset.prompt)));
  document.getElementById("clock").textContent=new Intl.DateTimeFormat("en-MY",{timeZone:"Asia/Kuala_Lumpur",hour:"2-digit",minute:"2-digit",hour12:false}).format(new Date())+" MYT";
  setInterval(()=>{document.getElementById("clock").textContent=new Intl.DateTimeFormat("en-MY",{timeZone:"Asia/Kuala_Lumpur",hour:"2-digit",minute:"2-digit",hour12:false}).format(new Date())+" MYT";},30000);
})();