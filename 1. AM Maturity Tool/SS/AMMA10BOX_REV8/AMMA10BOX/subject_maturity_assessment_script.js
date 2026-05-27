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
let currentSubject = 1;
let assessmentName = localStorage.getItem('iam10boxCurrentAssessment') || 'default';
const IDENT_KEY = 'iam10boxAssessmentIdentification';
function getIdentification(){ try { return JSON.parse(localStorage.getItem(IDENT_KEY) || '{}'); } catch(e){ return {}; } }
function setIdentification(data){ localStorage.setItem(IDENT_KEY, JSON.stringify(data || {})); }

function responseKey(subjectNumber){ return `iam10box_subject${subjectNumber}Responses`; }
function qKey(subjectNumber){ return `iam10box_subject${subjectNumber}Questions`; }

function initialiseNav(){
  const left = document.getElementById('leftNav');
  const mob = document.getElementById('mobileSubjects');
  [left,mob].forEach(el=>{ if(el) el.innerHTML=''; });
  const idBtn = document.createElement('button');
  idBtn.dataset.subject = 'identification';
  idBtn.innerHTML = `<strong>Assessment Identification</strong><span class="sub">Client, site, auditor and contact details</span>`;
  idBtn.onclick = () => loadIdentificationPage();
  left?.appendChild(idBtn);
  const idMob = document.createElement('button');
  idMob.textContent = 'Identification';
  idMob.onclick = () => loadIdentificationPage();
  mob?.appendChild(idMob);

  const spiderBtn = document.createElement('button');
  spiderBtn.dataset.subject = 'spider';
  spiderBtn.innerHTML = `<strong>Capability Spider Chart</strong><span class="sub">7 IAM capability radar</span>`;
  spiderBtn.onclick = () => window.open('subject_maturity_spider.html', '_self');
  left?.appendChild(spiderBtn);
  const spiderMob = document.createElement('button');
  spiderMob.textContent = 'Capability Spider';
  spiderMob.onclick = () => window.open('subject_maturity_spider.html', '_self');
  mob?.appendChild(spiderMob);

  const elementSpiderBtn = document.createElement('button');
  elementSpiderBtn.dataset.subject = 'element-spider';
  elementSpiderBtn.innerHTML = `<strong>Detailed Element Spider</strong><span class="sub">IAM 10-Box mapped elements plus lowest element table</span>`;
  elementSpiderBtn.onclick = () => window.open('subject_maturity_element_spider.html', '_self');
  left?.appendChild(elementSpiderBtn);
  const elementMob = document.createElement('button');
  elementMob.textContent = 'Element Spider';
  elementMob.onclick = () => window.open('subject_maturity_element_spider.html', '_self');
  mob?.appendChild(elementMob);

  const amipBtn = document.createElement('button');
  amipBtn.dataset.subject = 'amip';
  amipBtn.innerHTML = `<strong>Generate AMIP</strong><span class="sub">Auto-build 6 month improvement plan</span>`;
  amipBtn.onclick = () => window.open('amip_improvement_plan.html', '_self');
  left?.appendChild(amipBtn);
  const amipMob = document.createElement('button');
  amipMob.textContent = 'AMIP';
  amipMob.onclick = () => window.open('amip_improvement_plan.html', '_self');
  mob?.appendChild(amipMob);

  SUBJECTS.forEach(s=>{
    const btn = document.createElement('button');
    btn.dataset.subject = s.id;
    btn.innerHTML = `<strong>${s.id}. ${s.name}</strong><span class="sub">IAM 10-Box Capability</span>`;
    btn.onclick = () => loadSubject(s.id);
    left?.appendChild(btn);
    const mb = document.createElement('button');
    mb.textContent = `${s.id}. ${s.name}`;
    mb.onclick = () => loadSubject(s.id);
    mob?.appendChild(mb);
  });

  const iamBtn = document.createElement('button');
  iamBtn.dataset.subject = 'iam-framework';
  iamBtn.innerHTML = `<strong>IAM 10-Box Framework</strong><span class="sub">Capability model and references</span>`;
  iamBtn.onclick = () => window.open('iam_10box_framework.html','_self');
  left?.appendChild(iamBtn);
  const iamMob = document.createElement('button');
  iamMob.textContent = 'IAM 10-Box';
  iamMob.onclick = () => window.open('iam_10box_framework.html','_self');
  mob?.appendChild(iamMob);

  const divider = document.createElement('div');
  divider.className = 'nav-divider';
  divider.textContent = 'IAM / GFMAM Knowledge Hub';
  left?.appendChild(divider);
  const refBtn = document.createElement('button');
  refBtn.dataset.subject = 'references';
  refBtn.innerHTML = `<strong>GFMAM Reference Library</strong><span class="sub">Official web links and uploaded document list</span>`;
  refBtn.onclick = () => window.open('gfmam_reference_library.html','_self');
  left?.appendChild(refBtn);
  const glossaryBtn = document.createElement('button');
  glossaryBtn.dataset.subject = 'glossary';
  glossaryBtn.innerHTML = `<strong>Glossary & Definitions</strong><span class="sub">Asset management terms used in the tool</span>`;
  glossaryBtn.onclick = () => window.open('glossary_definitions.html','_self');
  left?.appendChild(glossaryBtn);

  const refMob = document.createElement('button');
  refMob.textContent = 'References';
  refMob.onclick = () => window.open('gfmam_reference_library.html','_self');
  mob?.appendChild(refMob);
  const glossMob = document.createElement('button');
  glossMob.textContent = 'Glossary';
  glossMob.onclick = () => window.open('glossary_definitions.html','_self');
  mob?.appendChild(glossMob);
}

