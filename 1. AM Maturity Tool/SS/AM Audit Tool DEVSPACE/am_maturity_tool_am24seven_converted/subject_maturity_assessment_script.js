let currentSubject = 1;

async function loadSubject(subjectNumber) {
  currentSubject = subjectNumber;
  const container = document.getElementById("main-content");
  container.innerHTML = "";

  // Completion Tracker Display
  const trackerDiv = document.createElement("div");
  trackerDiv.id = "completion-tracker";
  trackerDiv.style = "margin-bottom: 15px; font-weight: bold; text-align: center;";
  container.appendChild(trackerDiv);

  // Load Questions
  const responseKey = `subject${subjectNumber}Responses`;
  const questionFile = `subject_maturity_assessment_subject${subjectNumber}_combined_questions.json`;
  const res = await fetch(questionFile);
  const questions = await res.json();

  localStorage.setItem(`subject${subjectNumber}Questions`, JSON.stringify(questions));
  const responses = JSON.parse(localStorage.getItem(responseKey)) || questions.map(q => ({
    element: q.element,
    question: q.question,
    rating: "",
    ratingDescription: "",
    notes: ""
  }));

  questions.forEach((q, idx) => {
    const wrapper = document.createElement("div");
    wrapper.className = "question-block";

    const title = document.createElement("div");
    title.className = "question-title";
    title.textContent = `${q.element}: ${q.question}`;
    wrapper.appendChild(title);

    q.options.forEach((option, i) => {
      const label = document.createElement("label");
      label.setAttribute("style", "display: flex; align-items: center; gap: 10px; padding: 2px 0;");

      const input = document.createElement("input");
      input.type = "radio";
      input.name = `rating-${idx}`;
      input.value = i + 1;
      input.setAttribute("data-description", option);
      if (responses[idx]?.rating == i + 1) input.checked = true;

      input.addEventListener("change", () => saveResponse(idx));

      label.title = option;
      label.appendChild(input);
      label.appendChild(document.createTextNode(` ${option}`));
      wrapper.appendChild(label);
    });

    const notes = document.createElement("textarea");
    notes.id = `notes-${idx}`;
    notes.value = responses[idx]?.notes || "";
    notes.placeholder = "Enter evidence or notes here...";
    notes.addEventListener("input", () => saveResponse(idx));
    wrapper.appendChild(notes);

    container.appendChild(wrapper);
  });

  // Export and Clear Buttons
  const exportBtn = document.createElement("button");
  exportBtn.className = "submit-btn";
  exportBtn.textContent = "Export All Responses as CSV";
  exportBtn.onclick = exportCSV;

  const clearBtn = document.createElement("button");
  clearBtn.className = "submit-btn";
  clearBtn.style.backgroundColor = "#dc3545";
  clearBtn.textContent = "Clear All Responses";
  clearBtn.onclick = clearResponses;

  const buttonGroup = document.createElement("div");
  buttonGroup.style.display = "flex";
  buttonGroup.style.gap = "20px";
  buttonGroup.appendChild(exportBtn);
  buttonGroup.appendChild(clearBtn);
  container.appendChild(buttonGroup);

  // Chart and Summary Display
  const chartContainer = document.createElement("div");
  chartContainer.id = "barChartContainer";
  chartContainer.innerHTML = '<canvas id="barChart"></canvas>';
  container.appendChild(chartContainer);

  const avgDisplay = document.createElement("div");
  avgDisplay.className = "average-display";
  avgDisplay.id = "averageRatingDisplay";
  container.appendChild(avgDisplay);

  function saveResponse(idx) {
    const ratingInput = document.querySelector(`input[name='rating-${idx}']:checked`);
    const notes = document.getElementById(`notes-${idx}`).value;
    responses[idx].rating = ratingInput ? ratingInput.value : "";
    responses[idx].ratingDescription = ratingInput ? ratingInput.getAttribute("data-description") : "";
    responses[idx].notes = notes;
    localStorage.setItem(responseKey, JSON.stringify(responses));
    renderBarChart();
  }

  function clearResponses() {
    localStorage.removeItem(responseKey);
    loadSubject(currentSubject);
  }

  function exportCSV() {
    const headers = ["Element", "Question", "Answer (1-5)", "Rating Description", "Evidence / Notes"];
    const csvRows = [headers.join(",")];
    responses.forEach(r => {
      const row = [
        `"${r.element}"`,
        `"${r.question}"`,
        `"${r.rating}"`,
        `"${r.ratingDescription.replace(/"/g, '""')}"`,
        `"${r.notes.replace(/"/g, '""')}"`
      ];
      csvRows.push(row.join(","));
    });

    const blob = new Blob([csvRows.join("\n")], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `Subject${subjectNumber}_Responses.csv`;
    a.click();
  }

  function renderBarChart() {
    updateCompletionTracker();

    const complete = responses.filter(r => r.rating);
    if (complete.length === 0) return;

    const canvas = document.getElementById("barChart");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const existing = Chart.getChart("barChart");
    if (existing) existing.destroy();

    new Chart(ctx, {
      type: "bar",
      data: {
        labels: responses.map((_, i) => `Q${i + 1}`),
        datasets: [{
          label: "Maturity Rating",
          data: responses.map(r => parseInt(r.rating || 0)),
          backgroundColor: "rgba(54, 162, 235, 0.5)",
          borderColor: "rgba(54, 162, 235, 1)",
          borderWidth: 1
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              title: function(context) {
                const idx = context[0].dataIndex;
                return (responses[idx]?.question || "") + " — " + (responses[idx]?.ratingDescription || "");
              },
              label: function(context) {
                return `Rating: ${context.raw}`;
              }
            }
          }
        },
        scales: {
          y: { beginAtZero: true, min: 0, max: 5, ticks: { stepSize: 1 } }
        }
      }
    });

    const total = responses.reduce((sum, r) => sum + parseInt(r.rating || 0), 0);
    const avg = (total / responses.length).toFixed(2);
    document.getElementById("averageRatingDisplay").innerHTML = `
      <div style="margin-top: 20px;">
        <strong>Average Maturity Rating:</strong> ${avg}<br>
        <strong>Questions Answered:</strong> ${complete.length}/${responses.length}<br>
        <strong>Completion:</strong> ${(complete.length / responses.length * 100).toFixed(0)}%
      </div>`;
  }

  function updateCompletionTracker() {
    const answered = responses.filter(r => r.rating).length;
    const total = responses.length;
    const percent = ((answered / total) * 100).toFixed(0);
    const tracker = document.getElementById("completion-tracker");
    if (tracker) {
      tracker.textContent = `Completion: ${answered}/${total} answered (${percent}%)`;
    }
    updateGlobalProgressDisplay();
  }

  function updateGlobalProgressDisplay() {
    for (let s = 1; s <= 7; s++) {
      const key = `subject${s}Responses`;
      const data = JSON.parse(localStorage.getItem(key));
      const progressEl = document.getElementById(`progress-${s}`);
      if (!progressEl) continue;

      if (!data) {
        progressEl.textContent = `Subject ${s}: 0%`;
        continue;
      }

      const answered = data.filter(r => r.rating).length;
      const percent = ((answered / data.length) * 100).toFixed(0);
      progressEl.textContent = `Subject ${s}: ${percent}%`;
    }
  }

  renderBarChart();
}

