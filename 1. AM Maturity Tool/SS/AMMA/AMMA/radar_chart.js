const REPORT_SUBJECTS = [
  'Context & Stakeholders','Governance','Asset Management Planning','Leadership and People','Data and Information','Delivery','Value Realization'
];
function loadRadarChart() {
  const elementRatings = {};
  for (let i = 1; i <= 7; i++) {
    const data = JSON.parse(localStorage.getItem(`subject${i}Responses`)) || [];
    data.forEach(item => {
      const key = item.element || '';
      const rating = parseInt(item.rating || 0, 10);
      if (key && rating > 0) {
        if (!elementRatings[key]) elementRatings[key] = [];
        elementRatings[key].push(rating);
      }
    });
  }
  const labels = Object.keys(elementRatings);
  const data = labels.map(label => {
    const ratings = elementRatings[label];
    return (ratings.reduce((a,b)=>a+b,0) / ratings.length).toFixed(2);
  });
  const ctx = document.getElementById('radarChart').getContext('2d');
  if (window.radarInstance) window.radarInstance.destroy();
  window.radarInstance = new Chart(ctx, {
    type: 'radar',
    data: { labels, datasets: [{ label: 'Average Rating by GFMAM Ed.3 Element', data, fill: true, backgroundColor: 'rgba(20,184,166,0.20)', borderColor: '#0f766e', pointBackgroundColor: '#0f766e' }] },
    options: { responsive: true, scales: { r: { suggestedMin: 0, suggestedMax: 5, ticks: { stepSize: 1 } } }, plugins: { legend: { display: true }, tooltip: { callbacks: { label: c => `Average Rating: ${c.raw}` } } } }
  });
}
