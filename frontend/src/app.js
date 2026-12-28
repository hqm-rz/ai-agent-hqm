(() => {
  const backdrop = document.getElementById("chatBackdrop");
  const messages = document.getElementById("messages");
  const input = document.getElementById("chatInput");
  const activityList = document.getElementById("activityList");
  let activityCount = 1;

  function openChat(){chat_focus();addActivity("Marzuki selected","Conversation window opened");}
  function closeChat(){}
  function chat_focus(){input.scrollIntoView({behavior:"smooth",block:"nearest"});input.focus({preventScroll:true});}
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
  function addMessage(text,role,agent){
    const el=document.createElement("div");el.className=`message ${role}`;
    const label=document.createElement("div");label.className="message-label";label.textContent=role==="user"?"HEAD TRADER":(agent?agent.name.toUpperCase():"SISTEM");
    if(agent)label.style.color=agent.color;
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
  // Senarai team. Agent baru: tambah satu baris di sini.
  const AGENTS=[
    {name:"Marzuki",tags:["marzuki"],color:"#f2c46d",reply},
    {name:"Analyst",tags:["analyst"],color:"#6fd8ff",reply:async()=>"Saya belum aktif lagi, boss. Nanti saya jaga analisis technical."},
    {name:"Lydia",tags:["lydia","setup","setuphunter","hunter"],color:"#7ee2a8",reply:async()=>"Saya belum aktif lagi, boss. Nanti saya cari setup."}
  ];
  async function send(text){
    const clean=text.trim();if(!clean)return;
    addMessage(clean,"user");input.value="";addActivity("Mesej ke team",clean.slice(0,42));
    const tags=(clean.toLowerCase().match(/@[a-z]+/g)||[]).map(t=>t.slice(1));
    const targets=tags.length?AGENTS.filter(g=>g.tags.some(t=>tags.includes(t))):AGENTS;
    if(!targets.length){addMessage("Takde agent dengan nama tu. Cuba @Marzuki, @Analyst atau @Lydia.","assistant");return;}
    const question=clean.replace(/@setup\s*hunter/ig,"").replace(/@[a-z]+/ig,"").trim();
    for(const g of targets){
      try{addMessage(await g.reply(question),"assistant",g);}
      catch(err){addMessage("Tak dapat ambil data ("+err.message+"). Cuba lagi sekejap.","assistant",g);}
    }
    addActivity("Team balas",targets.map(g=>g.name).join(", "));
  }

  // Tukar kotak chat jadi group chat
  document.getElementById("chatTitle").textContent="Meja Mamak HQM";
  document.querySelector(".chat-avatar").textContent="HQ";
  const eyebrow=document.querySelector(".chat-person .eyebrow");if(eyebrow)eyebrow.textContent="GROUP CHAT · 3 AGENT";
  input.placeholder="Mesej team, atau @nama";
  AGENTS.forEach(g=>{
    const btn=document.createElement("button");btn.type="button";btn.textContent="@"+g.name.split(" ")[0];
    btn.style.color=g.color;
    btn.addEventListener("click",()=>{input.value=btn.textContent+" "+input.value.replace(/^(@\S+\s*)+/,"");input.focus();});
    document.querySelector(".quick-prompts").append(btn);
  });
  document.getElementById("chatForm").addEventListener("submit",e=>{e.preventDefault();send(input.value);});
  document.querySelectorAll(".quick-prompts button[data-prompt]").forEach(b=>b.addEventListener("click",()=>send(b.dataset.prompt)));
  document.getElementById("clock").textContent=new Intl.DateTimeFormat("en-MY",{timeZone:"Asia/Kuala_Lumpur",hour:"2-digit",minute:"2-digit",hour12:false}).format(new Date())+" MYT";
  setInterval(()=>{document.getElementById("clock").textContent=new Intl.DateTimeFormat("en-MY",{timeZone:"Asia/Kuala_Lumpur",hour:"2-digit",minute:"2-digit",hour12:false}).format(new Date())+" MYT";},30000);

  // Group chat terus terbuka di panel kanan, ganti kad Selected Personnel
  const card=document.querySelector(".profile-card"),chat=document.querySelector(".chat-modal");
  if(card&&chat){
    card.replaceWith(chat);
    chat.removeAttribute("aria-modal");chat.setAttribute("role","region");
    document.getElementById("closeChat").remove();
    const css=document.createElement("style");
    css.textContent=".side-panel .chat-modal{width:100%;height:min(640px,80vh);min-height:460px;flex-shrink:0;box-shadow:none}.side-panel .messages{min-height:0;padding:14px}";
    document.head.append(css);
    messages.scrollTop=messages.scrollHeight;
  }
  messages.replaceChildren(); // chat kosong sampai kau hantar mesej
})();
