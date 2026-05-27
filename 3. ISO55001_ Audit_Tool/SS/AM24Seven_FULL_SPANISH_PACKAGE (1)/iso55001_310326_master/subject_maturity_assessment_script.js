const SUBJECTS = [
  { id:1, name:'Cláusula 4 Contexto de la Organización', file:'subject_maturity_assessment_subject1_combined_questions.json' },
  { id:2, name:'Cláusula 5 Liderazgo', file:'subject_maturity_assessment_subject2_combined_questions.json' },
  { id:3, name:'Cláusula 6 Planificación', file:'subject_maturity_assessment_subject3_combined_questions.json' },
  { id:4, name:'Cláusula 7 Soporte', file:'subject_maturity_assessment_subject4_combined_questions.json' },
  { id:5, name:'Cláusula 8 Operación', file:'subject_maturity_assessment_subject5_combined_questions.json' },
  { id:6, name:'Cláusula 9 Evaluación del Desempeño', file:'subject_maturity_assessment_subject6_combined_questions.json' },
  { id:7, name:'Cláusula 10 Mejora', file:'subject_maturity_assessment_subject7_combined_questions.json' }
];
let currentSubject = 1;
let assessmentName = localStorage.getItem('ammaCurrentAssessment') || 'default';
const IDENT_KEY = 'ammaAssessmentIdentification';
function getIdentification(){ try { return JSON.parse(localStorage.getItem(IDENT_KEY) || '{}'); } catch(e){ return {}; } }
function setIdentification(data){ localStorage.setItem(IDENT_KEY, JSON.stringify(data || {})); }

function responseKey(subjectNumber){ return `subject${subjectNumber}Responses`; }
function qKey(subjectNumber){ return `subject${subjectNumber}Preguntas`; }

