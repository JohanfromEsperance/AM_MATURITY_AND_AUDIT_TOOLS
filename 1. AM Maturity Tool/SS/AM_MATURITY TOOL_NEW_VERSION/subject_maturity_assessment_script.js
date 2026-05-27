let currentSubject = 1;
let spiderWindow = null;

// --------- Bootstrapping ---------

document.addEventListener("DOMContentLoaded", () => {
  // Wire subject tab clicks
  document.querySelectorAll(".subject-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      const subject = parseInt(btn.dataset.subject, 10);
      if (!subject || subject === currentSubject) return;
      setActiveTab(subject);
      loadSubject(subject);
    });
  });

  // First load
  loadSubject(1);
  updateOverallProgress();
});

// --------- Navigation helpers (top right buttons) ---------

function openDashboard() {
  // Full summary with export to PDF
  window.open("summary_report.html", "_blank");
}

function openSummary() {
  // Simple summary table
  window.open("simplified_summary_report.html", "_blank");
}

function openSpider() {
  if (!spiderWindow || spiderWindow.closed) {
    spiderWindow = window.open(
      "subject_maturity_spider.html",
      "subjectMaturitySpider",
      "width=1100,height=800"
    );
  } else {
    spiderWindow.focus();
  }

  // Try to push scores shortly after opening
  setTimeout(sendScoresToSpider, 800);
}

function goBack() {
  // Adjust to taste for how you embed this in WordPress
  if (document.referrer) {
    window.history.back();
  } else {
    window.location.href = "https://asset-academy.com/";
  }
}

// --------- Core rendering ---------

function setActiveTab(subject) {
  currentSubject = subject;
  document.querySelectorAll(".subject-tab").forEach((btn) => {
    btn.classList.toggle("active", parseInt(btn.dataset.subject, 10) === subject);
  });
}

