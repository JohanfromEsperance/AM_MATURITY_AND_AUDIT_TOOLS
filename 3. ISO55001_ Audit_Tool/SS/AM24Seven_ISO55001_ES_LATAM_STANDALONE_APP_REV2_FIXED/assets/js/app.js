
const App={
 questions:[], state:{ident:{},responses:{},cert:{},comments:{},objectives:[],amip:[]}, currentSubject:1,
 storeKey:"am24seven_iso55001_es_latam_rev2",
 async init(){
  try{this.questions=await fetch("data/es/questions.json").then(r=>r.json())}catch(e){this.showError("No se pudo cargar data/es/questions.json. Abra la aplicación desde un servidor local o mantenga la estructura de carpetas.");return}
  const saved=localStorage.getItem(this.storeKey); if(saved){try{this.state=JSON.parse(saved)}catch(e){}}
  this.renderSubjectNav(); this.renderSubject(1); this.updateAll(); this.bind();
 },
 bind(){
  document.addEventListener("click",e=>{
   const action=e.target.closest("[data-action]")?.dataset.action;
   const view=e.target.closest("[data-view]")?.dataset.view;
   const subject=e.target.closest("[data-subject]")?.dataset.subject;
   const qhead=e.target.closest(".qHead");
   if(subject){this.renderSubject(Number(subject));return}
   if(view==="ident"){this.renderIdent();return}
   if(qhead){this.toggleQuestion(qhead.closest(".question"));return}
   if(action)this.handleAction(action);
  });
  document.addEventListener("change",e=>{
   const score=e.target.dataset.score, cert=e.target.dataset.cert;
   if(score){this.state.responses[score]=Number(e.target.value);this.refreshCurrent();return}
   if(cert){this.state.cert[cert]=e.target.value;this.updateAll();return}
  });
  document.addEventListener("input",e=>{
   const c=e.target.dataset.comment, ident=e.target.dataset.ident;
   if(c!==undefined){this.state.comments[c]=e.target.value;this.saveState()}
   if(ident!==undefined){this.state.ident[ident]=e.target.value;this.saveState()}
  });
 },
 handleAction(a){
  if(a==="closeModal")return this.closeModal();
  if(a==="print")return window.print();
  if(a==="save")return this.saveNamed();
  if(a==="load")return this.loadNamed();
  if(a==="new")return this.newAssessment();
  if(a==="summary")return Reports.summary();
  if(a==="cert")return Reports.certification();
  if(a==="amip")return AMIP.generate();
  if(a==="objectives")return AMIP.objectivesView();
  if(a==="subjectSpider")return Charts.subjectSpider();
  if(a==="elementSpider")return Charts.elementSpider();
  if(a==="advisor")return this.advisor();
 },
 showError(msg){document.getElementById("main").innerHTML=`<h2>Error operativo</h2><p class="lead">${msg}</p>`},
 saveState(){localStorage.setItem(this.storeKey,JSON.stringify(this.state))},
 subjects(){const m={};this.questions.forEach(q=>m[q.subjectId]={id:q.subjectId,clause:q.isoClause,name:q.subject});return Object.values(m).sort((a,b)=>a.id-b.id)},
 bySubject(id){return this.questions.filter(q=>q.subjectId===id)},
 renderSubjectNav(){
  document.getElementById("subjectNav").innerHTML=this.subjects().map(s=>`<button class="navItem" data-subject="${s.id}"><b>${s.id}. Cláusula ${s.clause} ${s.name}</b><small>ISO 55001:2024 + madurez GFMAM</small></button>`).join("");
 },
 renderIdent(){
  this.currentSubject=0; this.clearActive();
  const fields=[["cliente","Cliente"],["sitio","Sitio"],["auditor","Auditor"],["contacto","Contacto"],["fecha","Fecha"],["alcance","Alcance"]];
  document.getElementById("main").innerHTML=`<h2>Identificación de la Evaluación</h2><p class="lead">Registre los datos base de la auditoría. Esta información se usará en informes y exportaciones.</p><div class="grid">${fields.map(([k,l])=>`<label class="card"><b>${l}</b><input data-ident="${k}" value="${this.escape(this.state.ident[k]||"")}" placeholder="Ingrese ${l.toLowerCase()}"></label>`).join("")}</div>`;
 },
 renderSubject(id){
  this.currentSubject=id;
  const s=this.subjects().find(x=>x.id===id), qs=this.bySubject(id);
  this.clearActive(); document.querySelector(`[data-subject="${id}"]`)?.classList.add("active");
  document.getElementById("main").innerHTML=`<h2>${id}. Cláusula ${s.clause} ${s.name}</h2><p class="lead">Evalúe conformidad y madurez usando ISO 55001:2024 con superposición GFMAM Ed.3.</p><span class="pill">Finalización: ${this.answered(qs)}/${qs.length} (${this.pct(id)}%)</span>${qs.map(q=>this.questionCard(q)).join("")}`;
 },
 questionCard(q){
  const val=this.state.responses[q.id]||"", cert=this.state.cert[q.id]||"", comment=this.escape(this.state.comments[q.id]||"");
  const labels=["Reactivo / No Conforme","En Desarrollo / Parcialmente Conforme","Establecido / Conforme","Integrado / Gestionado","Optimizado / Orientado al Valor"];
  return `<article class="question" data-q="${q.id}">
   <div class="qHead"><div><small class="pill">${q.elementCode} / ${q.element}</small><h3>${q.id}. ${q.question}</h3></div><span class="toggle">+</span></div>
   <div class="qBody">
    <div class="guidance"><b>Ancla de auditoría híbrida:</b> ${q.gfmamOverlay}<br><b>Ejemplos de evidencia:</b> ${q.evidenceExamples.join("; ")}.</div>
    ${q.options.map((op,i)=>`<label class="option ${val===i+1?"selected":""}"><input type="radio" name="${q.id}" data-score="${q.id}" value="${i+1}" ${val===i+1?"checked":""}><b>${i+1} - ${labels[i]}</b><span>${op}</span></label>`).join("")}
    <div class="certRow"><b>Resultado de auditoría de certificación</b><select data-cert="${q.id}"><option value="">Seleccionar resultado...</option>${["C - Conforme","PC - Parcialmente Conforme","NC - No Conforme"].map(o=>`<option value="${o}" ${cert===o?"selected":""}>${o}</option>`).join("")}</select></div>
    <p><b>Comentarios / evidencia específica</b></p><textarea data-comment="${q.id}" placeholder="Ingrese evidencia, brecha, observación o referencia documental.">${comment}</textarea>
   </div>
  </article>`;
 },
 toggleQuestion(q){
  const open=q.classList.contains("open");
  q.parentElement.querySelectorAll(".question").forEach(x=>{x.classList.remove("open"); const t=x.querySelector(".toggle"); if(t)t.textContent="+"});
  if(!open){q.classList.add("open"); q.querySelector(".toggle").textContent="–"}
 },
 clearActive(){document.querySelectorAll(".navItem").forEach(n=>n.classList.remove("active"))},
 refreshCurrent(){const id=this.currentSubject||1; this.renderSubject(id); this.updateAll()},
 answered(qs){return qs.filter(q=>this.state.responses[q.id]).length},
 pct(id){const qs=id?this.bySubject(id):this.questions; return Math.round(this.answered(qs)*100/qs.length)||0},
 avgSubject(id){const vals=this.bySubject(id).map(q=>this.state.responses[q.id]).filter(Boolean);return vals.length?Number((vals.reduce((a,b)=>a+b,0)/vals.length).toFixed(2)):0},
 elementAverages(){const map={};this.questions.forEach(q=>{const k=q.elementCode+" "+q.element; if(!map[k])map[k]=[]; if(this.state.responses[q.id])map[k].push(this.state.responses[q.id])});const out={};Object.entries(map).forEach(([k,v])=>out[k]=v.length?Number((v.reduce((a,b)=>a+b,0)/v.length).toFixed(2)):0);return out},
 updateAll(){
  const pct=this.pct(); document.getElementById("overallPct").textContent=pct+"%"; document.getElementById("overallBar").style.width=pct+"%";
  document.getElementById("tracker").innerHTML=this.subjects().map(s=>`<div class="trackerItem"><b>${s.id}. Cláusula ${s.clause} ${s.name}<em>${this.pct(s.id)}%</em></b><div class="bar"><span style="width:${this.pct(s.id)}%"></span></div></div>`).join("");
  const names=this.savedNames();document.getElementById("savedList").innerHTML=names.length?names.map(n=>`<button class="btn small secondary" onclick="App.loadSpecific('${this.escapeAttr(n)}')">${this.escape(n)}</button>`).join(" "):"<small>No hay evaluaciones guardadas.</small>";
  this.saveState();
 },
 savedNames(){return Object.keys(JSON.parse(localStorage.getItem(this.storeKey+"_saved")||"{}"))},
 saveNamed(){const name=prompt("Nombre de la evaluación:",this.state.ident.cliente||"evaluacion");if(!name)return;const all=JSON.parse(localStorage.getItem(this.storeKey+"_saved")||"{}");all[name]=this.state;localStorage.setItem(this.storeKey+"_saved",JSON.stringify(all));this.updateAll();alert("Evaluación guardada: "+name)},
 loadNamed(){const names=this.savedNames();if(!names.length)return alert("No hay evaluaciones guardadas.");const name=prompt("Nombre a cargar:\\n"+names.join("\\n"));this.loadSpecific(name)},
 loadSpecific(name){const all=JSON.parse(localStorage.getItem(this.storeKey+"_saved")||"{}");if(!all[name])return alert("No se encontró la evaluación.");this.state=all[name];this.renderSubject(1);this.updateAll()},
 newAssessment(){if(confirm("¿Crear una nueva evaluación y limpiar los datos actuales?")){this.state={ident:{},responses:{},cert:{},comments:{},objectives:[],amip:[]};this.renderSubject(1);this.updateAll()}},
 modal(html){document.getElementById("modalContent").innerHTML=html;document.getElementById("modal").classList.add("show")},
 closeModal(){document.getElementById("modal").classList.remove("show")},
 advisor(){this.modal(`<h2>Asesor IA</h2><p class="lead">Espacio reservado para integrar el iframe aprobado del Asesor IA de Asset Academy.</p><div class="card"><b>Uso:</b> interpretar requisitos ISO 55001, revisar evidencia, explicar brechas y apoyar acciones AMIP.</div>`)},
 escape(s){return String(s).replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;","\\"":"&quot;","'":"&#39;"}[m]))},
 escapeAttr(s){return this.escape(s).replace(/'/g,"&#39;")}
};

const Reports={
 rows(){return App.questions.map(q=>({q,score:App.state.responses[q.id]||0,cert:App.state.cert[q.id]||"",comment:App.state.comments[q.id]||""}))},
 table(rows){if(!rows.length)return `<p class="card">No hay registros para mostrar.</p>`;return `<div class="tableWrap"><table class="reportTable"><thead><tr><th>Cláusula</th><th>Elemento</th><th>Pregunta</th><th>Madurez</th><th>Certificación</th><th>Comentario</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${r.q.isoClause}</td><td>${r.q.elementCode} ${r.q.element}</td><td>${r.q.question}</td><td>${r.score||"Sin responder"}</td><td>${r.cert||"Sin resultado"}</td><td>${App.escape(r.comment||"")}</td></tr>`).join("")}</tbody></table></div>`},
 summary(){const cards=App.subjects().map(s=>`<div class="card"><h3>Cláusula ${s.clause} ${s.name}</h3><p>Finalización: <b>${App.pct(s.id)}%</b></p><p>Madurez promedio: <b>${App.avgSubject(s.id)||"Sin datos"}</b></p></div>`).join("");const gaps=this.rows().filter(r=>!r.score||r.score<3||r.cert.includes("NC")||r.cert.includes("PC"));App.modal(`<h2>Informe Resumen Ejecutivo</h2><p><b>Cliente:</b> ${App.escape(App.state.ident.cliente||"-")} | <b>Sitio:</b> ${App.escape(App.state.ident.sitio||"-")} | <b>Auditor:</b> ${App.escape(App.state.ident.auditor||"-")}</p><div class="grid">${cards}</div><h3>Brechas prioritarias</h3>${this.table(gaps)}<br><button class="btn" onclick="Reports.csv()">Exportar CSV</button>`)},
 certification(){const rows=this.rows();const blocks=["NC - No Conforme","PC - Parcialmente Conforme","C - Conforme","Sin resultado"].map(g=>{const rs=rows.filter(r=>g==="Sin resultado"?!r.cert:r.cert===g);return `<h3>${g} (${rs.length})</h3>${this.table(rs)}`}).join("");App.modal(`<h2>Informe de Auditoría de Certificación</h2><p>Resultado separado de la madurez para revisión de evidencia C / PC / NC.</p>${blocks}<br><button class="btn" onclick="Reports.csv()">Exportar CSV</button>`)},
 csv(){const rows=this.rows();const csv=["Clausula,Elemento,Pregunta,Madurez,Certificacion,Comentario"].concat(rows.map(r=>[r.q.isoClause,r.q.elementCode+" "+r.q.element,r.q.question,r.score||"",r.cert||"",r.comment||""].map(x=>`"${String(x).replaceAll('"','""')}"`).join(","))).join("\\n");this.download(csv,"informe_iso55001_es.csv","text/csv;charset=utf-8")},
 download(data,name,type){const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([data],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
};

const AMIP={
 themes:["seguridad","riesgo","cumplimiento","desempeño","confiabilidad","costo","datos","personas","sostenibilidad","valor","stakeholder","partes"],
 generate(){const rows=Reports.rows().filter(r=>!r.score||r.score<3||r.cert.includes("NC")||r.cert.includes("PC")).map((r,i)=>this.makeAction(r,i));App.state.amip=rows;this.align();this.view()},
 makeAction(r,i){const high=!r.score||r.score===1||r.cert.includes("NC");return {id:"A"+String(i+1).padStart(3,"0"),clause:r.q.isoClause,element:r.q.elementCode+" "+r.q.element,question:r.q.question,score:r.score||"Sin responder",priority:high?"Alta":(r.score===2||r.cert.includes("PC")?"Media":"Baja"),action:`Formalizar, evidenciar y asegurar ${r.q.elementCode} ${r.q.element} conforme a ISO 55001:2024.`,owner:"Responsable de Gestión de Activos",month:"Mes "+((i%6)+1),status:"No iniciado",alignment:"No hay objetivos cargados",alignmentScore:0,matched:""}},
 objectivesView(){const objs=App.state.objectives||[];App.modal(`<h2>Objetivos Corporativos</h2><p>Capture hasta seis objetivos. El AMIP se analizará contra estos objetivos con palabras clave y temas estratégicos.</p>${[0,1,2,3,4,5].map(i=>`<label class="card"><b>Objetivo ${i+1}</b><textarea id="obj${i}">${App.escape(objs[i]||"")}</textarea></label>`).join("")}<br><button class="btn" onclick="AMIP.saveObjectives()">Guardar objetivos y analizar AMIP</button>`)},
 saveObjectives(){App.state.objectives=[0,1,2,3,4,5].map(i=>document.getElementById("obj"+i).value.trim()).filter(Boolean);this.align();App.updateAll();this.view()},
 align(){const objs=App.state.objectives||[];(App.state.amip||[]).forEach(a=>{if(!objs.length){a.alignment="No hay objetivos cargados";a.alignmentScore=0;a.matched="";return}let text=(a.action+" "+a.element+" "+a.question).toLowerCase(),best={score:0,obj:""};objs.forEach(o=>{let score=0, low=o.toLowerCase();low.split(/\\W+/).filter(w=>w.length>4).forEach(w=>{if(text.includes(w))score++});this.themes.forEach(th=>{if(low.includes(th)&&text.includes(th))score+=2});if(score>best.score)best={score,obj:o}});a.alignmentScore=best.score;a.matched=best.obj;a.alignment=best.score>=4?"Alineado":best.score>=2?"Parcialmente alineado":"Débil / No evidente"})},
 view(){const rows=App.state.amip||[];App.modal(`<h2>Plan de Mejora de Gestión de Activos (AMIP)</h2><p class="lead">Acciones generadas desde preguntas sin responder, baja madurez o resultados PC/NC.</p><div class="grid"><div class="card"><b>Acciones</b><h2>${rows.length}</h2></div><div class="card"><b>Prioridad alta</b><h2>${rows.filter(r=>r.priority==="Alta").length}</h2></div><div class="card"><b>Alineadas</b><h2>${rows.filter(r=>r.alignment==="Alineado").length}</h2></div><div class="card"><b>Débil / No evidente</b><h2>${rows.filter(r=>r.alignment.includes("Débil")).length}</h2></div></div><br><button class="btn" onclick="AMIP.csv()">Exportar AMIP CSV</button><br><br>${this.table(rows)}`)},
 table(rows){if(!rows.length)return `<p class="card">No se generaron acciones.</p>`;return `<div class="tableWrap"><table class="reportTable"><thead><tr><th>ID</th><th>Cláusula</th><th>Elemento</th><th>Acción recomendada</th><th>Prioridad</th><th>Responsable</th><th>Mes</th><th>Estado</th><th>Alineación</th><th>Puntaje</th><th>Objetivo coincidente</th></tr></thead><tbody>${rows.map(a=>`<tr><td>${a.id}</td><td>${a.clause}</td><td>${a.element}</td><td contenteditable onblur="AMIP.edit('${a.id}','action',this.textContent)">${a.action}</td><td>${a.priority}</td><td contenteditable onblur="AMIP.edit('${a.id}','owner',this.textContent)">${a.owner}</td><td contenteditable onblur="AMIP.edit('${a.id}','month',this.textContent)">${a.month}</td><td contenteditable onblur="AMIP.edit('${a.id}','status',this.textContent)">${a.status}</td><td>${a.alignment}</td><td>${a.alignmentScore}</td><td>${App.escape(a.matched||"")}</td></tr>`).join("")}</tbody></table></div>`},
 edit(id,k,v){const a=App.state.amip.find(x=>x.id===id);if(a){a[k]=v;App.saveState()}},
 csv(){const rows=App.state.amip||[];const csv=["ID,Clausula,Elemento,Accion,Prioridad,Responsable,Mes,Estado,Alineacion,Puntaje,Objetivo"].concat(rows.map(a=>[a.id,a.clause,a.element,a.action,a.priority,a.owner,a.month,a.status,a.alignment,a.alignmentScore,a.matched].map(x=>`"${String(x).replaceAll('"','""')}"`).join(","))).join("\\n");Reports.download(csv,"AMIP_iso55001_es.csv","text/csv;charset=utf-8")}
};

const Charts={
 drawRadar(canvas,labels,values,title){const ctx=canvas.getContext("2d"),w=canvas.width=900,h=560,cx=w/2,cy=h/2+25,r=185,n=labels.length;ctx.clearRect(0,0,w,h);ctx.font="16px Arial";ctx.fillStyle="#00796b";ctx.fillText(title,24,34);ctx.strokeStyle="#d7e5e8";ctx.fillStyle="#607086";for(let level=1;level<=5;level++){ctx.beginPath();for(let i=0;i<n;i++){let a=-Math.PI/2+i*2*Math.PI/n,rr=r*level/5,x=cx+Math.cos(a)*rr,y=cy+Math.sin(a)*rr;i?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.closePath();ctx.stroke();ctx.fillText(level,cx+5,cy-r*level/5)}for(let i=0;i<n;i++){let a=-Math.PI/2+i*2*Math.PI/n;ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r);ctx.stroke();ctx.fillStyle="#142337";ctx.font="12px Arial";ctx.fillText(labels[i],cx+Math.cos(a)*(r+55)-45,cy+Math.sin(a)*(r+55))}ctx.beginPath();values.forEach((v,i)=>{let a=-Math.PI/2+i*2*Math.PI/n,rr=r*(v||0)/5,x=cx+Math.cos(a)*rr,y=cy+Math.sin(a)*rr;i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.closePath();ctx.fillStyle="rgba(0,121,107,.22)";ctx.strokeStyle="#00796b";ctx.lineWidth=3;ctx.fill();ctx.stroke()},
 subjectSpider(){const labels=App.subjects().map(s=>"Cl."+s.clause),vals=App.subjects().map(s=>App.avgSubject(s.id));App.modal(`<h2>Radar por Cláusula</h2><canvas id="radar"></canvas>`);setTimeout(()=>this.drawRadar(document.getElementById("radar"),labels,vals,"Madurez promedio por cláusula ISO 55001"),40)},
 elementSpider(){const data=App.elementAverages(),labels=Object.keys(data).slice(0,18),vals=labels.map(k=>data[k]);App.modal(`<h2>Radar por Elemento</h2><p>El radar muestra hasta 18 elementos para mantener legibilidad. La tabla conserva todos los elementos.</p><canvas id="radar"></canvas><h3>Tabla de elementos</h3><div class="tableWrap"><table class="reportTable"><thead><tr><th>Elemento</th><th>Madurez promedio</th></tr></thead><tbody>${Object.entries(data).map(([k,v])=>`<tr><td>${k}</td><td>${v||"Sin datos"}</td></tr>`).join("")}</tbody></table></div>`);setTimeout(()=>this.drawRadar(document.getElementById("radar"),labels,vals,"Madurez por elemento"),40)}
};

document.addEventListener("DOMContentLoaded",()=>App.init());
