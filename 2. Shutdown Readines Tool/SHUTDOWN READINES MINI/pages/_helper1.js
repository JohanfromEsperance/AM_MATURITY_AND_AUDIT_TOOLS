<script type="text/plain" data-filename="pages/_helper.js">(function(){
const CAT_KEY = (parent && parent.__ACTIVE_CATEGORY_KEY) || 'management';
function getWeight(input){ return Number(input.getAttribute('data-weight') || 1); }
function getConfidence(input){ return Number(input.getAttribute('data-confidence') || 1); }
function getEvidence(input){ const n = input.name; const ev = document.querySelector(`[name="${n}_evidence"]`); return ev ? !!ev.checked : false; }
function getComment(input){ const ta = document.querySelector(`textarea[name="${input.name}_c"]`); return ta ? ta.value : ''; }
function collect(){
const qs = {};
const radios = Array.from(document.querySelectorAll('input[type="radio"][name][value]'));
const names = [...new Set(radios.map(r=>r.name))];
names.forEach(n=>{
const chosen = document.querySelector(`input[type="radio"][name="${CSS.escape(n)}"]:checked`);
const score = chosen ? Number(chosen.value) : 0;
const metaFrom = chosen || document.querySelector(`input[type="radio"][name="${CSS.escape(n)}"][value="3"]`) || radios.find(r=>r.name===n);
const weight = metaFrom ? getWeight(metaFrom) : 1;
const conf = metaFrom ? getConfidence(metaFrom) : 1;
const evidence = getEvidence(metaFrom || {name:n});
const comment = getComment({name:n});
qs[n] = { score, weight, confidence: conf, evidence, comment };
});
try{
parent.results = parent.results || {}; parent.results[CAT_KEY] = { questions: qs, lastUpdated: Date.now() };
parent.localStorage && parent.localStorage.setItem && parent.localStorage.setItem('sr_results_v2', JSON.stringify(parent.results));
const vals = Object.values(qs).map(x=>x.score).filter(v=>v>0);
const avg = vals.length ? vals.reduce((a,b)=>a+b,0)/vals.length : 0;
parent.reportCategoryScore && parent.reportCategoryScore(CAT_KEY, avg, 5);
parent.renderOverall && parent.renderOverall();
}catch(e){}
}
document.addEventListener('change', e=>{ if(e.target.matches('input[type="radio"], textarea, input[type="checkbox"][name$="_evidence"]')) collect(); });
collect();
})();</script>