async function loadSubject(subjectNumber) {
  currentSubject = subjectNumber;
  const container = document.getElementById("main-content");
  if (!container) return;

  container.innerHTML = '<div class="loading">Loading questions…</div>';

  const responseKey = `subject${subjectNumber}Responses`;
  const questionFile = `subject_maturity_assessment_subject${subjectNumber}_combined_questions.json`;

  let questions = [];
  try {
    const res = await fetch(questionFile);
    questions = await res.json();
  } catch (err) {
    console.error("Error loading questions", err);
    container.innerHTML =
      '<div class="error">Unable to load questions for this subject. Check that the JSON file names match.</div>';
    return;
  }

  let responses = [];
  try {
    responses = JSON.parse(localStorage.getItem(responseKey) || "[]");
  } catch {
    responses = [];
  }

  if (!Array.isArray(responses) || responses.length !== questions.length) {
    // Initialise blank responses aligned with the questions
    responses = questions.map((q) => ({
      element: q.element,
      question: q.question,
      rating: "",
      ratingDescription: "",
      notes: "",
    }));
  }

  const wrapper = document.createElement("div");
  wrapper.className = "questions-wrapper";

  // Toolbar
  const toolbar = document.createElement("div");
  toolbar.className = "question-toolbar";
  toolbar.innerHTML = `
    <button type="button" class="btn primary" id="btn-save">Save</button>
    <button type="button" class="btn" id="btn-clear">Clear</button>
    <button type="button" class="btn" id="btn-export">Export CSV</button>
  `;
  wrapper.appendChild(toolbar);

  // Legend
  const legend = document.createElement("div");
  legend.className = "legend";
  legend.innerHTML = `
    <div class="legend-pill"><span class="legend-dot"></span><span><strong>1</strong> Not in place</span></div>
    <div class="legend-pill"><span class="legend-dot"></span><span><strong>2</strong> Emerging / Partial</span></div>
    <div class="legend-pill"><span class="legend-dot"></span><span><strong>3</strong> Defined</span></div>
    <div class="legend-pill"><span class="legend-dot"></span><span><strong>4</strong> Embedded</span></div>
    <div class="legend-pill"><span class="legend-dot"></span><span><strong>5</strong> Optimised</span></div>
  `;
  wrapper.appendChild(legend);

  // Completion tracker
  const tracker = document.createElement("div");
  tracker.id = "completion-tracker";
  tracker.className = "completion-tracker";
  wrapper.appendChild(tracker);

  // Question blocks
  questions.forEach((q, index) => {
    const block = document.createElement("div");
    block.className = "question-block";

    const header = document.createElement("div");
    header.className = "question-header";
    header.innerHTML = `
      <div class="question-title">${index + 1}. ${q.question}</div>
      <div class="question-element">${q.element || ""}</div>
    `;
    block.appendChild(header);

    // Ratings row
    const ratingRow = document.createElement("div");
    ratingRow.className = "rating-row";

    for (let value = 1; value <= 5; value++) {
      const optLabel = document.createElement("label");
      optLabel.className = "rating-option";

      const input = document.createElement("input");
      input.type = "radio";
      input.name = `rating-${index}`;
      input.value = String(value);

      // Link to the descriptive text in options[]
      const desc = Array.isArray(q.options) && q.options[value - 1] ? q.options[value - 1] : "";
      input.setAttribute("data-description", desc);

      if (String(responses[index].rating) === String(value)) {
        input.checked = true;
      }

      input.addEventListener("change", () => {
        responses[index].rating = input.value;
        responses[index].ratingDescription = desc;
        persistResponses();
        recalcCompletion();
      });

      optLabel.appendChild(input);
      optLabel.appendChild(document.createTextNode(String(value)));
      ratingRow.appendChild(optLabel);
    }

    block.appendChild(ratingRow);

    // Option descriptions (1–5)
    if (Array.isArray(q.options) && q.options.length === 5) {
      const optsDiv = document.createElement("div");
      optsDiv.className = "option-descriptions";
      q.options.forEach((optText, idx) => {
        const line = document.createElement("div");
        line.textContent = `${idx + 1}: ${optText}`;
        optsDiv.appendChild(line);
      });
      block.appendChild(optsDiv);
    }

    // Notes
    const notesLabel = document.createElement("div");
    notesLabel.className = "notes-label";
    notesLabel.textContent = "Comments, evidence, links…";
    block.appendChild(notesLabel);

    const notesArea = document.createElement("textarea");
    notesArea.className = "notes-input";
    notesArea.id = `notes-${index}`;
    notesArea.value = responses[index].notes || "";
    notesArea.addEventListener("input", () => {
      responses[index].notes = notesArea.value;
      persistResponses();
    });
    block.appendChild(notesArea);

    wrapper.appendChild(block);
  });

  container.innerHTML = "";
  container.appendChild(wrapper);

  // Attach toolbar handlers
  document.getElementById("btn-save").onclick = () => {
    persistResponses();
    recalcCompletion();
  };

  document.getElementById("btn-clear").onclick = () => {
    if (!confirm("Clear all answers for this subject?")) return;
    responses = questions.map((q) => ({
      element: q.element,
      question: q.question,
      rating: "",
      ratingDescription: "",
      notes: "",
    }));
    persistResponses();
    loadSubject(subjectNumber);
  };

  document.getElementById("btn-export").onclick = () => {
    exportCSV(responses, subjectNumber);
  };

  // Initial calculation
  recalcCompletion();

  // ---- inner helpers for this subject ----
  function persistResponses() {
    localStorage.setItem(responseKey, JSON.stringify(responses));
  }

  function recalcCompletion() {
    const total = questions.length;
    const answered = responses.filter((r) => r.rating).length;
    const ratingSum = responses.reduce(
      (sum, r) => sum + (parseInt(r.rating || "0", 10) || 0),
      0
    );
    const avg = total ? (ratingSum / total).toFixed(2) : "0.00";
    const percent = total ? Math.round((answered / total) * 100) : 0;

    tracker.textContent = `Subject ${subjectNumber}: ${answered}/${total} questions answered • Average rating ${avg}/5`;

    const span = document.getElementById(`progress-${subjectNumber}`);
    if (span) span.textContent = `Subject ${subjectNumber}: ${percent}%`;

    updateOverallProgress();
  }
}