async function loadSubject(subjectNumber) {
  currentSubject = Number(subjectNumber);
  const subject = SUBJECTS.find(s => s.id === currentSubject) || SUBJECTS[0];
  const container = document.getElementById('main-content');
  container.innerHTML = '<p>Loading assessment questions...</p>';

  const res = await fetch(subject.file);
  const questions = await res.json();
  localStorage.setItem(qKey(currentSubject), JSON.stringify(questions));

  let responses = JSON.parse(localStorage.getItem(responseKey(currentSubject))) || [];
  if (responses.length !== questions.length) {
    const old = responses;
    responses = questions.map((q, idx) => {
      const match = old.find(r => r.element === q.element && r.question === q.question) || old[idx] || {};
      return { element:q.element, theme:q.theme || '', question:q.question, rating:match.rating || '', ratingDescription:match.ratingDescription || '', notes:match.notes || '' };
    });
    localStorage.setItem(responseKey(currentSubject), JSON.stringify(responses));
  }

  container.innerHTML = '';
  const heading = document.createElement('div');
  heading.className = 'subject-heading';
  heading.innerHTML = `<div><h2>${currentSubject}. ${subject.name}</h2><p>Assess maturity using the IAM Anatomy 10-Box capability structure, with GFMAM elements re-organised into capability-based assessment areas. Open one question at a time, score evidence, and capture audit notes.</p></div><div id="completion-tracker" class="completion-box">Completion: 0%</div>`;
  container.appendChild(heading);

  questions.forEach((q, idx) => {
    const wrapper = document.createElement('div');
    wrapper.className = 'question-block';
    wrapper.dataset.index = idx;
    const theme = q.theme ? `<span class="theme">${escapeHtml(q.theme)}</span>` : '';
    wrapper.innerHTML = `<div class="question-header">
<div>${theme}<div class="question-title"><span class="subject-element-prefix">${currentSubject}. ${escapeHtml(subject.name)} / ${escapeHtml(q.element)}</span><br>${escapeHtml(q.question)}</div>${q.ratingBasis ? `<div class="rating-basis">${escapeHtml(q.ratingBasis)}</div>` : ''}</div>
<div class="question-toggle">+</div>
</div><div class="question-content"></div>`;
    const content = wrapper.querySelector('.question-content');
    wrapper.querySelector('.question-header').addEventListener('click', ()=>{
      document.querySelectorAll('.question-block').forEach(block=>{
        if(block!==wrapper){block.classList.remove('active'); const tg=block.querySelector('.question-toggle'); if(tg) tg.textContent='+';}
      });
      wrapper.classList.toggle('active');
      wrapper.querySelector('.question-toggle').textContent = wrapper.classList.contains('active') ? '−' : '+';
    });
    q.options.forEach((option, i) => {
      const label = document.createElement('label');
      label.className = 'option-row';
      const input = document.createElement('input');
      input.type = 'radio';
      input.name = `rating-${idx}`;
      input.value = i + 1;
      input.setAttribute('data-description', option);
      if (responses[idx]?.rating == i + 1) input.checked = true;
      input.addEventListener('change', () => saveResponse(idx));
      label.appendChild(input);
      const span = document.createElement('span');
      span.className = 'option-text';
      const parts = String(option).split(': ');
      const head = parts.shift() || '';
      const rest = parts.join(': ');
      span.innerHTML = `<span class="rating-badge">${escapeHtml(head)}</span><span class="rating-desc">${escapeHtml(rest)}</span>`;
      label.appendChild(span);
      content.appendChild(label);
    });
    const notes = document.createElement('textarea');
    notes.id = `notes-${idx}`;
    notes.value = responses[idx]?.notes || '';
    notes.placeholder = 'Enter evidence, observations, artefact references, gaps, actions or interview notes...';
    notes.addEventListener('input', () => saveResponse(idx));
    content.appendChild(notes);
    container.appendChild(wrapper);
  });

  const buttonGroup = document.createElement('div');
  buttonGroup.className = 'button-row';
  buttonGroup.innerHTML = `<button class="submit-btn" id="exportCsvBtn">Export Subject Responses as CSV</button><button class="submit-btn danger" id="clearBtn">Clear This Subject</button>`;
  container.appendChild(buttonGroup);
  document.getElementById('exportCsvBtn').onclick = exportCSV;
  document.getElementById('clearBtn').onclick = clearResponses;

  const chartContainer = document.createElement('div');
  chartContainer.id = 'barChartContainer';
  chartContainer.innerHTML = '<canvas id="barChart"></canvas>';
  container.appendChild(chartContainer);
  const avgDisplay = document.createElement('div'); avgDisplay.className = 'average-display'; avgDisplay.id = 'averageRatingDisplay'; container.appendChild(avgDisplay);

  document.querySelectorAll('#leftNav button').forEach(btn=>btn.classList.toggle('active', Number(btn.dataset.subject) === currentSubject));
  renderBarChart(); updateAllTrackers();

  function saveResponse(idx) {
    const ratingInput = document.querySelector(`input[name='rating-${idx}']:checked`);
    responses[idx].rating = ratingInput ? ratingInput.value : '';
    responses[idx].ratingDescription = ratingInput ? ratingInput.getAttribute('data-description') : '';
    responses[idx].notes = document.getElementById(`notes-${idx}`).value;
    localStorage.setItem(responseKey(currentSubject), JSON.stringify(responses));
    renderBarChart(); updateAllTrackers();
  }
  function clearResponses(){ if(confirm('Clear all responses for this subject?')){ localStorage.removeItem(responseKey(currentSubject)); loadSubject(currentSubject); } }
  function exportCSV(){
    const headers = ['Element','Theme','Question','Answer (1-5)','Rating Description','Evidence / Notes'];
    const rows = [headers.join(',')].concat(responses.map(r => [r.element,r.theme || '',r.question,r.rating,r.ratingDescription,r.notes].map(csv).join(',')));
    const blob = new Blob([rows.join('\n')], {type:'text/csv'});
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `AM24Seven_Subject_${currentSubject}_Responses.csv`; a.click();
  }
  function renderBarChart(){
    const answered = responses.filter(r => r.rating).length;
    const total = responses.length || 1;
    document.getElementById('completion-tracker').textContent = `Completion: ${answered}/${responses.length} (${Math.round(answered/total*100)}%)`;
    const avg = responses.reduce((sum,r)=>sum + Number(r.rating || 0),0) / total;
    document.getElementById('averageRatingDisplay').innerHTML = `<strong>Average Maturity Rating:</strong> ${avg.toFixed(2)} / 5 &nbsp; | &nbsp; <strong>Questions Answered:</strong> ${answered}/${responses.length}`;
    const canvas = document.getElementById('barChart'); if(!canvas || typeof Chart === 'undefined') return;
    const existing = Chart.getChart('barChart'); if(existing) existing.destroy();
    new Chart(canvas.getContext('2d'), { type:'bar', data:{ labels:responses.map((_,i)=>`Q${i+1}`), datasets:[{ label:'Maturity Rating', data:responses.map(r=>Number(r.rating || 0)), backgroundColor:'rgba(20,184,166,.35)', borderColor:'#0f766e', borderWidth:1 }]}, options:{responsive:true, maintainAspectRatio:false, plugins:{legend:{display:false}, tooltip:{callbacks:{title:(ctx)=>responses[ctx[0].dataIndex]?.question || '', label:(ctx)=>`Rating: ${ctx.raw}`}}}, scales:{y:{min:0,max:5,ticks:{stepSize:1}}}} });
  }
}

