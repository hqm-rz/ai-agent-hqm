(() => {
  const backdrop = document.getElementById("chatBackdrop");
  const messages = document.getElementById("messages");
  const input = document.getElementById("chatInput");
  const activityList = document.getElementById("activityList");
  let activityCount = 1;

  function openChat(){backdrop.classList.remove("hidden");setTimeout(()=>input.focus(),50);addActivity("Reporter selected","Conversation window opened");}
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
    const label=document.createElement("div");label.className="message-label";label.textContent=role==="user"?"HEAD TRADER":"REPORTER";
    const p=document.createElement("p");p.textContent=text;p.style.whiteSpace="pre-line";
    const time=document.createElement("time");time.textContent="Just now";
    el.append(label,p,time);messages.append(el);messages.scrollTop=messages.scrollHeight;
  }
  async function reply(question){
    const q=question.toLowerCase();
    if(!/news|berita|high|medium|low|impact/.test(q))return 'Buat masa ni saya cuma lapor news. Cuba tanya "news hari ni apa?"';
    const res=await fetch("/api/news"),data=await res.json();
    if(!res.ok)throw new Error(data.error);
    const zone="Asia/Kuala_Lumpur";
    const day=d=>d.toLocaleDateString("en-CA",{timeZone:zone});
    const today=data.filter(e=>day(new Date(e.date))===day(new Date())).sort((x,y)=>new Date(x.date)-new Date(y.date));
    const asked=["High","Medium","Low"].filter(k=>new RegExp("\\b"+k+"\\b","i").test(q));
    const groups=asked.length?asked:["High","Medium","Low","Holiday"];
    let out="News hari ni (waktu Malaysia):";
    for(const g of groups){
      const list=today.filter(e=>e.impact===g);
      if(g==="Holiday"&&!list.length)continue;
      out+="\n\n"+(g==="Holiday"?"CUTI BANK":g.toUpperCase()+" IMPACT")+" ("+list.length+")";
      if(!list.length)out+="\nTiada.";
      for(const e of list){
        out+="\n"+new Date(e.date).toLocaleTimeString("en-GB",{timeZone:zone,hour:"2-digit",minute:"2-digit"})+"  "+e.country+"  "+e.title;
      }
    }
    return out;
  }
  async function send(text){
    const clean=text.trim();if(!clean)return;
    addMessage(clean,"user");input.value="";addActivity("Permintaan diterima",clean.slice(0,42));
    try{addMessage(await reply(clean),"assistant");addActivity("Reporter balas","Siap");}
    catch(err){addMessage("Tak dapat ambil news ("+err.message+"). Cuba lagi sekejap.","assistant");}
  }
  document.getElementById("chatForm").addEventListener("submit",e=>{e.preventDefault();send(input.value);});
  document.querySelectorAll(".quick-prompts button").forEach(b=>b.addEventListener("click",()=>send(b.dataset.prompt)));
  document.getElementById("clock").textContent=new Intl.DateTimeFormat("en-MY",{timeZone:"Asia/Kuala_Lumpur",hour:"2-digit",minute:"2-digit",hour12:false}).format(new Date())+" MYT";
  setInterval(()=>{document.getElementById("clock").textContent=new Intl.DateTimeFormat("en-MY",{timeZone:"Asia/Kuala_Lumpur",hour:"2-digit",minute:"2-digit",hour12:false}).format(new Date())+" MYT";},30000);
})();