loadSubject(1);

function loadEmbeddedReport() {
  fetch("summary_report_embedded.html")
    .then(res => res.text())
    .then(html => {
      document.getElementById("main-content").innerHTML = html;

      setTimeout(() => {
        if (typeof loadSummaryTable === "function") {
          loadSummaryTable();
        } else {
          const script = document.createElement("script");
          script.textContent = `
            function loadSummaryTable() {
              const tbody = document.querySelector("#summaryTable tbody");
              if (!tbody) return;

              tbody.innerHTML = "";

              const rowColors = ["#ffffff", "#f2f9ff", "#e6f2ff", "#edf7ff", "#d9eaff", "#f0f8ff", "#e0f0ff"];

              for (let i = 1; i <= 7; i++) {
                const data = JSON.parse(localStorage.getItem(\`subject\${i}Responses\`));
                if (!data || data.length === 0) continue;

                const total = data.length;
                const answered = data.filter(r => r.rating).length;
                const ratingSum = data.reduce((sum, r) => sum + parseInt(r.rating || 0), 0);
                const avg = answered ? (ratingSum / total).toFixed(2) : "0.00";
                const percent = ((answered / total) * 100).toFixed(0);

                const row = document.createElement("tr");
                row.style.backgroundColor = rowColors[(i - 1) % rowColors.length];
                row.innerHTML = \`
                  <td style="border: 1px solid #003366; padding: 10px;">Subject \${i}</td>
                  <td style="border: 1px solid #003366; padding: 10px; text-align: center;">\${total}</td>
                  <td style="border: 1px solid #003366; padding: 10px; text-align: center;">\${answered}</td>
                  <td style="border: 1px solid #003366; padding: 10px; text-align: center;">\${avg}</td>
                  <td style="border: 1px solid #003366; padding: 10px; text-align: center;">\${percent}%</td>
                \`;
                tbody.appendChild(row);
              }
            }
            loadSummaryTable();
          `;
          document.body.appendChild(script);
        }
      }, 100);
    });
}

