<!-- _helper.js -->
<script>
/* === Shutdown Readiness: shared state for Spider & UI === */
const SR_LABELS = [
  "Management Questionnaire","Safety","SOW","Timeline",
  "Engineering / Projects","HR / ER","Supply / Spares","Cost Control",
  "Quality","Logistics","Contractor management","Commissioning"
];

// Name -> index map (if your pages pass a string key)
const SR_INDEX = {
  "management":1, "safety":2, "sow":3, "timeline":4,
  "engineering":5, "hr":6, "hr / er":6, "supply":7, "spares":7, "supply / spares":7,
  "cost":8, "cost control":8, "estimating":8,
  "quality":9, "risk":9, "quality / risk":9,
  "logistics":10, "logistics / resources":10,
  "contractor":11, "contractor management":11,
  "commissioning":12
};

// Initialise persisted scores
window.SR_SCORES = (function(){
  try { return JSON.parse(localStorage.getItem('sr_spider')) || {labels: SR_LABELS, values: Array(12).fill(0)}; }
  catch { return {labels: SR_LABELS, values: Array(12).fill(0)}; }
})();

function persistSpider() {
  try { localStorage.setItem('sr_spider', JSON.stringify(window.SR_SCORES)); } catch {}
}

// Helper: coerce key to 1..12 index
function toIndex(key){
  if (typeof key === 'number') return Math.min(12, Math.max(1, key|0));
  if (!key) return 0;
  const norm = String(key).trim().toLowerCase();
  return SR_INDEX[norm] || 0;
}

/* === Your existing progress UI hooks (update RH bar, top bar, etc.) ===
   Replace the contents of these with your existing logic if you already have them.
   Keep the spider lines intact. */

window.reportCategoryScore = function(keyOrIndex, avg, max){
  // 1) Update local spider store (0..5)
  const idx = toIndex(keyOrIndex);
  const val = Math.max(0, Math.min(5, Number(avg) || 0));
  if (idx >= 1) {
    window.SR_SCORES.values[idx - 1] = Number(val.toFixed(2));
    persistSpider();
  }

  // 2) Update your RH stacked bar for this category (example DOM; adapt IDs as needed)
  // Expect an element like: <div id="catbar-1"><div class="fill"></div><span class="val"></span></div>
  const bar = document.querySelector(`#catbar-${idx} .fill`);
  const label = document.querySelector(`#catbar-${idx} .val`);
  if (bar) bar.style.width = `${(val/5)*100}%`;
  if (label) label.textContent = `${val.toFixed(1)}/5`;

  // 3) Recompute overall progress bar (simple average of nonzero)
  const vals = window.SR_SCORES.values;
  const used = vals.filter(v => v > 0);
  const overall = used.length ? used.reduce((a,b)=>a+b,0)/(used.length*5) : 0;
  const pct = Math.round(overall*100);
  const topFill = document.querySelector('#overall-progress .fill');
  const topVal  = document.querySelector('#overall-progress .val');
  if (topFill) topFill.style.width = `${pct}%`;
  if (topVal) topVal.textContent = `${pct}%`;
};

/* Optional: if pages call parent.reportCategoryScore('management', 3.6, 5) */
window.recordSpiderScore = function(index1to12, avg){
  window.reportCategoryScore(index1to12, avg, 5);
};
</script>
