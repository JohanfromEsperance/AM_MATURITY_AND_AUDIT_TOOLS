
function loadRadarChart() {
  const elementRatings = {};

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
        pointBackgroundColor: "#003366",
        pointBorderColor: "#003366"
      }]
    },
    options: {
      responsive: true,
      scales: {
        r: {
          min: 0,
          max: 5,
          angleLines: { display: true },
          ticks: {
            stepSize: 1
          },
          backgroundColor: (ctx) => {
            const chartArea = ctx.chart.chartArea;
            const radius = ctx.chart.scales.r.drawingArea;
            const centerX = ctx.chart.scales.r.xCenter;
            const centerY = ctx.chart.scales.r.yCenter;

            const gradient = ctx.chart.ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
            gradient.addColorStop(0, '#ffcccc');  // 0-1 red
            gradient.addColorStop(0.2, '#ffcccc');
            gradient.addColorStop(0.21, '#fff0cc'); // 1-3 orange
            gradient.addColorStop(0.6, '#fff0cc');
            gradient.addColorStop(0.61, '#ccffcc'); // 3-5 green
            gradient.addColorStop(1, '#ccffcc');
            return gradient;
          },
          grid: {
            color: (context) => {
              if (context.tick.value === 1) return "red";
              if (context.tick.value === 3) return "green";
              return "#ccc";
            },
            lineWidth: (context) => {
              if (context.tick.value === 1 || context.tick.value === 3) return 2;
              return 1;
            }
          }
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