/* ---------- NEW: Support for Subject Maturity Spider page ---------- */

/**
 * Calculate the average score for a subject (0–5).
 * Uses all questions, so unanswered ones count as 0.
 */
function getSubjectScore(subjectNumber) {
  const key = `subject${subjectNumber}Responses`;
  const data = JSON.parse(localStorage.getItem(key));
  if (!data || !data.length) return 0;

  const totalQuestions = data.length;
  const sumRatings = data.reduce((sum, r) => {
    const v = parseInt(r.rating || 0);
    return sum + (isNaN(v) ? 0 : v);
  }, 0);

  if (!totalQuestions) return 0;
  const avg = sumRatings / totalQuestions;
  return Number.isFinite(avg) ? Number(avg.toFixed(2)) : 0;
}

/**
 * Respond to spider window asking for subject scores.
 * Expects { type: 'sm:getScores' }, sends back { type: 'sm:scores', payload: { labels, values } }.
 */
window.addEventListener("message", (ev) => {
  if (!ev.data || ev.data.type !== "sm:getScores") return;

  const labels = [];
  const values = [];

  for (let s = 1; s <= 7; s++) {
    labels.push(`Subject ${s}`);
    values.push(getSubjectScore(s));
  }

  try {
    ev.source.postMessage(
      {
        type: "sm:scores",
        payload: { labels, values }
      },
      ev.origin || "*"
    );
  } catch (e) {
    console.error("Failed to post subject scores to spider window:", e);
  }
});

/* ---------- AM24Seven helpers: Training Saved Files + Overlay ---------- */

