
const STORE_KEY = "assetAcademyAMMA10BoxResponses";
const META_KEY = "assetAcademyAMMA10BoxMeta";
const SCALE = [
  {score:0,label:"No evidence", hint:"Need not recognised or no usable evidence."},
  {score:1,label:"Aware", hint:"Intent exists but practice is informal or inconsistent."},
  {score:2,label:"Developing", hint:"Approach is planned and partly applied."},
  {score:3,label:"Competent", hint:"Defined, applied, measured and repeatable."},
  {score:4,label:"Optimising", hint:"Integrated, reviewed and improving."},
  {score:5,label:"Leading", hint:"Demonstrably value-led and externally benchmarked."}
];
let selectedBox = "ALL";
let radarChart, barChart;
function qs(id){return document.getElementById(id)}
function loadResponses(){
  const raw = localStorage.getItem(STORE_KEY);
  const res = raw ? JSON.parse(raw) : {};
  AMMA_MODEL.elements.forEach(e=>{
    if(!res[e.id]) res[e.id] = {score:"", evidence:"", action:"", status:"Open", owner:""};
  });
  return res;
}
function saveResponses(res){localStorage.setItem(STORE_KEY, JSON.stringify(res));}
function avg(nums){nums=nums.filter(n=>Number.isFinite(n)); return nums.length? nums.reduce((a,b)=>a+b,0)/nums.length : null;}
function getMeta(){return JSON.parse(localStorage.getItem(META_KEY)||'{"organisation":"","assessor":"","date":""}');}
function setMeta(m){localStorage.setItem(META_KEY, JSON.stringify(m));}
function scoreClass(s){ if(s===""||s==null) return "Not scored"; if(s<2) return "Weak"; if(s<3) return "Developing"; if(s<4) return "Competent"; return "Strong"; }
function boxStats(res){
  return AMMA_MODEL.boxes.map(b=>{
    const els=AMMA_MODEL.elements.filter(e=>e.boxNo===b.boxNo);
    const scores=els.map(e=>Number(res[e.id].score)).filter(n=>!Number.isNaN(n));
    return {boxNo:b.boxNo, box:b.box, count:els.length, scored:scores.length, average:avg(scores), min:scores.length?Math.min(...scores):null, max:scores.length?Math.max(...scores):null};
  });
}
function elementStats(res){
  return AMMA_MODEL.elements.map(e=>{
    const s = res[e.id]?.score === "" ? null : Number(res[e.id]?.score);
    return {...e, score:s, status:res[e.id]?.status||"Open", evidence:res[e.id]?.evidence||"", action:res[e.id]?.action||"", owner:res[e.id]?.owner||""};
  });
}
function render(){
  const res=loadResponses();
  renderBoxes(res); renderKpis(res); renderElements(res); renderCharts(res); renderSummary(res);
}
function renderBoxes(res){
  const stats=boxStats(res), wrap=qs("boxList");
  wrap.innerHTML="";
  const all=document.createElement("button");
  all.className="box-btn "+(selectedBox==="ALL"?"active":"");
  all.innerHTML="<strong>All 10 Capability Boxes</strong><span>Core maturity evidence model</span>";
  all.onclick=()=>{selectedBox="ALL";render();};
  wrap.appendChild(all);
  stats.forEach(s=>{
    const b=document.createElement("button");
    b.className="box-btn "+(String(s.boxNo)===String(selectedBox)?"active":"");
    b.innerHTML=`<strong>${s.boxNo}. ${s.box}</strong><span>${s.scored}/${s.count} scored · ${s.average==null?"Not scored":s.average.toFixed(2)}</span><div class="progress"><i style="width:${s.average==null?0:(s.average/5*100)}%"></i></div>`;
    b.onclick=()=>{selectedBox=String(s.boxNo); qs("boxFilter").value=selectedBox; render();};
    wrap.appendChild(b);
  });
}
function renderKpis(res){
  const stats=elementStats(res), scored=stats.filter(e=>e.score!==null);
  qs("kpiElements").textContent=stats.length;
  qs("kpiScored").textContent=scored.length;
  qs("kpiAverage").textContent=scored.length?avg(scored.map(e=>e.score)).toFixed(2):"0.00";
  qs("kpiGap").textContent=scored.length?(5-avg(scored.map(e=>e.score))).toFixed(2):"5.00";
  qs("overallBar").style.width=(scored.length?avg(scored.map(e=>e.score))/5*100:0)+"%";
}
function passesFilters(e){
  const box=qs("boxFilter").value;
  const status=qs("statusFilter").value;
  const search=qs("searchBox").value.toLowerCase().trim();
  if(selectedBox!=="ALL" && String(e.boxNo)!==String(selectedBox)) return false;
  if(box!=="ALL" && String(e.boxNo)!==String(box)) return false;
  if(status!=="ALL" && e.status!==status) return false;
  if(search && !(e.element+" "+e.box+" "+e.subjectNo+" "+e.id).toLowerCase().includes(search)) return false;
  return true;
}
function renderElements(res){
  const wrap=qs("elements"); wrap.innerHTML="";
  elementStats(res).filter(passesFilters).forEach(e=>{
    const div=document.createElement("section");
    div.className="element-card";
    div.innerHTML=`
      <div class="element-head">
        <div>
          <div class="element-title">${e.id} · ${e.element}</div>
          <div class="small">${e.boxNo}. ${e.box} · Anatomy reference ${e.subjectNo} · Workbook evidence row ${e.workbookRow}</div>
        </div>
        <span class="tag">${e.score===null?"Not scored":e.score+"/5 · "+scoreClass(e.score)}</span>
      </div>
      <div class="element-body">
        <p class="focus">${e.focus}</p>
        <strong>${e.assessmentQuestion}</strong>
        <div class="scale">${SCALE.map(s=>`<label title="${s.hint}"><input type="radio" name="score_${e.id}" value="${s.score}" ${e.score===s.score?"checked":""}>${s.score}<br>${s.label}</label>`).join("")}</div>
        <div class="evidence">
          <div>
            <div class="small"><strong>Evidence prompts</strong></div>
            <div class="checks">${e.evidencePrompts.map(p=>`<label><input type="checkbox"> ${p}</label>`).join("")}</div>
          </div>
          <div>
            <textarea data-field="evidence" data-id="${e.id}" placeholder="Evidence notes, artefact references, interview notes or document links...">${escapeHtml(e.evidence)}</textarea>
            <textarea data-field="action" data-id="${e.id}" placeholder="Improvement action, gap closure or next assurance step...">${escapeHtml(e.action)}</textarea>
          </div>
        </div>
        <div class="filters">
          <select data-field="status" data-id="${e.id}">
            ${["Open","In review","Accepted","Improvement required"].map(x=>`<option ${e.status===x?"selected":""}>${x}</option>`).join("")}
          </select>
          <input data-field="owner" data-id="${e.id}" placeholder="Owner / role" value="${escapeAttr(e.owner)}">
          <button class="btn warn" onclick="clearElement('${e.id}')">Clear element</button>
        </div>
      </div>`;
    wrap.appendChild(div);
  });
  wrap.querySelectorAll("input[type=radio]").forEach(inp=>inp.onchange=e=>{
    const id=e.target.name.replace("score_",""); const res=loadResponses(); res[id].score=e.target.value; saveResponses(res); render();
  });
  wrap.querySelectorAll("textarea,input[data-field],select[data-field]").forEach(el=>el.oninput=el.onchange=e=>{
    const res=loadResponses(); const id=e.target.dataset.id; const f=e.target.dataset.field; res[id][f]=e.target.value; saveResponses(res); renderKpis(res); renderCharts(res); renderSummary(res);
  });
}
function escapeHtml(s){return String(s||"").replace(/[&<>]/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;"}[m]));}
function escapeAttr(s){return escapeHtml(s).replace(/"/g,"&quot;");}
function renderCharts(res){
  const stats=boxStats(res);
  const labels=stats.map(s=>s.boxNo+". "+s.box);
  const averages=stats.map(s=>s.average==null?0:+s.average.toFixed(2));
  const mins=stats.map(s=>s.min==null?0:s.min), maxs=stats.map(s=>s.max==null?0:s.max);
  const chartOpts={responsive:true,maintainAspectRatio:false,plugins:{legend:{position:"bottom"}},scales:{r:{suggestedMin:0,suggestedMax:5,ticks:{stepSize:1}}}};
  if(radarChart) radarChart.destroy();
  radarChart=new Chart(qs("radarChart"),{type:"radar",data:{labels,datasets:[{label:"Average maturity by 10-box capability",data:averages,fill:true,backgroundColor:"rgba(15,118,110,.18)",borderColor:"#0f766e",pointBackgroundColor:"#0f766e"}]},options:chartOpts});
  if(barChart) barChart.destroy();
  barChart=new Chart(qs("barChart"),{type:"bar",data:{labels,datasets:[{label:"Average",data:averages,backgroundColor:"rgba(15,118,110,.65)"},{label:"Lowest element",data:mins,backgroundColor:"rgba(220,38,38,.35)"},{label:"Highest element",data:maxs,backgroundColor:"rgba(22,163,74,.35)"}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{position:"bottom"}},scales:{y:{min:0,max:5,ticks:{stepSize:1}}}}});
}
function renderSummary(res){
  const tbody=qs("summaryRows"); tbody.innerHTML="";
  boxStats(res).forEach(s=>{
    const tr=document.createElement("tr");
    const gap=s.average==null?"":(5-s.average).toFixed(2);
    tr.innerHTML=`<td>${s.boxNo}</td><td>${s.box}</td><td>${s.count}</td><td>${s.scored}</td><td>${s.average==null?"Not scored":s.average.toFixed(2)}</td><td>${gap}</td><td>${s.average==null?"Start assessment": scoreClass(s.average)}</td>`;
    tbody.appendChild(tr);
  });
}
function clearElement(id){const res=loadResponses(); res[id]={score:"",evidence:"",action:"",status:"Open",owner:""}; saveResponses(res); render();}
function clearAll(){ if(confirm("Clear all local assessment scores and notes?")){localStorage.removeItem(STORE_KEY);render();}}
function exportJSON(){
  const payload={meta:getMeta(), model:AMMA_MODEL.version, exportedAt:new Date().toISOString(), responses:loadResponses()};
  download("asset-academy-amma-10box-assessment.json", JSON.stringify(payload,null,2), "application/json");
}
function importJSON(file){
  const reader=new FileReader();
  reader.onload=()=>{try{const p=JSON.parse(reader.result); if(p.responses){saveResponses(p.responses); if(p.meta)setMeta(p.meta); render(); alert("Assessment imported.");}}catch(e){alert("Import failed: "+e.message)}};
  reader.readAsText(file);
}
function exportCSV(){
  const res=loadResponses();
  const rows=[["Box No","Box","Element ID","Anatomy Ref","Element","Score","Status","Owner","Evidence","Action"]];
  elementStats(res).forEach(e=>rows.push([e.boxNo,e.box,e.id,e.subjectNo,e.element,e.score??"",e.status,e.owner,e.evidence,e.action]));
  download("asset-academy-amma-10box-assessment.csv", rows.map(r=>r.map(v=>`"${String(v??"").replace(/"/g,'""')}"`).join(",")).join("\n"), "text/csv");
}
function download(name, content, type){const a=document.createElement("a"); a.href=URL.createObjectURL(new Blob([content],{type})); a.download=name; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),1000);}
function fillFilters(){
  const bf=qs("boxFilter"); bf.innerHTML='<option value="ALL">All capability boxes</option>'+AMMA_MODEL.boxes.map(b=>`<option value="${b.boxNo}">${b.boxNo}. ${b.box}</option>`).join("");
  bf.onchange=()=>{selectedBox=bf.value; render();}; qs("statusFilter").onchange=render; qs("searchBox").oninput=render;
}
function initMeta(){
  const m=getMeta(); ["organisation","assessor","date"].forEach(k=>{if(qs(k)) qs(k).value=m[k]||"";});
  document.querySelectorAll("[data-meta]").forEach(el=>el.oninput=()=>{const m=getMeta(); m[el.dataset.meta]=el.value; setMeta(m);});
}
document.addEventListener("DOMContentLoaded",()=>{fillFilters(); initMeta(); render();});