function initialiseNav(){
  const left = document.getElementById('leftNav');
  const mob = document.getElementById('mobileSubjects');
  [left,mob].forEach(el=>{ if(el) el.innerHTML=''; });
  const idBtn = document.createElement('button');
  idBtn.dataset.subject = 'identification';
  idBtn.innerHTML = `<strong>Identificación de la Evaluación</strong><span class="sub">Cliente, sitio, auditor y datos de contacto</span>`;
  idBtn.onclick = () => loadIdentificationPage();
  left?.appendChild(idBtn);
  const idMob = document.createElement('button');
  idMob.textContent = 'Identification';
  idMob.onclick = () => loadIdentificationPage();
  mob?.appendChild(idMob);

  const spiderBtn = document.createElement('button');
  spiderBtn.dataset.subject = 'spider';
  spiderBtn.innerHTML = `<strong>Gráfico Radar de Sujetos</strong><span class="sub">7 GFMAM subject group radar</span>`;
  spiderBtn.onclick = () => window.open('subject_maturity_spider.html', '_self');
  left?.appendChild(spiderBtn);
  const spiderMob = document.createElement('button');
  spiderMob.textContent = 'Radar de Sujetos';
  spiderMob.onclick = () => window.open('subject_maturity_spider.html', '_self');
  mob?.appendChild(spiderMob);

  const elementSpiderBtn = document.createElement('button');
  elementSpiderBtn.dataset.subject = 'element-spider';
  elementSpiderBtn.innerHTML = `<strong>Gráfico Radar de Elementos</strong><span class="sub">40 GFMAM elements plus lowest element table</span>`;
  elementSpiderBtn.onclick = () => window.open('subject_maturity_element_spider.html', '_self');
  left?.appendChild(elementSpiderBtn);
  const elementMob = document.createElement('button');
  elementMob.textContent = 'Radar de Elementos';
  elementMob.onclick = () => window.open('subject_maturity_element_spider.html', '_self');
  mob?.appendChild(elementMob);

  const amipBtn = document.createElement('button');
  amipBtn.dataset.subject = 'amip';
  amipBtn.innerHTML = `<strong>Generar AMIP</strong><span class="sub">Construcción automática de plan de mejora de 6 meses</span>`;
  amipBtn.onclick = () => window.open('amip_improvement_plan.html', '_self');
  left?.appendChild(amipBtn);
  const amipMob = document.createElement('button');
  amipMob.textContent = 'AMIP';
  amipMob.onclick = () => window.open('amip_improvement_plan.html', '_self');
  mob?.appendChild(amipMob);

  const certBtn = document.createElement('button');
  certBtn.dataset.subject = 'certification-report';
  certBtn.innerHTML = `<strong>Informe de Auditoría de Certificación</strong><span class="sub">C / PC / NC audit outcomes</span>`;
  certBtn.onclick = () => window.open('certification_audit_report.html', '_self');
  left?.appendChild(certBtn);
  const certMob = document.createElement('button');
  certMob.textContent = 'Informe de Certificación';
  certMob.onclick = () => window.open('certification_audit_report.html', '_self');
  mob?.appendChild(certMob);

  SUBJECTS.forEach(s=>{
    const btn = document.createElement('button');
    btn.dataset.subject = s.id;
    btn.innerHTML = `<strong>${s.id}. ${s.name}</strong><span class="sub">ISO 55001:2024 + GFMAM overlay</span>`;
    btn.onclick = () => loadSubject(s.id);
    left?.appendChild(btn);
    const mb = document.createElement('button');
    mb.textContent = `${s.id}. ${s.name}`;
    mb.onclick = () => loadSubject(s.id);
    mob?.appendChild(mb);
  });

  const crossBtn = document.createElement('button');
  crossBtn.dataset.subject = 'crosswalk';
  crossBtn.innerHTML = `<strong>ISO Hybrid Crosswalk</strong><span class="sub">ISO clauses mapped to maturity overlay</span>`;
  crossBtn.onclick = () => window.open('iso55001_hybrid_crosswalk.html','_self');
  left?.appendChild(crossBtn);
  const crossMob = document.createElement('button');
  crossMob.textContent = 'ISO Crosswalk';
  crossMob.onclick = () => window.open('iso55001_hybrid_crosswalk.html','_self');
  mob?.appendChild(crossMob);

  const divider = document.createElement('div');
  divider.className = 'nav-divider';
  divider.textContent = 'GFMAM Knowledge Hub';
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


function closeQuestionBlocks(scope){
  (scope || document).querySelectorAll('.question-block:not(.collapsed)').forEach(block=>{
    block.classList.add('collapsed');
    const head=block.querySelector('.question-header');
    const tog=block.querySelector('.question-toggle');
    if(head) head.setAttribute('aria-expanded','false');
    if(tog) tog.textContent='+';
  });
}

function hookQuestionAccordion(wrapper){
  const head=wrapper.querySelector('.question-header');
  const toggle=wrapper.querySelector('.question-toggle');
  if(!head || head.dataset.accordionReady==='1') return;
  head.dataset.accordionReady='1';
  const run=()=>{
    const wasOpen=!wrapper.classList.contains('collapsed');
    closeQuestionBlocks(document.getElementById('main-content'));
    if(!wasOpen){
      wrapper.classList.remove('collapsed');
      head.setAttribute('aria-expanded','true');
      if(toggle) toggle.textContent='−';
    }
  };
  head.addEventListener('click', run);
  head.addEventListener('keydown', ev=>{
    if(ev.key==='Enter' || ev.key===' '){ ev.preventDefault(); run(); }
  });
}

async function loadSubject(subjectNumber) {
  currentSubject = Number(subjectNumber);
  const subject = SUBJECTS.find(s => s.id === currentSubject) || SUBJECTS[0];
  const container = document.getElementById('main-content');
  container.innerHTML = '<p>Cargaring assessment questions...</p>';

  const res = await fetch(subject.file);
  const questions = await res.json();
  localStorage.setItem(qKey(currentSubject), JSON.stringify(questions));

  let responses = JSON.parse(localStorage.getItem(responseKey(currentSubject))) || [];
  if (responses.length !== questions.length) {
    const old = responses;
    responses = questions.map((q, idx) => {
      const match = old.find(r => r.element === q.element && r.question === q.question) || old[idx] || {};
      return { element:q.element, theme:q.theme || '', question:q.question, rating:match.rating || '', ratingDescription:match.ratingDescription || '', conformance:match.conformance || '', notes:match.notes || '' };
    });
    localStorage.setItem(responseKey(currentSubject), JSON.stringify(responses));
  }

  container.innerHTML = '';
  const heading = document.createElement('div');
  heading.className = 'subject-heading';
  heading.innerHTML = `<div><h2>${currentSubject}. ${subject.name}</h2><p>Assess conformance and maturity using the ISO 55001:2024 clause structure with a GFMAM Ed.3 maturity overlay.</p></div><div id="completion-tracker" class="completion-box">Finalización: 0%</div>`;
  container.appendChild(heading);

  questions.forEach((q, idx) => {
    const wrapper = document.createElement('div');
    wrapper.className = 'question-block collapsed';
    const theme = q.theme ? `<span class="theme">${escapeHtml(q.theme)}</span>` : '';
    wrapper.innerHTML = `<div class="question-header" role="button" tabindex="0" aria-expanded="false">${theme}<div class="question-title"><span class="subject-element-prefix">${currentSubject}. ${escapeHtml(subject.name)} / ${escapeHtml(q.element)}</span><br>${escapeHtml(q.question)}</div><span class="question-toggle">+</span></div>`;
    const body = document.createElement('div');
    body.className = 'question-body';
    if (q.ratingBasis) {
      const basis = document.createElement('div');
      basis.className = 'rating-basis';
      basis.textContent = q.ratingBasis;
      body.appendChild(basis);
    }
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
      body.appendChild(label);
    });
    const confWrap = document.createElement('div');
    confWrap.className = 'conformance-row';
    confWrap.innerHTML = `<label><strong>Certification audit outcome</strong><select id="conformance-${idx}"><option value="">Seleccionar resultado...</option><option value="C" ${responses[idx]?.conformance==='C'?'selected':''}>C - Conforme</option><option value="PC" ${responses[idx]?.conformance==='PC'?'selected':''}>PC - Partial conforming</option><option value="NC" ${responses[idx]?.conformance==='NC'?'selected':''}>NC - Not conforming</option></select></label><span class="conformance-help">Use this for certification-style audit reporting. The 1–5 score remains the maturity overlay.</span>`;
    body.appendChild(confWrap);
    confWrap.querySelector('select').addEventListener('change', () => saveResponse(idx));

    const notes = document.createElement('textarea');
    notes.id = `notes-${idx}`;
    notes.value = responses[idx]?.notes || '';
    notes.placeholder = 'Enter evidence, observations, artefact references, gaps, actions or interview notes...';
    notes.addEventListener('input', () => saveResponse(idx));
    body.appendChild(notes);
    wrapper.appendChild(body);
    hookQuestionAccordion(wrapper);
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
    responses[idx].conformance = document.getElementById(`conformance-${idx}`)?.value || '';
    responses[idx].notes = document.getElementById(`notes-${idx}`).value;
    localStorage.setItem(responseKey(currentSubject), JSON.stringify(responses));
    renderBarChart(); updateAllTrackers();
  }
  function clearResponses(){ if(confirm('Clear all responses for this subject?')){ localStorage.removeItem(responseKey(currentSubject)); loadSubject(currentSubject); } }
  function exportCSV(){
    const headers = ['ISO Cláusula Element','Auditoría Theme','Pregunta','Answer (1-5)','Rating Description','Certification Outcome','Evidencia / Notes'];
    const rows = [headers.join(',')].concat(responses.map(r => [r.element,r.theme || '',r.question,r.rating,r.ratingDescription,r.conformance || '',r.notes].map(csv).join(',')));
    const blob = new Blob([rows.join('\n')], {type:'text/csv'});
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `AM24Seven_ISO55001_Cláusula_${currentSubject}_Responses.csv`; a.click();
  }
  function renderBarChart(){
    const answered = responses.filter(r => r.rating).length;
    const total = responses.length || 1;
    document.getElementById('completion-tracker').textContent = `Finalización: ${answered}/${responses.length} (${Math.round(answered/total*100)}%)`;
    const avg = responses.reduce((sum,r)=>sum + Number(r.rating || 0),0) / total;
    document.getElementById('averageRatingDisplay').innerHTML = `<strong>Average Madurez Rating:</strong> ${avg.toFixed(2)} / 5 &nbsp; | &nbsp; <strong>Preguntas Answered:</strong> ${answered}/${responses.length}`;
    const canvas = document.getElementById('barChart'); if(!canvas || typeof Chart === 'undefined') return;
    const existing = Chart.getChart('barChart'); if(existing) existing.destroy();
    new Chart(canvas.getContext('2d'), { type:'bar', data:{ labels:responses.map((_,i)=>`Q${i+1}`), datasets:[{ label:'Madurez Rating', data:responses.map(r=>Number(r.rating || 0)), backgroundColor:'rgba(20,184,166,.35)', borderColor:'#0f766e', borderWidth:1 }]}, options:{responsive:true, maintainAspectRatio:false, plugins:{legend:{display:false}, tooltip:{callbacks:{title:(ctx)=>responses[ctx[0].dataIndex]?.question || '', label:(ctx)=>`Rating: ${ctx.raw}`}}}, scales:{y:{min:0,max:5,ticks:{stepSize:1}}}} });
  }
}