function showSavedTrainingSummary() {
  const container = document.getElementById("main-content");
  if (!container) return;

  let html = `
    <h2>Training saved files – local assessment snapshot</h2>
    <p style="font-size:13px; line-height:1.5; color:#555;">
      This view reads responses stored in your browser <strong>local storage</strong>
      for each subject. Use it as a quick check of what has been completed before
      exporting detailed reports or clearing data for a new training cycle.
    </p>
    <table style="width:100%; border-collapse:collapse; font-size:13px; margin-top:12px;">
      <thead>
        <tr style="background:#f0f4f8;">
          <th style="border:1px solid #003366; padding:8px; text-align:left;">Subject</th>
          <th style="border:1px solid #003366; padding:8px; text-align:center;">Questions</th>
          <th style="border:1px solid #003366; padding:8px; text-align:center;">Answered</th>
          <th style="border:1px solid #003366; padding:8px; text-align:center;">Average rating</th>
          <th style="border:1px solid #003366; padding:8px; text-align:center;">Completion</th>
        </tr>
      </thead>
      <tbody id="savedSummaryBody"></tbody>
    </table>
    <div style="margin-top:16px; display:flex; flex-wrap:wrap; gap:8px;">
      <button onclick="exportAllSubjectsCSV()" style="padding:8px 12px; border:none; border-radius:6px; background:#51e0c2; color:#24303a; cursor:pointer;">
        ⬇ Export all subjects (CSV)
      </button>
      <button onclick="clearAllSubjectResponses()" style="padding:8px 12px; border:none; border-radius:6px; background:#fbe3e3; color:#8b1a1a; cursor:pointer;">
        🧹 Clear all saved responses
      </button>
    </div>
  `;
  container.innerHTML = html;

  const tbody = document.getElementById("savedSummaryBody");
  if (!tbody) return;

  for (let i = 1; i <= 7; i++) {
    let data = [];
    try {
      data = JSON.parse(localStorage.getItem(`subject${i}Responses`)) || [];
    } catch (e) {
      console.error("Invalid JSON for subject " + i, e);
      data = [];
    }

    if (!data.length) {
      const rowEmpty = document.createElement("tr");
      rowEmpty.innerHTML = `
        <td style="border:1px solid #003366; padding:8px;">Subject ${i}</td>
        <td style="border:1px solid #003366; padding:8px; text-align:center;">0</td>
        <td style="border:1px solid #003366; padding:8px; text-align:center;">0</td>
        <td style="border:1px solid #003366; padding:8px; text-align:center;">0.00</td>
        <td style="border:1px solid #003366; padding:8px; text-align:center;">0%</td>
      `;
      tbody.appendChild(rowEmpty);
      continue;
    }

    const total = data.length;
    const answered = data.filter(r => r.rating).length;
    const ratingSum = data.reduce((sum, r) => sum + parseInt(r.rating || 0), 0);
    const avg = answered ? (ratingSum / total).toFixed(2) : "0.00";
    const percent = ((answered / total) * 100).toFixed(0);

    const row = document.createElement("tr");
    row.innerHTML = `
      <td style="border:1px solid #003366; padding:8px;">Subject ${i}</td>
      <td style="border:1px solid #003366; padding:8px; text-align:center;">${total}</td>
      <td style="border:1px solid #003366; padding:8px; text-align:center;">${answered}</td>
      <td style="border:1px solid #003366; padding:8px; text-align:center;">${avg}</td>
      <td style="border:1px solid #003366; padding:8px; text-align:center;">${percent}%</td>
    `;
    tbody.appendChild(row);
  }
}

function exportAllSubjectsCSV() {
  const headers = ["Subject","Element","Question","Answer (1-5)","Rating description","Evidence / notes"];
  const rows = [headers.join(",")];

  for (let i = 1; i <= 7; i++) {
    let data = [];
    try {
      data = JSON.parse(localStorage.getItem(`subject${i}Responses`)) || [];
    } catch (e) {
      console.error("Invalid JSON for subject " + i, e);
      data = [];
    }

    data.forEach(r => {
      const row = [
        `"Subject ${i}"`,
        `"${(r.element || "").replace(/"/g, '""')}"`,
        `"${(r.question || "").replace(/"/g, '""')}"`,
        `"${r.rating || ""}"`,
        `"${(r.ratingDescription || "").replace(/"/g, '""')}"`,
        `"${(r.notes || "").replace(/"/g, '""')}"`
      ];
      rows.push(row.join(","));
    });
  }

  const blob = new Blob([rows.join("\n")], { type: "text/csv" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "AM24Seven_Subject_Maturity_All_Subjects.csv";
  a.click();
  URL.revokeObjectURL(a.href);
}

function clearAllSubjectResponses() {
  if (!window.confirm("This will clear all saved responses for all subjects on this browser.\n\nAre you sure you want to continue?")) {
    return;
  }

  for (let i = 1; i <= 7; i++) {
    localStorage.removeItem(`subject${i}Responses`);
  }

  alert("All saved subject responses have been cleared for this browser profile.");
  showSavedTrainingSummary();
}

/* Generic overlay helpers */

function openOverlayWithHtml(html) {
  const overlay = document.getElementById("am24-overlay");
  const body = document.getElementById("overlay-body");
  if (!overlay || !body) return;
  body.innerHTML = html;
  overlay.style.display = "flex";
}

function openOverlayWithUrl(url) {
  fetch(url)
    .then(res => res.text())
    .then(html => {
      openOverlayWithHtml(html);
    })
    .catch(err => {
      console.error("Failed to load overlay content", err);
      openOverlayWithHtml("<p>Unable to load overlay content.</p>");
    });
}

function closeOverlay() {
  const overlay = document.getElementById("am24-overlay");
  if (overlay) overlay.style.display = "none";
}
