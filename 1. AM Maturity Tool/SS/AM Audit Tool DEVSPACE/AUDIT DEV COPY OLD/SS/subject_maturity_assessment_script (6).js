
let currentSubject = 1;

async function loadSubject(subjectNumber) {
  currentSubject = subjectNumber;
  const container = document.getElementById("main-content");
  container.innerHTML = "";

  const responseKey = `subject${subjectNumber}Responses`;
  const questionFile = `subject_maturity_assessment_subject1_questions.json`;  // for demo, same file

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

    q.ratings.forEach((r, i) => {
      const label = document.createElement("label");
      label.className = "rating-option";

      const input = document.createElement("input");
      input.type = "radio";
      input.name = `rating-${idx}`;
      input.value = i + 1;
      input.setAttribute("data-description", r);
      if (responses[idx]?.rating == i + 1) input.checked = true;

      input.addEventListener("change", () => saveResponse(idx));
      label.appendChild(input);
      
      label.title = (q.ratingDescriptions && q.ratingDescriptions[i]) || "";  // Tooltip on hover
      const descSpan = document.createElement("span");
      descSpan.style.display = "block";
      descSpan.style.fontSize = "12px";
      descSpan.style.marginLeft = "20px";
      descSpan.style.color = "#555";
      descSpan.textContent = (q.ratingDescriptions && q.ratingDescriptions[i]) || "";
      label.append(` ${r}`);
      label.appendChild(descSpan);
    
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

  const button = document.createElement("button");
  button.className = "submit-btn";
  button.textContent = "Export All Responses as CSV";
  button.onclick = exportCSV;
  
  const clearButton = document.createElement("button");
  clearButton.className = "submit-btn";
  clearButton.style.backgroundColor = "#dc3545";
  clearButton.textContent = "Clear All Responses";
  clearButton.onclick = clearResponses;

  const buttonWrapper = document.createElement("div");
  buttonWrapper.style.display = "flex";
  buttonWrapper.style.gap = "20px";
  buttonWrapper.appendChild(button);
  buttonWrapper.appendChild(clearButton);
  container.appendChild(buttonWrapper);

  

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

  
  function clearResponses() {
    localStorage.removeItem(responseKey);
    loadSubject(currentSubject);  // Reload fresh
  }

  function renderBarChart() {

    const complete = responses.filter(r => r.rating);
    if (complete.length === 0) return;

    const ctx = document.getElementById("barChart").getContext("2d");
    const existing = Chart.getChart("barChart");
    if (existing) existing.destroy();

    new Chart(ctx, {
      type: "bar",
      data: {
        labels: responses.map((r, i) => `Q${i + 1}`),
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
        plugins: { legend: { display: false }, 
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
          x: { ticks: { font: { size: 8, family: 'Lexend Sans' }}},
          y: { beginAtZero: true, min: 0, max: 5, ticks: { stepSize: 1 }}
        }
      }
    });

    const total = responses.reduce((sum, r) => sum + parseInt(r.rating || 0), 0);
    const avg = (total / responses.length).toFixed(2);
    document.getElementById("averageRatingDisplay").textContent = `Average Maturity Rating: ${avg}`;
  }

  renderBarChart();
}

loadSubject(1);  // Load default on page load