function csv(v){ return `"${String(v ?? '').replace(/"/g,'""')}"`; }
function escapeHtml(s){ return String(s ?? '').replace(/[&<>"]/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m])); }


function loadIdentificationPage(){
  currentSubject = 0;
  const container = document.getElementById('main-content');
  const data = getIdentification();
  const fields = [
    ['assessmentName','Evaluación Name'],['clientName','Client / Organización'],['companyName','Company Name'],['site','Site / Location'],['department','Department / Asset Portfolio'],['auditor','Lead Auditor / Assessor'],['auditorRole','Auditor Role'],['phone','Phone Number'],['email','Email'],['assessmentDate','Evaluación Date'],['scope','Evaluación Scope'],['notes','General Notes']
  ];
  container.innerHTML = `
    <div class="subject-heading"><div><h2>Identificación de la Evaluación</h2><p>Capture the details used on the professional PDF summary report.</p></div><div class="completion-box">Informe Metadata</div></div>
    <div class="id-card"><div class="id-grid">
      ${fields.map(([id,label]) => id === 'notes' || id === 'scope'
        ? `<label class="wide"><span>${label}</span><textarea id="id_${id}" rows="3">${escapeHtml(data[id] || '')}</textarea></label>`
        : `<label><span>${label}</span><input id="id_${id}" type="${id==='email'?'email':id==='assessmentDate'?'date':'text'}" value="${escapeHtml(data[id] || '')}" /></label>`).join('')}
    </div>
    <div class="button-row"><button class="submit-btn" id="saveIdentityBtn">Guardar Identification</button><button class="submit-btn" id="openReportBtn">Open Summary Informe</button></div>
    <p class="small-note">These details are stored in this browser only and are included in the exported PDF report.</p></div>`;
  document.querySelectorAll('#leftNav button').forEach(btn=>btn.classList.toggle('active', btn.dataset.subject === 'identification'));
  document.getElementById('saveIdentityBtn').onclick = () => {
    const out = {}; fields.forEach(([id]) => { out[id] = document.getElementById('id_' + id).value.trim(); });
    setIdentification(out);
    if(out.assessmentName){ assessmentName = out.assessmentName; localStorage.setItem('ammaCurrentAssessment', assessmentName); }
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
  document.getElementById('assessmentLabel').textContent = 'Evaluación: ' + assessmentName;
  renderGuardardAssessmentList();
}

function saveAssessment(){
  const name = prompt('Guardar assessment as:', assessmentName || 'default'); if(!name) return;
  assessmentName = name.trim(); localStorage.setItem('ammaCurrentAssessment', assessmentName);
  const pack = { saved:new Date().toISOString(), subjects:{} };
  SUBJECTS.forEach(s => { pack.subjects[s.id] = JSON.parse(localStorage.getItem(responseKey(s.id))) || []; });
  localStorage.setItem('ammaGuardard_' + assessmentName, JSON.stringify(pack)); updateAllTrackers();
}
function loadAssessmentByName(name){
  const pack = JSON.parse(localStorage.getItem('ammaGuardard_' + name) || 'null'); if(!pack) return;
  SUBJECTS.forEach(s => { localStorage.setItem(responseKey(s.id), JSON.stringify(pack.subjects?.[s.id] || [])); });
  assessmentName = name; localStorage.setItem('ammaCurrentAssessment', assessmentName); loadSubject(currentSubject); updateAllTrackers();
}
function loadAssessment(){
  const names = Object.keys(localStorage).filter(k=>k.startsWith('ammaGuardard_')).map(k=>k.replace('ammaGuardard_',''));
  if(!names.length){ alert('No saved assessments found.'); return; }
  const name = prompt('Type assessment name to load:\n' + names.join('\n'), names[0]); if(name) loadAssessmentByName(name.trim());
}
function newAssessment(){
  if(!confirm('Start a new blank assessment? Current unsaved responses will be cleared from the active browser session.')) return;
  SUBJECTS.forEach(s=>localStorage.removeItem(responseKey(s.id))); assessmentName='default'; localStorage.setItem('ammaCurrentAssessment', assessmentName); loadSubject(1);
}
function renderGuardardAssessmentList(){
  const box = document.getElementById('savedAssessmentList'); if(!box) return; box.innerHTML='';
  Object.keys(localStorage).filter(k=>k.startsWith('ammaGuardard_')).map(k=>k.replace('ammaGuardard_','')).forEach(name=>{ const b=document.createElement('button'); b.textContent=name; b.onclick=()=>loadAssessmentByName(name); box.appendChild(b); });
}

document.addEventListener('DOMContentCargared', ()=>{
  initialiseNav();
  const spiderTop = document.getElementById('btnSpiderChart'); if(spiderTop) spiderTop.onclick = () => window.open('subject_maturity_spider.html', '_self');
  const elementTop = document.getElementById('btnElementSpider'); if(elementTop) elementTop.onclick = () => window.open('subject_maturity_element_spider.html', '_self');
  document.getElementById('btnSummaryReport').onclick = () => window.open('summary_report.html', '_blank', 'noopener');
  const amipTop = document.getElementById('btnAMIP'); if(amipTop) amipTop.onclick = () => window.open('amip_improvement_plan.html', '_self');
  const certTop = document.getElementById('btnCertificationReport'); if(certTop) certTop.onclick = () => window.open('certification_audit_report.html', '_self');
  const pdfBtn = document.getElementById('btnExportPdfReport'); if(pdfBtn) pdfBtn.onclick = exportPdfReport;
  document.getElementById('btnBackSite').onclick = () => window.open('https://asset-academy.com','_blank','noopener');
  document.getElementById('btnGuardarAssessment').onclick = saveAssessment;
  document.getElementById('btnCargarAssessment').onclick = loadAssessment;
  document.getElementById('btnNuevoAssessment').onclick = newAssessment;
  loadSubject(1);
});
