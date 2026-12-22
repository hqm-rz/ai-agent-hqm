(() => {
  const canvas = document.getElementById("office");
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;

  const W = canvas.width, H = canvas.height;
  const keys = {};
  const advisor = { x: 480, y: 285, tx: 480, ty: 285, selected: false, step: 0, moving: false };
  let last = 0, elapsed = 0, walkTarget = null;

  const rand = (n) => Math.abs(Math.sin(n * 127.1) * 43758.5453) % 1;
  function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));}
  function line(x,y,w,h,c){rect(x,y,w,h,c);}
  function text(t,x,y,size=10,color="#d9e2ef",align="left"){ctx.font=`${size}px monospace`;ctx.fillStyle=color;ctx.textAlign=align;ctx.fillText(t,x,y);}
  function rounded(x,y,w,h,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();}
  function shadow(x,y,w,h){rounded(x+3,y+5,w,h,5,"#070b12aa");}
  function plant(x,y,s=1){
    rect(x+8*s,y+22*s,12*s,8*s,"#9b6540");rect(x+6*s,y+19*s,16*s,5*s,"#d5b17c");
    rect(x+10*s,y+6*s,8*s,16*s,"#397d53");rect(x+3*s,y+10*s,9*s,8*s,"#4d9b62");rect(x+15*s,y+9*s,10*s,8*s,"#3f8958");
    rect(x+7*s,y+3*s,8*s,8*s,"#5cac70");rect(x+15*s,y+2*s,7*s,8*s,"#347c50");
  }
  function desk(x,y,w=150){
    shadow(x,y,w,68);rect(x,y,w,63,"#75452e");rect(x+3,y+3,w-6,54,"#a9683e");rect(x+4,y+4,w-8,4,"#d18b51");
    rect(x+9,y+59,9,16,"#583322");rect(x+w-18,y+59,9,16,"#583322");
    rect(x+w/2-25,y+13,50,29,"#111927");rect(x+w/2-22,y+16,44,22,"#263f5c");rect(x+w/2-20,y+18,40,18,"#142b42");
    rect(x+w/2-18,y+20,6,7,"#36b8b0");rect(x+w/2-9,y+24,6,4,"#e9a85f");rect(x+w/2,y+21,6,9,"#48c5a0");rect(x+w/2+9,y+19,6,12,"#e56f68");
    rect(x+w/2-13,y+44,26,3,"#202b3a");rect(x+w/2-4,y+47,8,5,"#303d50");
  }
  function chair(x,y){
    shadow(x,y,31,28);rounded(x+3,y+2,25,24,5,"#101827");rounded(x+6,y+4,19,17,4,"#29364a");rect(x+10,y+21,12,4,"#0c1420");
  }
  function bookshelf(x,y){
    rect(x,y,74,86,"#513322");rect(x+4,y+4,66,78,"#7b4b31");
    for(let row=0;row<3;row++){rect(x+7,y+8+row*23,60,2,"#d09a60");for(let i=0;i<6;i++){let colors=["#355d78","#b06a43","#557d62","#d1a35f","#754d76"];rect(x+9+i*9,y+11+row*23,6,17,colors[(i+row)%5]);}}
  }
  function lamp(x,y){rect(x+7,y+10,4,13,"#70523b");rect(x+2,y+21,14,3,"#c18c51");rect(x+3,y+2,12,9,"#f6d38c");rect(x+5,y,8,3,"#fff0bf");}
  function rug(x,y,w,h){rect(x,y,w,h,"#27334a");rect(x+4,y+4,w-8,h-8,"#1c2940");rect(x+8,y+8,w-16,h-16,"#29334a");rect(x+12,y+12,w-24,2,"#b1844e");rect(x+12,y+h-14,w-24,2,"#b1844e");}
  function drawRoom(){
    rect(0,0,W,H,"#101827");
    // timber floor planks
    for(let y=18;y<H-18;y+=24){rect(18,y,W-36,23,(Math.floor(y/24)%2)?"#8a5838":"#95603d");rect(18,y,W-36,2,"#b77b4c");for(let x=30+(Math.floor(y/24)%2)*45;x<W-20;x+=90)rect(x,y+3,2,18,"#75472f");}
    // perimeter walls
    rect(0,0,W,18,"#18243a");rect(0,0,18,H,"#18243a");rect(W-18,0,18,H,"#18243a");rect(0,H-18,W,18,"#18243a");
    rect(18,18,W-36,5,"#44516a");rect(18,18,5,H-36,"#44516a");rect(W-23,18,5,H-36,"#44516a");
    // windows
    for(const x of [235,355,595,715]){rect(x,25,104,88,"#26364e");rect(x+5,30,94,78,"#15345a");for(let i=0;i<6;i++)rect(x+10+i*15,42+(i%3)*9,5,3,"#e6b86c");rect(x+49,30,3,78,"#53647d");rect(x,111,104,5,"#c18b51");}
    // top sign / chart
    rect(389,25,182,91,"#6e482d");rect(394,30,172,81,"#d5a15e");rect(400,36,160,69,"#111d30");
    for(let i=0;i<9;i++){let xx=412+i*15;let up=rand(i+4)>.5;rect(xx,72+(up?8:-4),5,18,up?"#45b99b":"#e16f68");rect(xx+2,65+(up?8:-4),1,29,"#d3dbe6");}
    text("MARKET INTELLIGENCE",480,99,8,"#b6c7dc","center");
    // top furniture
    bookshelf(45,36);lamp(174,55);plant(830,42,1.15);plant(64,150,.9);
    rect(762,44,130,67,"#70452f");rect(767,48,120,57,"#9a613a");rect(781,57,25,34,"#d8c69e");rect(818,57,24,34,"#d8c69e");rect(854,57,23,34,"#c9ad7a");
    // advisor main desk
    rug(329,190,302,120);desk(370,202,220);chair(465,164);lamp(560,205);plant(335,169,.8);plant(610,170,.8);
    // empty analyst + hunter stations
    rug(92,300,220,124);desk(115,308,174);chair(184,383);text("MARKET ANALYST",202,431,8,"#b4c1d2","center");
    rug(648,300,220,124);desk(671,308,174);chair(740,383);text("SETUP HUNTER",758,431,8,"#b4c1d2","center");
    // lounge
    rug(82,454,250,126);rounded(110,470,130,40,8,"#242d41");rounded(116,474,118,30,6,"#394258");rect(110,508,130,7,"#151e2e");
    rect(145,526,74,29,"#71452f");rect(149,529,66,23,"#a66a40");plant(91,510,.85);lamp(62,463);
    // briefing table
    rug(650,455,220,125);rect(686,480,145,51,"#71452f");rect(691,484,135,42,"#a76a41");chair(701,535);chair(781,535);plant(846,510,.8);
    // bottom centre trading display
    rug(350,448,260,130);desk(363,468,234);rect(388,478,68,35,"#0c1828");rect(392,482,60,27,"#17415c");rect(468,478,68,35,"#0c1828");rect(472,482,60,27,"#17415c");rect(548,478,38,35,"#0c1828");rect(552,482,30,27,"#17415c");
    for(let i=0;i<7;i++){rect(397+i*7,492-(i%3)*3,3,10,"#39b9a2");rect(474+i*7,491-(i%4)*2,3,11,"#e27668");}
    text("EXECUTIVE / TRADING",480,568,8,"#b9c7d8","center");
    // centre walkway rug
    rug(385,335,190,78);text("TRADING INTELLIGENCE HQ",480,377,9,"#d6b47d","center");
    // wall sconces and plants
    lamp(25,180);lamp(915,180);plant(25,535,.8);plant(900,535,.8);
  }
  function drawCharacter(x,y,frame,selected=false){
    const bob=Math.sin(frame*5)*1.4, blink=(Math.floor(frame*1.2)%7===0);
    // shadow
    ctx.fillStyle="#080d16aa";ctx.beginPath();ctx.ellipse(x,y+13,13,5,0,0,Math.PI*2);ctx.fill();
    // feet
    rect(x-7,y+7,5,7,"#20283a");rect(x+3,y+7,5,7,"#20283a");
    // body / jacket
    rect(x-9,y-8+bob,18,17,"#263b55");rect(x-7,y-6+bob,14,12,"#e0b46d");rect(x-3,y-6+bob,6,13,"#31445d");rect(x-8,y+3+bob,16,5,"#172438");
    // head and hair
    rect(x-7,y-20+bob,14,13,"#dca875");rect(x-8,y-22+bob,16,6,"#302b32");rect(x-7,y-18+bob,3,4,"#302b32");rect(x+4,y-18+bob,3,4,"#302b32");
    if(!blink){rect(x-4,y-15+bob,2,2,"#172033");rect(x+3,y-15+bob,2,2,"#172033");}
    rect(x-2,y-10+bob,5,1,"#8c4d42");
    if(selected){ctx.strokeStyle="#f0c47b";ctx.lineWidth=2;ctx.strokeRect(x-14,y-26+bob,28,44);ctx.fillStyle="#f0c47b";ctx.beginPath();ctx.moveTo(x,y-34+bob);ctx.lineTo(x-4,y-29+bob);ctx.lineTo(x+4,y-29+bob);ctx.fill();}
    // name plate
    rounded(x-37,y+20,74,14,4,"#0a1321dd");text("TUAN PENASIHAT",x,y+30,7,"#f1d29b","center");
  }
  function update(dt){
    let speed=125*dt;
    if(keys["w"]||keys["arrowup"]) advisor.y-=speed;
    if(keys["s"]||keys["arrowdown"]) advisor.y+=speed;
    if(keys["a"]||keys["arrowleft"]) advisor.x-=speed;
    if(keys["d"]||keys["arrowright"]) advisor.x+=speed;
    if(keys["w"]||keys["a"]||keys["s"]||keys["d"]||keys["arrowup"]||keys["arrowdown"]||keys["arrowleft"]||keys["arrowright"]){walkTarget=null;}
    if(walkTarget){
      const dx=walkTarget.x-advisor.x,dy=walkTarget.y-advisor.y,dist=Math.hypot(dx,dy);
      if(dist>2){advisor.x+=dx/dist*Math.min(100*dt,dist);advisor.y+=dy/dist*Math.min(100*dt,dist);}
      else walkTarget=null;
    }
    advisor.x=Math.max(42,Math.min(W-42,advisor.x));advisor.y=Math.max(155,Math.min(H-65,advisor.y));
    advisor.moving=!!walkTarget||keys["w"]||keys["a"]||keys["s"]||keys["d"]||keys["arrowup"]||keys["arrowdown"]||keys["arrowleft"]||keys["arrowright"];
    advisor.step+=dt*(advisor.moving?11:3);
  }
  function render(t){
    const dt=Math.min((t-last)/1000||0,0.04);last=t;elapsed+=dt;update(dt);
    drawRoom();
    drawCharacter(advisor.x,advisor.y,advisor.step,true);
    requestAnimationFrame(render);
  }
  canvas.addEventListener("click",(e)=>{
    const r=canvas.getBoundingClientRect(),sx=W/r.width,sy=H/r.height;
    const x=(e.clientX-r.left)*sx,y=(e.clientY-r.top)*sy;
    if(Math.hypot(x-advisor.x,y-(advisor.y-5))<42){window.dispatchEvent(new CustomEvent("advisor-selected"));}
    else if(x>25&&x<W-25&&y>145&&y<H-35){walkTarget={x,y};}
  });
  window.addEventListener("keydown",e=>{const k=e.key.toLowerCase();if(["w","a","s","d","arrowup","arrowdown","arrowleft","arrowright"].includes(k)){keys[k]=true;if(!["INPUT"].includes(document.activeElement.tagName))e.preventDefault();}});
  window.addEventListener("keyup",e=>{keys[e.key.toLowerCase()]=false;});
  window.addEventListener("blur",()=>Object.keys(keys).forEach(k=>keys[k]=false));
  requestAnimationFrame(render);
})();