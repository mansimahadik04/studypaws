var mode='timer',tSecs=1500,totSecs=1500,running=false,tInt=null;
var isSW=false,swSecs=0,totalStudy=0,sessions=0,goalHrs=2;
var todos=[],filt='all';
var brkSecs=300,brkInt=null;
var weekDone=[true,true,false,true,true,false,false];
var DAY=new Date().getDay();
var DAYS=["Su","Mo","Tu","We","Th","Fr","Sa"];

function goTo(id){
  document.querySelectorAll(".page").forEach(p=>p.classList.remove("active"));
  document.getElementById(id).classList.add("active");
  if(id==="pg-progress") refreshProg();
  if(id==="pg-todo") renderTodos();
}

function switchMode(m,btn){
  mode=m;
  document.querySelectorAll(".tab").forEach(t=>t.classList.remove("active"));
  btn.classList.add("active");
  document.getElementById("timer-setup").classList.toggle("hidden",m==="stopwatch");
  document.getElementById("sw-setup").classList.toggle("hidden",m==="timer");
  if(m==="timer") updSetup();
}

function updSetup(){
  var h=+document.getElementById("sl-h").value;
  var m=+document.getElementById("sl-m").value;
  var s=+document.getElementById("sl-s").value;
  document.getElementById("v-h").textContent=h;
  document.getElementById("v-m").textContent=m;
  document.getElementById("v-s").textContent=s;
  document.getElementById("setup-disp").textContent=fmt(h*3600+m*60+s);
}

function startSession(){
  isSW=mode==="stopwatch";
  if(isSW){
    swSecs=0; tSecs=0; totSecs=0;
    document.getElementById("mode-lbl").textContent="STOPWATCH";
    document.getElementById("m-pill").textContent="Stopwatch Mode";
  } else {
    var h=+document.getElementById("sl-h").value;
    var m=+document.getElementById("sl-m").value;
    var s=+document.getElementById("sl-s").value;
    tSecs=h*3600+m*60+s;
    if(tSecs===0){alert("Please set a time greater than 0!");return;}
    totSecs=tSecs;
    document.getElementById("mode-lbl").textContent="FOCUS SESSION";
    document.getElementById("m-pill").textContent="Timer Mode";
  }
  updDisp(); goTo("pg-study"); startTick();
}

function startTick(){
  running=true;
  document.getElementById("pp-btn").textContent="⏸ Pause";
  tInt=setInterval(tick,1000);
}

function tick(){
  if(isSW){
    swSecs++; totalStudy++;
    document.getElementById("t-disp").textContent=fmt(swSecs);
  } else {
    tSecs--; totalStudy++; updDisp(); updRing();
    if(tSecs<=0){
      clearInterval(tInt); running=false; sessions++; weekDone[DAY]=true;
      document.getElementById("pp-btn").textContent="▶ Start";
      alert("🎉 Great work! Session complete, StudyPaw!");
    }
  }
}

function updDisp(){
  document.getElementById("t-disp").textContent=isSW?fmt(swSecs):fmt(tSecs);
  updRing();
}

function updRing(){
  if(isSW||totSecs===0){document.getElementById("rp").style.strokeDashoffset="0";return;}
  var c=439.82;
  document.getElementById("rp").style.strokeDashoffset=(c*(1-tSecs/totSecs)).toFixed(2);
}

function toggleTimer(){
  if(running){clearInterval(tInt);running=false;document.getElementById("pp-btn").textContent="▶ Resume";}
  else{startTick();}
}

function resetTimer(){
  clearInterval(tInt); running=false;
  if(isSW) swSecs=0; else tSecs=totSecs;
  updDisp();
  document.getElementById("pp-btn").textContent="▶ Start";
}

function goBreak(){
  clearInterval(tInt); running=false;
  brkSecs=300;
  document.getElementById("brk-disp").textContent=fmt(brkSecs);
  goTo("pg-break"); startBrk();
}

function startBrk(){
  clearInterval(brkInt);
  brkInt=setInterval(function(){
    brkSecs--;
    document.getElementById("brk-disp").textContent=fmt(brkSecs);
    if(brkSecs<=0){clearInterval(brkInt);alert("Break over! Time to study! 🐾");}
  },1000);
}

function setBrk(m,btn){
  brkSecs=m*60;
  document.getElementById("brk-disp").textContent=fmt(brkSecs);
  document.querySelectorAll(".dur-btn").forEach(b=>b.classList.remove("active"));
  btn.classList.add("active");
  clearInterval(brkInt); startBrk();
}

function endBreak(){clearInterval(brkInt); goTo("pg-study"); startTick();}

function addTodo(){
  var inp=document.getElementById("t-inp");
  var txt=inp.value.trim();
  if(!txt) return;
  todos.push({id:Date.now(),text:txt,done:false});
  inp.value=""; renderTodos();
}

function togTodo(id){
  var t=todos.find(x=>x.id===id);
  if(t) t.done=!t.done;
  renderTodos(); refreshProg();
}

function delTodo(id){
  todos=todos.filter(x=>x.id!==id);
  renderTodos(); refreshProg();
}

function setFilt(f,btn){
  filt=f;
  document.querySelectorAll(".f-btn").forEach(b=>b.classList.remove("active"));
  btn.classList.add("active");
  renderTodos();
}

function renderTodos(){
  var list=document.getElementById("todo-list");
  var arr=todos;
  if(filt==="active") arr=todos.filter(t=>!t.done);
  if(filt==="done") arr=todos.filter(t=>t.done);
  if(!arr.length){
    list.innerHTML='<div class="empty-state">No tasks yet! Add something above 🐾</div>';
    return;
  }
  list.innerHTML=arr.map(t=>
    `<div class="t-item${t.done?' done':''}">
      <button class="t-chk" onclick="togTodo(${t.id})">${t.done?'✓':''}</button>
      <span class="t-text">${t.text}</span>
      <button class="t-del" onclick="delTodo(${t.id})">✕</button>
    </div>`
  ).join("");
}

function setGoal(){
  var v=+document.getElementById("g-inp").value;
  if(v>0) goalHrs=v;
  refreshProg();
}

function refreshProg(){
  var h=Math.floor(totalStudy/3600), m=Math.floor((totalStudy%3600)/60);
  document.getElementById("p-hrs").textContent=h+"h "+m+"m";
  document.getElementById("p-sess").textContent=sessions;
  document.getElementById("p-tasks").textContent=todos.filter(t=>t.done).length;
  var streak=weekDone.filter(Boolean).length;
  document.getElementById("p-streak").textContent=streak+" days";
  var pct=Math.min(100,(totalStudy/(goalHrs*3600))*100);
  document.getElementById("g-fill").style.width=pct.toFixed(0)+"%";
  document.getElementById("g-lbl").textContent=(totalStudy/3600).toFixed(1)+"h / "+goalHrs+"h";
  var d=document.getElementById("s-days");
  d.innerHTML=DAYS.map(function(n,i){
    return `<div class="s-day${weekDone[i]?' done':''}${i===DAY?' today':''}"><span>${n}</span></div>`;
  }).join("");
}

function fmt(s){
  var h=Math.floor(s/3600),m=Math.floor((s%3600)/60),sec=s%60;
  if(h>0) return pad(h)+":"+pad(m)+":"+pad(sec);
  return pad(m)+":"+pad(sec);
}
function pad(n){return String(n).padStart(2,"0");}

updSetup(); refreshProg(); renderTodos();