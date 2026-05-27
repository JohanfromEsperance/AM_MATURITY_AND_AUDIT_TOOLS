
const SUBJECTS = [
  { id:1, name:'Purpose & Context', file:'iam10box_capability1_questions.json' },
  { id:2, name:'Leadership & Governance', file:'iam10box_capability2_questions.json' },
  { id:3, name:'Organisation & People', file:'iam10box_capability3_questions.json' },
  { id:4, name:'Strategy & Planning', file:'iam10box_capability4_questions.json' },
  { id:5, name:'Asset Management Decision-making', file:'iam10box_capability5_questions.json' },
  { id:6, name:'Life Cycle Delivery', file:'iam10box_capability6_questions.json' },
  { id:7, name:'Information Management', file:'iam10box_capability7_questions.json' },
  { id:8, name:'Risk Management', file:'iam10box_capability8_questions.json' },
  { id:9, name:'Review & Continual Improvement', file:'iam10box_capability9_questions.json' },
  { id:10, name:'Value & Outcomes', file:'iam10box_capability10_questions.json' }
];
const IDENT_KEY='iam10boxAssessmentIdentification', AMIP_KEY='iam10boxAMIPPlan';
function esc(s){return String(s??'').replace(/[&<>\"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));}
function csv(v){return `"${String(v??'').replace(/"/g,'""')}"`}
function getResponses(id){try{return JSON.parse(localStorage.getItem(`iam10box_subject${id}Responses`)||'[]')||[]}catch(e){return[]}}
async function getQuestions(s){try{const r=await fetch(s.file,{cache:'no-store'});return await r.json()}catch(e){try{return JSON.parse(localStorage.getItem(`iam10box_subject${s.id}Questions`)||'[]')||[]}catch(_){return[]}}}
function addMonths(date,months){const d=new Date(date); d.setMonth(d.getMonth()+months); return d.toISOString().slice(0,10)}
function getInputs(){const ids=['planName','organisation','site','planOwner','sponsor','defaultOwner','startDate','targetScore','threshold','includeUnanswered','objective','constraints']; const o={}; ids.forEach(id=>o[id]=document.getElementById(id).value); return o}
function setInputs(o){Object.entries(o||{}).forEach(([k,v])=>{const el=document.getElementById(k); if(el) el.value=v});}

const OWNER_OPTIONS=[
'Asset Manager','AM System Manager','Maintenance Manager','Maintenance Superintendent','Maintenance Planner','Reliability Engineer','Reliability Manager','Engineering Manager','Operations Manager','Production Manager','Finance Manager','IT Manager','Data / Information Manager','Supply Chain Manager','HSE Manager','Risk Manager','Project Manager','Shutdown Manager','HR Manager','CEO','COO','CFO','CIO','Executive Sponsor','Process Owner','Governance Lead','Auditor','Consultant','Other / To be assigned'
];
const PRIORITY_OPTIONS=['High','Medium','Low','Deferred'];
const CURRENT_OPTIONS=['Not assessed','0','1','2','3','4','5'];
const STATUS_OPTIONS=['Not Started','In Progress','At Risk','Blocked','Complete','Deferred','Cancelled'];
const ARTEFACT_OPTIONS=[
'Approved AM Policy, communication record and review cycle','Stakeholder register, engagement plan, needs and expectations matrix','Asset costing model, valuation basis, lifecycle cost evidence','Asset risk framework, risk register, Bow Tie / control effectiveness evidence','Management of Change procedure, change impact assessment and approval record','SAMP, AM objectives, line-of-sight map and initiative register','Demand forecast, scenario assumptions and capacity/service impact analysis','Sustainability objectives, climate/resilience requirements and lifecycle criteria','Integrated asset management planning process, plans, approvals and review calendar','Decision-making criteria, cost-risk-performance method and investment options register','Resourcing plan, capability model and contractor/supply plan','Shutdown/outage strategy, readiness gates, scope freeze and risk controls','Contingency plan, resilience analysis, business continuity interface','Leadership accountability framework, governance cadence and decision rights','Competence matrix, role profiles, training plan and assessment records','AM culture plan, behavioural expectations and adoption measures','Knowledge management process, lessons learned register and critical knowledge map','Asset information strategy, data standards, quality rules and stewardship model','System architecture, integration map, master data controls and user access model','Configuration baseline, change control records and asset hierarchy governance','Project handover requirements, systems engineering gates and asset information deliverables','Reliability strategy, FMEA/RCM outputs, defect elimination and performance review evidence','Operating strategy, operating envelopes, care standards and service level controls','Maintenance strategy, tactics library, work management controls and PM optimisation evidence','Disposal/repurposing plan, risk assessment, value recovery and environmental controls','Supply chain strategy, critical spares model and supplier performance controls','Outcome framework, benefits map and value realisation measures','KPI dashboard, monitoring plan, review cadence and exception triggers','Continuous improvement register, lessons learned process and benefits tracking','Defined artefact, accountable owner, evidence record and review cycle','Custom / user defined'
];
const ACTION_OPTIONS=[
'Confirm current evidence, assign accountable owner and close the control gap through an approved implementation action.','Develop or update the required artefact, approve it through governance and communicate the requirement to affected roles.','Implement the control across relevant functions, verify adoption and capture objective evidence in the AMS evidence library.','Run a facilitated workshop to define the gap, confirm root cause, prioritise actions and agree delivery accountability.','Create a minimum viable procedure, pilot it on one asset class and scale after validation.','Integrate the requirement into planning, budgeting, risk review and performance reporting cadence.','Cleanse and govern the supporting asset data, assign data ownership and add a recurring data quality review.','Establish reporting measures, dashboard review frequency and exception triggers for leadership review.','Complete training and role briefing for accountable users, then verify competence and application.','Review effectiveness after implementation and move residual actions into the continuous improvement register.','Custom / user defined'
];
const SUBJECT_OPTIONS=['1. Purpose & Context','2. Leadership & Governance','3. Organisation & People','4. Strategy & Planning','5. Asset Management Decision-making','6. Life Cycle Delivery','7. Information Management','8. Risk Management','9. Review & Continual Improvement','10. Value & Outcomes', 'Custom / user defined'];
function optionList(options,selected){selected=String(selected??''); const seen=new Set(options.map(String)); const extra=selected&&!seen.has(selected)?`<option selected>${esc(selected)}</option>`:''; return extra+options.map(o=>`<option value="${esc(o)}" ${String(o)===selected?'selected':''}>${esc(o)}</option>`).join('')}
function makeSelect(cls,field,options,value){return `<select class="${cls}" data-field="${field}">${optionList(options,value)}</select>`}
function nextCustomId(){const rows=readTable(); let max=rows.reduce((m,a)=>{const n=Number(String(a.id||'').replace(/\D/g,'')); return Number.isFinite(n)?Math.max(m,n):m},0); return `AMIP-${String(max+1).padStart(3,'0')}`}
function defaultCustomAction(){const start=document.getElementById('startDate')?.value||new Date().toISOString().slice(0,10); return {id:nextCustomId(),subject:'Custom / user defined',element:'Custom element / improvement area',question:'User defined improvement requirement',current:'Not assessed',priority:'Medium',artefact:'Custom / user defined',recommendedAction:'Custom / user defined',owner:document.getElementById('defaultOwner')?.value||'Asset Manager',month:1,dueDate:addMonths(start,0),status:'Not Started',comments:''}}
function inferArtefact(q,element,subject){
  const t=(q+' '+element+' '+subject).toLowerCase();
  if(t.includes('policy')) return 'Approved AM Policy, communication record and review cycle';
  if(t.includes('stakeholder')) return 'Stakeholder register, engagement plan, needs and expectations matrix';
  if(t.includes('cost')||t.includes('valuation')) return 'Asset costing model, valuation basis, lifecycle cost evidence';
  if(t.includes('risk')) return 'Asset risk framework, risk register, Bow Tie / control effectiveness evidence';
  if(t.includes('change')) return 'Management of Change procedure, change impact assessment and approval record';
  if(t.includes('strategy')||t.includes('objective')) return 'SAMP, AM objectives, line-of-sight map and initiative register';
  if(t.includes('demand')) return 'Demand forecast, scenario assumptions and capacity/service impact analysis';
  if(t.includes('sustainable')) return 'Sustainability objectives, climate/resilience requirements and lifecycle criteria';
  if(t.includes('planning')) return 'Integrated asset management planning process, plans, approvals and review calendar';
  if(t.includes('decision')) return 'Decision-making criteria, cost-risk-performance method and investment options register';
  if(t.includes('resource')) return 'Resourcing plan, capability model and contractor/supply plan';
  if(t.includes('shutdown')||t.includes('outage')) return 'Shutdown/outage strategy, readiness gates, scope freeze and risk controls';
  if(t.includes('resilience')||t.includes('contingency')) return 'Contingency plan, resilience analysis, business continuity interface';
  if(t.includes('leadership')) return 'Leadership accountability framework, governance cadence and decision rights';
  if(t.includes('competence')) return 'Competence matrix, role profiles, training plan and assessment records';
  if(t.includes('culture')) return 'AM culture plan, behavioural expectations and adoption measures';
  if(t.includes('knowledge')) return 'Knowledge management process, lessons learned register and critical knowledge map';
  if(t.includes('data')||t.includes('information')) return 'Asset information strategy, data standards, quality rules and stewardship model';
  if(t.includes('system')) return 'System architecture, integration map, master data controls and user access model';
  if(t.includes('configuration')) return 'Configuration baseline, change control records and asset hierarchy governance';
  if(t.includes('creation')||t.includes('acquisition')||t.includes('engineering')) return 'Project handover requirements, systems engineering gates and asset information deliverables';
  if(t.includes('reliability')) return 'Reliability strategy, FMEA/RCM outputs, defect elimination and performance review evidence';
  if(t.includes('operation')) return 'Operating strategy, operating envelopes, care standards and service level controls';
  if(t.includes('maintenance')) return 'Maintenance strategy, tactics library, work management controls and PM optimisation evidence';
  if(t.includes('incident')) return 'Incident response procedure, RCA records, action closeout and learning loop';
  if(t.includes('disposal')||t.includes('repurposing')) return 'Disposal/repurposing plan, risk assessment, value recovery and environmental controls';
  if(t.includes('supply')) return 'Supply chain strategy, critical spares model and supplier performance controls';
  if(t.includes('outcomes')||t.includes('impacts')) return 'Outcome framework, benefits map and value realisation measures';
  if(t.includes('monitoring')) return 'KPI dashboard, monitoring plan, review cadence and exception triggers';
  if(t.includes('continuous')) return 'Continuous improvement register, lessons learned process and benefits tracking';
  return 'Defined artefact, accountable owner, evidence record and review cycle';
}
function priorityFor(score,unanswered,target){if(unanswered)return 'High'; const gap=target-score; if(score<2.5||gap>=1.2)return 'High'; if(score<3.5||gap>=.6)return 'Medium'; return 'Low'}
function actionText(q,element,subject,artefact){
  return `Close the maturity gap by confirming current evidence, assigning an accountable owner, developing or updating the ${artefact.toLowerCase()}, deploying the control across relevant functions and validating effectiveness through the AMS governance review.`;
}
async function generateActions(){
  const inp=getInputs(), threshold=Number(inp.threshold||3.5), target=Number(inp.targetScore||3.5), includeUnanswered=inp.includeUnanswered==='yes';
  const start=inp.startDate||new Date().toISOString().slice(0,10);
  const actions=[]; let idx=1;
  for(const s of SUBJECTS){
    const questions=await getQuestions(s), responses=getResponses(s.id);
    const source=questions.length?questions:responses;
    source.forEach((q,i)=>{
      const r=responses[i]||{}; const rating=Number(r.rating||0); const unanswered=!rating;
      if((unanswered&&includeUnanswered)||(!unanswered&&rating<threshold)){
        const artefact=inferArtefact(q.question||'',q.element||'',s.name);
        const priority=priorityFor(rating,unanswered,target);
        const month=priority==='High' ? ((idx%2)+1) : priority==='Medium' ? ((idx%2)+3) : ((idx%2)+5);
        actions.push({id:`AMIP-${String(idx).padStart(3,'0')}`,subject:`${s.id}. ${s.name}`,element:q.element||'',question:q.question||'',current:unanswered?'Not assessed':rating.toFixed(0),priority,artefact,recommendedAction:actionText(q.question||'',q.element||'',s.name,artefact),owner:inp.defaultOwner||inp.planOwner||'Asset Manager',month,dueDate:addMonths(start,month-1),status:'Not Started',comments:r.notes||''});
        idx++;
      }
    });
  }
  return actions;
}
function renderKpis(actions){const high=actions.filter(a=>a.priority==='High').length, med=actions.filter(a=>a.priority==='Medium').length, low=actions.filter(a=>a.priority==='Low').length; const ownerSet=new Set(actions.map(a=>a.owner).filter(Boolean)); document.getElementById('kpiGrid').innerHTML=`<div class="kpi"><strong>${actions.length}</strong><span>Total actions</span></div><div class="kpi"><strong>${high}</strong><span>High priority</span></div><div class="kpi"><strong>${med}</strong><span>Medium priority</span></div><div class="kpi"><strong>${low}</strong><span>Low priority</span></div><div class="kpi"><strong>${ownerSet.size||1}</strong><span>Action owners</span></div>`}
function renderTimeline(actions){const box=document.getElementById('timeline'); box.innerHTML=''; for(let m=1;m<=6;m++){const div=document.createElement('div');div.className='month';div.innerHTML=`<h3>Month ${m}</h3>`; actions.filter(a=>Number(a.month)===m).slice(0,12).forEach(a=>{const c=document.createElement('div');c.className='chip '+a.priority.toLowerCase();c.innerHTML=`<strong>${esc(a.id)} • ${esc(a.priority)}</strong>${esc(a.element)}<br><span>${esc(a.owner)} • ${esc(a.dueDate)}</span>`;div.appendChild(c)}); box.appendChild(div);}}
function amipColGroup(){return `<colgroup><col class="col-select"><col class="col-id"><col class="col-subject"><col class="col-element"><col class="col-question"><col class="col-current"><col class="col-priority"><col class="col-artefact"><col class="col-action"><col class="col-owner"><col class="col-month"><col class="col-due"><col class="col-status"><col class="col-comments"><col class="col-delete"></colgroup>`}
function amipTableHead(subjectKey){return `<thead><tr>
<th class="hiddenPrint"><input type="checkbox" class="selectSubjectRows" data-subject="${esc(subjectKey)}" title="Select all lines in this subject"></th><th>ID</th><th>Subject</th><th>Element</th><th>Source Question / Requirement</th><th>Current</th><th>Priority</th><th>Required Artefact / Control</th><th>Recommended Action</th><th>Owner</th><th>Month</th><th>Due Date</th><th>Status</th><th>Evidence / Comments</th><th class="hiddenPrint">Delete</th>
</tr></thead>`}
function amipRow(a,i){return `<tr data-index="${i}">
<td class="rowSelect hiddenPrint"><input type="checkbox" class="rowCheck"></td>
<td>${esc(a.id)}</td>
<td>${makeSelect('subjectSelect','subject',SUBJECT_OPTIONS,a.subject)}</td>
<td contenteditable="true" class="customCell" data-field="element">${esc(a.element)}</td>
<td contenteditable="true" class="customCell" data-field="question">${esc(a.question)}</td>
<td>${makeSelect('currentSelect','current',CURRENT_OPTIONS,a.current)}</td>
<td class="priority${esc(a.priority)}">${makeSelect('prioritySelect','priority',PRIORITY_OPTIONS,a.priority)}</td>
<td>${makeSelect('artefactSelect','artefact',ARTEFACT_OPTIONS,a.artefact)}</td>
<td>${makeSelect('actionSelect','recommendedAction',ACTION_OPTIONS,a.recommendedAction)}</td>
<td>${makeSelect('ownerSelect','owner',OWNER_OPTIONS,a.owner)}</td>
<td><select class="monthSelect" data-field="month">${[1,2,3,4,5,6].map(m=>`<option value="${m}" ${Number(a.month)===m?'selected':''}>Month ${m}</option>`).join('')}</select></td>
<td><input class="editable" type="date" data-field="dueDate" value="${esc(a.dueDate)}"></td>
<td>${makeSelect('status','status',STATUS_OPTIONS,a.status)}</td>
<td contenteditable="true" class="customCell" data-field="comments">${esc(a.comments)}</td>
<td class="hiddenPrint"><button type="button" class="danger delRow" onclick="deleteRow(this)">Delete</button></td>
</tr>`}
function bindAmipEditors(){document.querySelectorAll('#amipAccordion [data-field]').forEach(el=>el.addEventListener('input',syncFromTable)); document.querySelectorAll('#amipAccordion select,#amipAccordion input').forEach(el=>el.addEventListener('change',syncFromTable)); document.querySelectorAll('.selectSubjectRows').forEach(all=>{all.onchange=()=>{const subj=all.closest('.amipSubject'); subj.querySelectorAll('.rowCheck').forEach(c=>c.checked=all.checked)}}); syncScrollBars();}
function syncScrollBars(){document.querySelectorAll('.amipSubjectPanel').forEach(panel=>{const top=panel.querySelector('.tableScrollTop'); const wrap=panel.querySelector('.tableWrap'); const table=panel.querySelector('table'); const spacer=panel.querySelector('.scrollSpacer'); if(!top||!wrap||!table||!spacer)return; spacer.style.width=table.scrollWidth+'px'; let lock=false; top.addEventListener('scroll',()=>{if(lock)return;lock=true;wrap.scrollLeft=top.scrollLeft;lock=false}); wrap.addEventListener('scroll',()=>{if(lock)return;lock=true;top.scrollLeft=wrap.scrollLeft;lock=false});});}
function toggleAmipSubject(btn){const item=btn.closest('.amipSubject'); const already=item.classList.contains('open'); document.querySelectorAll('.amipSubject.open').forEach(x=>{x.classList.remove('open'); const c=x.querySelector('.chev'); if(c)c.textContent='+';}); if(!already){item.classList.add('open'); const c=item.querySelector('.chev'); if(c)c.textContent='−';} setTimeout(syncScrollBars,50);}
function renderTable(actions){
  const acc=document.getElementById('amipAccordion');
  const groups={};
  actions.forEach((a,i)=>{const key=a.subject||'Unassigned'; if(!groups[key])groups[key]=[]; groups[key].push({a,i});});
  const subjectOrder=SUBJECT_OPTIONS.concat(Object.keys(groups).filter(k=>!SUBJECT_OPTIONS.includes(k)));
  acc.innerHTML=subjectOrder.filter(k=>groups[k]).map(k=>{
    const rows=groups[k]; const high=rows.filter(x=>x.a.priority==='High').length;
    return `<section class="amipSubject" data-subject="${esc(k)}">
      <button type="button" class="amipSubjectHeader" onclick="toggleAmipSubject(this)"><span>${esc(k)}</span><span class="meta">${rows.length} actions • ${high} high priority</span><span class="chev">+</span></button>
      <div class="amipSubjectPanel"><div class="tableScrollTop"><div class="scrollSpacer"></div></div><div class="tableWrap"><table>${amipColGroup()}${amipTableHead(k)}<tbody>${rows.map(x=>amipRow(x.a,x.i)).join('')}</tbody></table></div></div>
    </section>`;
  }).join('');
  bindAmipEditors();
}
function readTable(){return Array.from(document.querySelectorAll('#amipAccordion tbody tr')).map(tr=>{return {id:tr.children[1].textContent.trim(),subject:tr.querySelector('[data-field="subject"]').value,element:tr.querySelector('[data-field="element"]').textContent.trim(),question:tr.querySelector('[data-field="question"]').textContent.trim(),current:tr.querySelector('[data-field="current"]').value,priority:tr.querySelector('[data-field="priority"]').value,artefact:tr.querySelector('[data-field="artefact"]').value,recommendedAction:tr.querySelector('[data-field="recommendedAction"]').value,owner:tr.querySelector('[data-field="owner"]').value,month:tr.querySelector('[data-field="month"]').value,dueDate:tr.querySelector('[data-field="dueDate"]').value,status:tr.querySelector('[data-field="status"]').value,comments:tr.querySelector('[data-field="comments"]').textContent.trim()};});}
function addCustomLine(){const actions=readTable(); actions.push(defaultCustomAction()); renderKpis(actions); renderTimeline(actions); renderTable(actions); setTimeout(()=>{const rows=document.querySelectorAll('#amipAccordion tbody tr'); const last=rows[rows.length-1]; last?.closest('.amipSubject')?.querySelector('.amipSubjectHeader')?.click(); last?.scrollIntoView({behavior:'smooth',block:'center'});},50)}
function deleteRow(btn){const tr=btn.closest('tr'); if(!tr)return; tr.remove(); syncFromTable();}
function deleteSelectedRows(){const checks=Array.from(document.querySelectorAll('.rowCheck:checked')); if(!checks.length){alert('Select one or more AMIP lines to delete.'); return;} if(!confirm(`Delete ${checks.length} selected AMIP line(s)?`)) return; checks.forEach(c=>c.closest('tr')?.remove()); syncFromTable();}
function syncFromTable(){const actions=readTable(); renderKpis(actions); renderTimeline(actions);}
async function generateAndRender(){const actions=await generateActions(); renderKpis(actions); renderTimeline(actions); renderTable(actions); document.getElementById('notice').innerHTML=actions.length?'':`<div class="note">No AMIP actions were generated. Lower the threshold or complete more assessment questions.</div>`;}
function saveAMIP(){const pack={saved:new Date().toISOString(),inputs:getInputs(),actions:readTable()}; localStorage.setItem(AMIP_KEY,JSON.stringify(pack)); alert('AMIP saved in this browser.')}
function loadAMIP(){const pack=JSON.parse(localStorage.getItem(AMIP_KEY)||'null'); if(!pack){alert('No saved AMIP found.'); return;} setInputs(pack.inputs||{}); renderKpis(pack.actions||[]); renderTimeline(pack.actions||[]); renderTable(pack.actions||[]);}
function exportCSV(){const rows=readTable(); const head=['ID','Subject','Element','Source Question / Requirement','Current','Priority','Required Artefact / Control','Recommended Action','Owner','Month','Due Date','Status','Evidence / Comments']; const csvText=[head.map(csv).join(',')].concat(rows.map(a=>head.map(h=>csv(({ID:a.id,Subject:a.subject,Element:a.element,'Source Question / Requirement':a.question,Current:a.current,Priority:a.priority,'Required Artefact / Control':a.artefact,'Recommended Action':a.recommendedAction,Owner:a.owner,Month:a.month,'Due Date':a.dueDate,Status:a.status,'Evidence / Comments':a.comments})[h])).join(','))).join('\n'); const blob=new Blob([csvText],{type:'text/csv'}); const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=`AM24Seven_AMIP_${new Date().toISOString().slice(0,10)}.csv`; a.click();}
async function exportPDF(){document.body.classList.add('am24-exporting'); await new Promise(r=>setTimeout(r,250)); if(!window.html2canvas||!window.jspdf){window.print();document.body.classList.remove('am24-exporting');return} const el=document.getElementById('amipReport'); const canvas=await html2canvas(el,{scale:2,useCORS:true,backgroundColor:'#ffffff'}); const imgData=canvas.toDataURL('image/png'); const {jsPDF}=window.jspdf; const pdf=new jsPDF('l','mm','a4'); const pageW=297,pageH=210,imgW=pageW,imgH=canvas.height*imgW/canvas.width; let heightLeft=imgH,pos=0; pdf.addImage(imgData,'PNG',0,pos,imgW,imgH,'','FAST'); heightLeft-=pageH; while(heightLeft>0){pos=heightLeft-imgH;pdf.addPage();pdf.addImage(imgData,'PNG',0,pos,imgW,imgH,'','FAST');heightLeft-=pageH} const name=(document.getElementById('planName').value||'AMIP').replace(/[^a-z0-9_-]+/gi,'_'); pdf.save(`AM24Seven_${name}.pdf`); document.body.classList.remove('am24-exporting');}
function seedInputs(){const id=JSON.parse(localStorage.getItem(IDENT_KEY)||'{}'); document.getElementById('planName').value=id.assessmentName?`${id.assessmentName} AMIP`:'Asset Management Improvement Plan'; document.getElementById('organisation').value=id.clientName||id.companyName||''; document.getElementById('site').value=id.site||''; document.getElementById('planOwner').value=id.auditor||''; document.getElementById('defaultOwner').value='Asset Manager'; document.getElementById('startDate').value=new Date().toISOString().slice(0,10); document.getElementById('objective').value='Lift maturity by closing evidence, governance, integration and value realisation gaps identified through the IAM 10-Box maturity assessment.';}
document.getElementById('btnGenerate').onclick=generateAndRender; document.getElementById('btnAddRow').onclick=addCustomLine; document.getElementById('btnDeleteSelected').onclick=deleteSelectedRows; document.getElementById('btnAddRowInline').onclick=addCustomLine; document.getElementById('btnDeleteSelectedInline').onclick=deleteSelectedRows; document.getElementById('btnSave').onclick=saveAMIP; document.getElementById('btnLoad').onclick=loadAMIP; document.getElementById('btnCsv').onclick=exportCSV; document.getElementById('btnPdf').onclick=exportPDF;
document.addEventListener('DOMContentLoaded',()=>{seedInputs(); const saved=localStorage.getItem(AMIP_KEY); if(saved){try{const p=JSON.parse(saved); setInputs(p.inputs||{}); renderKpis(p.actions||[]); renderTimeline(p.actions||[]); renderTable(p.actions||[]); return}catch(e){}} generateAndRender();});