function csv(v){ return `"${String(v ?? '').replace(/"/g,'""')}"`; }
function escapeHtml(s){ return String(s ?? '').replace(/[&<>"]/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m])); }


function loadIdentificationPage(){
  currentSubject = 0;
  const container = document.getElementById('main-content');
  const data = getIdentification();
  const fields = [
    ['assessmentName','Assessment Name'],['clientName','Client / Organisation'],['companyName','Company Name'],['site','Site / Location'],['department','Department / Asset Portfolio'],['auditor','Lead Auditor / Assessor'],['auditorRole','Auditor Role'],['phone','Phone Number'],['email','Email'],['assessmentDate','Assessment Date'],['scope','Assessment Scope'],['notes','General Notes']
  ];
  container.innerHTML = `
    <div class="subject-heading"><div><h2>Assessment Identification</h2><p>Capture the details used on the professional PDF summary report.</p></div><div class="completion-box">Report Metadata</div></div>
    <div class="id-card"><div class="id-grid">
      ${fields.map(([id,label]) => id === 'notes' || id === 'scope'
        ? `<label class="wide"><span>${label}</span><textarea id="id_${id}" rows="3">${escapeHtml(data[id] || '')}</textarea></label>`
        : `<label><span>${label}</span><input id="id_${id}" type="${id==='email'?'email':id==='assessmentDate'?'date':'text'}" value="${escapeHtml(data[id] || '')}" /></label>`).join('')}
    </div>
    <div class="button-row"><button class="submit-btn" id="saveIdentityBtn">Save Identification</button><button class="submit-btn" id="openReportBtn">Open Summary Report</button></div>
    <p class="small-note">These details are stored in this browser only and are included in the exported PDF report.</p></div>`;
  document.querySelectorAll('#leftNav button').forEach(btn=>btn.classList.toggle('active', btn.dataset.subject === 'identification'));
  document.getElementById('saveIdentityBtn').onclick = () => {
    const out = {}; fields.forEach(([id]) => { out[id] = document.getElementById('id_' + id).value.trim(); });
    setIdentification(out);
    if(out.assessmentName){ assessmentName = out.assessmentName; localStorage.setItem('iam10boxCurrentAssessment', assessmentName); }
    updateAllTrackers(); alert('Identification details saved.');
  };
  document.getElementById('openReportBtn').onclick = () => window.open('summary_report.html','_blank','noopener');
}

function exportPdfReport(){
  const w = window.open('summary_report.html?autopdf=1','_blank','noopener');
  if(!w) alert('Allow popups for this site to generate the PDF report.');
}

function getReportScores(){
  const labels = SUBJECTS.map(s=>s.name);
  const values = SUBJECTS.map(s=>{
    const data = JSON.parse(localStorage.getItem(responseKey(s.id)) || '[]');
    const answered = data.filter(r=>r.rating).length;
    const sum = data.reduce((a,r)=>a+Number(r.rating||0),0);
    return answered ? Number((sum/answered).toFixed(2)) : 0;
  });
  return { labels, values };
}

window.addEventListener('message', function(ev){
  if(!ev.data || ev.data.type !== 'sm:getScores') return;
  try { ev.source.postMessage({ type:'sm:scores', payload:getReportScores() }, '*'); } catch(e){}
});

function updateAllTrackers(){
  const tracker = document.getElementById('trackerList'); if(tracker) tracker.innerHTML = '';
  let answeredAll = 0, totalAll = 0;
  SUBJECTS.forEach(s => {
    const data = JSON.parse(localStorage.getItem(responseKey(s.id))) || [];
    const answered = data.filter(r=>r.rating).length; const total = data.length;
    answeredAll += answered; totalAll += total;
    const pct = total ? Math.round(answered/total*100) : 0;
    if(tracker){
      const row = document.createElement('div'); row.className='tracker-row';
      row.innerHTML = `<strong><span>${s.id}. ${s.name}</span><span>${pct}%</span></strong><div class="progress"><div style="width:${pct}%"></div></div>`;
      tracker.appendChild(row);
    }
  });
  const overall = totalAll ? Math.round(answeredAll/totalAll*100) : 0;
  document.getElementById('overallFill').style.width = overall + '%';
  document.getElementById('overallPct').textContent = overall + '%';
  document.getElementById('assessmentLabel').textContent = 'Assessment: ' + assessmentName;
  renderSavedAssessmentList();
}

async function saveBlobToUser(blob, suggestedName){
  if(window.showSaveFilePicker){
    try{
      const handle = await window.showSaveFilePicker({suggestedName, types:[{description:'AM24Seven Assessment JSON', accept:{'application/json':['.json']}}]});
      const writable = await handle.createWritable();
      await writable.write(blob);
      await writable.close();
      return;
    }catch(e){ if(e && e.name === 'AbortError') return; }
  }
  const a=document.createElement('a');
  a.href=URL.createObjectURL(blob);
  a.download=suggestedName;
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
function buildAssessmentPack(name){
  const pack = {type:'AM24Seven-IAM10BOX-Assessment', version:'10BOX_REV8', name:name||assessmentName||'default', saved:new Date().toISOString(), identification:getIdentification(), subjects:{}};
  SUBJECTS.forEach(s => { pack.subjects[s.id] = JSON.parse(localStorage.getItem(responseKey(s.id)) || '[]'); });
  return pack;
}
function applyAssessmentPack(pack){
  if(!pack || !pack.subjects){ alert('Selected file is not a valid AM24Seven assessment file.'); return; }
  SUBJECTS.forEach(s => { localStorage.setItem(responseKey(s.id), JSON.stringify(pack.subjects?.[s.id] || [])); });
  if(pack.identification) setIdentification(pack.identification);
  assessmentName = (pack.name || pack.identification?.assessmentName || 'imported').trim();
  localStorage.setItem('iam10boxCurrentAssessment', assessmentName);
  localStorage.setItem('iam10boxSaved_' + assessmentName, JSON.stringify(pack));
  loadSubject(currentSubject || 1);
  updateAllTrackers();
}
async function openAssessmentFile(){
  if(window.showOpenFilePicker){
    try{
      const [handle] = await window.showOpenFilePicker({types:[{description:'AM24Seven Assessment JSON', accept:{'application/json':['.json']}}], multiple:false});
      const file = await handle.getFile();
      applyAssessmentPack(JSON.parse(await file.text()));
      return;
    }catch(e){ if(e && e.name === 'AbortError') return; }
  }
  let input=document.getElementById('assessmentFileInput');
  if(!input){
    input=document.createElement('input'); input.type='file'; input.accept='application/json,.json'; input.id='assessmentFileInput'; input.style.display='none';
    input.onchange=async()=>{const f=input.files&&input.files[0]; if(!f)return; try{applyAssessmentPack(JSON.parse(await f.text()));}catch(e){alert('Could not read assessment file.');} input.value='';};
    document.body.appendChild(input);
  }
  input.click();
}

async function saveAssessment(){
  const name = prompt('Save assessment as:', assessmentName || 'default'); if(!name) return;
  assessmentName = name.trim(); localStorage.setItem('iam10boxCurrentAssessment', assessmentName);
  const pack = buildAssessmentPack(assessmentName);
  localStorage.setItem('iam10boxSaved_' + assessmentName, JSON.stringify(pack));
  updateAllTrackers();
  const safeName = assessmentName.replace(/[^a-z0-9_-]+/gi,'_');
  await saveBlobToUser(new Blob([JSON.stringify(pack,null,2)], {type:'application/json'}), `AM24Seven_${safeName}_Assessment.json`);
}
function loadAssessmentByName(name){
  const pack = JSON.parse(localStorage.getItem('iam10boxSaved_' + name) || 'null'); if(!pack) return;
  SUBJECTS.forEach(s => { localStorage.setItem(responseKey(s.id), JSON.stringify(pack.subjects?.[s.id] || [])); });
  assessmentName = name; localStorage.setItem('iam10boxCurrentAssessment', assessmentName); loadSubject(currentSubject); updateAllTrackers();
}
function loadAssessment(){
  openAssessmentFile();
}
function newAssessment(){
  if(!confirm('Start a new blank assessment? Current unsaved responses will be cleared from the active browser session.')) return;
  SUBJECTS.forEach(s=>localStorage.removeItem(responseKey(s.id))); assessmentName='default'; localStorage.setItem('iam10boxCurrentAssessment', assessmentName); loadSubject(1);
}
function renderSavedAssessmentList(){
  const box = document.getElementById('savedAssessmentList'); if(!box) return; box.innerHTML='';
  Object.keys(localStorage).filter(k=>k.startsWith('iam10boxSaved_')).map(k=>k.replace('iam10boxSaved_','')).forEach(name=>{ const b=document.createElement('button'); b.textContent=name; b.onclick=()=>loadAssessmentByName(name); box.appendChild(b); });
}

document.addEventListener('DOMContentLoaded', ()=>{
  initialiseNav();
  const spiderTop = document.getElementById('btnSpiderChart'); if(spiderTop) spiderTop.onclick = () => window.open('subject_maturity_spider.html', '_self');
  const elementTop = document.getElementById('btnElementSpider'); if(elementTop) elementTop.onclick = () => window.open('subject_maturity_element_spider.html', '_self');
  document.getElementById('btnSummaryReport').onclick = () => window.open('summary_report.html', '_blank', 'noopener');
  const amipTop = document.getElementById('btnAMIP'); if(amipTop) amipTop.onclick = () => window.open('amip_improvement_plan.html', '_self');
  const pdfBtn = document.getElementById('btnExportPdfReport'); if(pdfBtn) pdfBtn.onclick = exportPdfReport;
  document.getElementById('btnBackSite').onclick = () => window.open('https://asset-academy.com','_blank','noopener');
  document.getElementById('btnSaveAssessment').onclick = saveAssessment;
  document.getElementById('btnLoadAssessment').onclick = loadAssessment;
  document.getElementById('btnNewAssessment').onclick = newAssessment;
  loadSubject(1);
});


function launchUserGuide(){
  let popup=document.getElementById('guidePopup');
  if(!popup){
    popup=document.createElement('div');
    popup.id='guidePopup';
    popup.className='guide-popup open';
    popup.innerHTML=`<div class="guide-header"><div><strong>AM24Seven User Guide</strong><div style="font-size:12px;opacity:.85">Interactive guide for the IAM 10-Box Asset Management Maturity Assessment</div></div><button class="guide-close" onclick="document.getElementById('guidePopup').classList.remove('open')">Close</button></div>
    <div class="guide-body">
    <div class="guide-grid">
      <div class="guide-card"><h4>Getting Started</h4><ul><li>Select an IAM 10-Box capability from the left navigation.</li><li>Open one assessment element at a time.</li><li>Select maturity ratings from 1–5.</li><li>Add evidence notes and references.</li></ul></div>
      <div class="guide-card"><h4>Accordion Assessment Logic</h4><ul><li>All questions start closed for easier navigation.</li><li>Opening a new element automatically closes the previous one.</li><li>This improves focus and screen utilisation.</li><li>Evidence notes remain saved automatically.</li></ul></div>
      <div class="guide-card"><h4>Assessment Workflow</h4><ul><li>Complete subject groups sequentially.</li><li>Review spider charts and summary reports.</li><li>Generate the AMIP improvement plan.</li><li>Export reports for governance reviews.</li></ul></div>
      <div class="guide-card"><h4>Maturity Guidance</h4><ul><li>1 = Reactive and inconsistent.</li><li>3 = Defined and repeatable.</li><li>5 = Optimised and value-led.</li><li>Use evidence-based scoring aligned to ISO 55001, IAM Anatomy and GFMAM principles.</li></ul></div>
      <div class="guide-card"><h4>Navigation & Controls</h4><ul><li>Top navigation provides reporting and save functions.</li><li>The right panel tracks completion status.</li><li>Saved assessments are retained in browser storage.</li><li>Use Load and Save regularly during workshops.</li></ul></div>
      <div class="guide-card"><h4>Founder Intent</h4><ul><li>This IAM 10-Box tool is designed to make asset management maturity practical.</li><li>It combines governance, evidence and operational reality.</li><li>The objective is actionable improvement planning.</li><li>Use the outputs to drive capability uplift and value realisation.</li></ul></div>
    </div></div>`;
    document.body.appendChild(popup);
  }
  popup.classList.add('open');
}

document.addEventListener('DOMContentLoaded',()=>{
 const left=document.querySelector('.left-panel');
 if(left && !document.getElementById('guideLaunchBtn')){
   const btn=document.createElement('button');
   btn.id='guideLaunchBtn';
   btn.className='guide-launch';
   btn.textContent='📘 USER GUIDE';
   btn.onclick=launchUserGuide;
   left.appendChild(btn);
 }
});
