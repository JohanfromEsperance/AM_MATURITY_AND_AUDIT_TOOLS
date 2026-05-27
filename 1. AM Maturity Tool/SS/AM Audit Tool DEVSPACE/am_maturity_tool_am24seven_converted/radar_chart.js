
function loadRadarChart() {
  const elementRatings = {};  // { "1.1": [3, 4, 2], "1.2": [5, 3], ... }

  for (let i = 1; i <= 7; i++) {
    const data = JSON.parse(localStorage.getItem(`subject${i}Responses`)) || [];
    data.forEach(item => {
      const key = item.element || "";
      const rating = parseInt(item.rating || 0);
      if (key && !isNaN(rating)) {
        if (!elementRatings[key]) {
          elementRatings[key] = [];
        }
        elementRatings[key].push(rating);
      }
    });
  }

  const labels = Object.keys(elementRatings);
  const data = labels.map(label => {
    const ratings = elementRatings[label];
    const avg = ratings.reduce((a, b) => a + b, 0) / ratings.length;
    return avg.toFixed(2);
  });

  const ctx = document.getElementById('radarChart').getContext('2d');
  if (window.radarInstance) {
    window.radarInstance.destroy();
  }

  window.radarInstance = new Chart(ctx, {
    type: 'radar',
    data: {
      labels: labels,
      datasets: [{
        label: "Average Rating by Element",
        data: data,
        fill: true,
        backgroundColor: "rgba(0, 102, 204, 0.2)",
        borderColor: "#003366",
        pointBackgroundColor: "#003366"
      }]
    },
    options: {
      responsive: true,
      scales: {
        r: {
          angleLines: { display: true },
          suggestedMin: 0,
          suggestedMax: 5
        }
      },
      plugins: {
        legend: { display: true },
        tooltip: {
          callbacks: {
            label: function(context) {
              return `Average Rating: ${context.raw}`;
            }
          }
        }
      }
    }
  });
}