// --------- CSV export ---------

function exportCSV(responses, subjectNumber) {
  const headers = [
    "Subject",
    "Element",
    "Question",
    "Answer (1-5)",
    "Rating Description",
    "Evidence / Notes",
  ];
  const rows = [headers.join(",")];

  responses.forEach((r) => {
    const row = [
      `"${subjectNumber}"`,
      `"${(r.element || "").replace(/"/g, '""')}"`,
      `"${(r.question || "").replace(/"/g, '""')}"`,
      `"${r.rating || ""}"`,
      `"${(r.ratingDescription || "").replace(/"/g, '""')}"`,
      `"${(r.notes || "").replace(/"/g, '""')}"`,
    ];
    rows.push(row.join(","));
  });

  const blob = new Blob([rows.join("\n")], { type: "text/csv" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `Subject_${subjectNumber}_Maturity_Assessment.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

// --------- Progress calculations ---------

async function updateOverallProgress() {
  const bar = document.getElementById("overall-progress-bar");
  const label = document.getElementById("overall-progress-text");
  if (!bar || !label) return;

  let totalQuestions = 0;
  let totalAnswered = 0;

  for (let i = 1; i <= 7; i++) {
    const questionFile = `subject_maturity_assessment_subject${i}_combined_questions.json`;
    try {
      const res = await fetch(questionFile);
      const questions = await res.json();
      const total = questions.length;
      totalQuestions += total;

      const responses = JSON.parse(localStorage.getItem(`subject${i}Responses`) || "[]");
      const answered = Array.isArray(responses)
        ? responses.filter((r) => r.rating).length
        : 0;
      totalAnswered += answered;

      const percent = total ? Math.round((answered / total) * 100) : 0;
      const span = document.getElementById(`progress-${i}`);
      if (span) span.textContent = `Subject ${i}: ${percent}%`;
    } catch (err) {
      console.warn("Unable to compute progress for subject", i, err);
    }
  }

  const overall = totalQuestions ? Math.round((totalAnswered / totalQuestions) * 100) : 0;
  bar.style.width = overall + "%";
  label.textContent = overall + "%";

  // Also keep the spider window in sync
  sendScoresToSpider();
}

// --------- Spider messaging ---------

async function computeSubjectScores() {
  const labels = [];
  const values = [];

  for (let i = 1; i <= 7; i++) {
    const questionFile = `subject_maturity_assessment_subject${i}_combined_questions.json`;
    try {
      const res = await fetch(questionFile);
      const questions = await res.json();
      const total = questions.length || 0;

      const responses = JSON.parse(localStorage.getItem(`subject${i}Responses`) || "[]");
      const ratingSum = Array.isArray(responses)
        ? responses.reduce(
            (sum, r) => sum + (parseInt(r.rating || "0", 10) || 0),
            0
          )
        : 0;

      const avg = total ? ratingSum / total : 0;
      labels.push(`Subject ${i}`);
      values.push(Number(avg.toFixed(2)));
    } catch (err) {
      console.warn("Unable to compute score for subject", i, err);
    }
  }

  return { labels, values };
}

async function sendScoresToSpider() {
  if (!spiderWindow || spiderWindow.closed) return;
  try {
    const { labels, values } = await computeSubjectScores();
    spiderWindow.postMessage(
      {
        type: "sm:scores",
        payload: { labels, values },
      },
      "*"
    );
  } catch (err) {
    console.error("Failed to send scores to spider window", err);
  }
}

// Respond when the spider window asks for scores
window.addEventListener("message", (ev) => {
  if (!ev.data || ev.data.type !== "sm:getScores") return;

  computeSubjectScores()
    .then(({ labels, values }) => {
      ev.source.postMessage(
        {
          type: "sm:scores",
          payload: { labels, values },
        },
        ev.origin || "*"
      );
    })
    .catch((err) => console.error("Error responding to spider score request", err));
});
