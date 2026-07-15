const AI_ENDPOINT = "https://ai-tool-backend-dr0k.onrender.com";

const features = [
  "Explain Concept",
  "Step-by-Step Explanation",
  "Solve Programming Doubt",
  "Debug Code",
  "Find Mistakes",
  "Explain Errors",
  "Mathematics Explanation",
  "Science Explanation",
  "Business Explanation",
  "Generate Examples",
  "Real-Life Examples",
  "Create Analogies",
  "Important Points",
  "Key Formulae",
  "Flowchart Description",
  "Mind Map Outline",
  "Revision Notes",
  "Flashcards",
  "Practice Questions",
  "MCQs",
  "Interview Questions",
  "Viva Questions",
  "Summarize Topic",
  "Translate Explanation",
  "Grammar Check",
  "Improve Writing",
  "Paraphrase",
  "Generate References",
  "Suggest Learning Resources",
  "Related Topics",
  "Next Concepts to Learn",
  "Difficulty Analysis"
];

const prompts = [
  "Explain this differently",
  "Give another example",
  "Simplify this",
  "Explain in Hindi",
  "Explain for beginners",
  "Explain deeply",
  "Show diagram",
  "Give practice questions",
  "Generate quiz",
  "Generate flashcards"
];

const state = {
  lastFeature: "",
  lastMarkdown: "",
  recent: JSON.parse(localStorage.getItem("recentQuestions") || "[]"),
  saved: JSON.parse(localStorage.getItem("savedAnswers") || "[]"),
  cards: [
    { front: "What is active recall?", back: "Testing yourself from memory instead of only rereading notes." },
    { front: "Why use examples?", back: "Examples connect abstract concepts to concrete understanding." },
    { front: "What is spaced repetition?", back: "Reviewing material at increasing intervals to improve memory." }
  ],
  cardIndex: 0,
  quizIndex: 0,
  quizScore: 0,
  quiz: [
    {
      q: "What should AI Doubt Solver mainly help with?",
      options: ["Cheating", "Understanding concepts", "Skipping study", "Writing exams"],
      answer: "Understanding concepts"
    },
    {
      q: "Which method improves long-term memory?",
      options: ["Spaced repetition", "Cramming once", "Ignoring notes", "Copying answers"],
      answer: "Spaced repetition"
    }
  ]
};

const $ = selector => document.querySelector(selector);
const $$ = selector => document.querySelectorAll(selector);

function getDoubtData() {
  return {
    title: $("#questionTitle").value.trim() || "Untitled doubt",
    subject: $("#subject").value.trim() || "General",
    topic: $("#topic").value.trim() || "General topic",
    difficulty: $("#difficulty").value,
    level: $("#level").value.trim() || "Student",
    style: $("#style").value,
    question: $("#questionBody").value.trim(),
    language: $("#languageSetting")?.value || "English",
    responseLength: $("#responseLength")?.value || "Medium"
  };
}

async function generateAnswer(featureName, data) {
  const payload = {
    feature: featureName,
    title: data.title,
    subject: data.subject,
    topic: data.topic,
    difficulty: data.difficulty,
    level: data.level,
    style: data.style,
    question: data.question,
    language: data.language,
    responseLength: data.responseLength
  };

  try {
    const response = await fetch(AI_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    if (!response.ok) throw new Error("Backend request failed");

    const result = await response.json();

    return {
      markdown: result.markdown || result.answer || result.content || createMockMarkdown(featureName, data)
    };
  } catch (error) {
    return {
      markdown: createMockMarkdown(featureName, data)
    };
  }
}

function createMockMarkdown(featureName, data) {
  return `
# ${featureName}: ${data.title}

## Quick Context

| Field | Details |
|---|---|
| Subject | ${data.subject} |
| Topic | ${data.topic} |
| Level | ${data.level} |
| Difficulty | ${data.difficulty} |
| Style | ${data.style} |

## Simple Explanation

**${data.topic}** can be understood by breaking it into smaller ideas.

1. Start with the basic definition.
2. Identify what part is confusing.
3. Connect the concept to an example.
4. Practice with a similar question.
5. Review the idea after a short break.

## Step-by-Step Learning

- **Step 1:** Read the question carefully.
- **Step 2:** Highlight the key terms.
- **Step 3:** Ask what principle or formula applies.
- **Step 4:** Solve or explain one part at a time.
- **Step 5:** Check whether the final idea makes sense.

## Example

Imagine learning recursion. A recursive function keeps calling itself, but it needs a **base case** so it knows when to stop.

\`\`\`js
function countdown(n) {
  if (n === 0) return;
  console.log(n);
  countdown(n - 1);
}
\`\`\`

## Important Points

- Do not memorize blindly.
- Ask why each step works.
- Use examples to test understanding.
- Practice similar but not identical questions.

## Math Ready

Future equation support example: $a^2 + b^2 = c^2$

<details>
<summary>Further Study</summary>

Review definitions, examples, common mistakes, and practice questions for this topic.

</details>
`;
}

function renderMarkdown(markdown) {
  let html = escapeHtml(markdown);

  html = html
    .replace(/```([\s\S]*?)```/g, "<pre><code>$1</code></pre>")
    .replace(/^# (.+)$/gm, "<h1>$1</h1>")
    .replace(/^## (.+)$/gm, "<h2>$1</h2>")
    .replace(/^### (.+)$/gm, "<h3>$1</h3>")
    .replace(/\*\*(.+?)\*\*/g, "<mark>$1</mark>")
    .replace(/`(.+?)`/g, "<code>$1</code>");

  html = renderTables(html);
  html = renderLists(html);
  html = html.replace(/\n{2,}/g, "</p><p>");

  html = html
    .replace(/&lt;details&gt;/g, "<details>")
    .replace(/&lt;\/details&gt;/g, "</details>")
    .replace(/&lt;summary&gt;/g, "<summary>")
    .replace(/&lt;\/summary&gt;/g, "</summary>");

  return `<p>${html}</p>`;
}

function renderTables(text) {
  const lines = text.split("\n");
  const output = [];

  for (let i = 0; i < lines.length; i++) {
    if (lines[i]?.includes("|") && lines[i + 1]?.includes("---")) {
      const headers = lines[i].split("|").filter(Boolean).map(cell => cell.trim());
      i += 2;

      const rows = [];
      while (lines[i]?.includes("|")) {
        rows.push(lines[i].split("|").filter(Boolean).map(cell => cell.trim()));
        i++;
      }

      output.push(`
        <table>
          <thead><tr>${headers.map(h => `<th>${h}</th>`).join("")}</tr></thead>
          <tbody>${rows.map(row => `<tr>${row.map(cell => `<td>${cell}</td>`).join("")}</tr>`).join("")}</tbody>
        </table>
      `);
    }

    output.push(lines[i] || "");
  }

  return output.join("\n");
}

function renderLists(text) {
  return text
    .replace(/(?:^- .+$\n?)+/gm, match => {
      const items = match.trim().split("\n").map(line => `<li>${line.replace(/^- /, "")}</li>`).join("");
      return `<ul>${items}</ul>`;
    })
    .replace(/(?:^\d+\. .+$\n?)+/gm, match => {
      const items = match.trim().split("\n").map(line => `<li>${line.replace(/^\d+\. /, "")}</li>`).join("");
      return `<ol>${items}</ol>`;
    });
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  }[char]));
}

async function runFeature(featureName) {
  state.lastFeature = featureName;
  $("#loader").classList.remove("hidden");

  const data = getDoubtData();
  const result = await generateAnswer(featureName, data);

  state.lastMarkdown = result.markdown;
  $("#output").innerHTML = renderMarkdown(result.markdown);
  $("#loader").classList.add("hidden");

  addRecent(data.title, featureName, result.markdown);
  createAutoNotes(data, result.markdown);

  if (featureName === "Flashcards") loadGeneratedFlashcards(data.topic);
  if (featureName === "MCQs" || featureName === "Practice Questions") loadGeneratedQuiz(data.topic);
}

function addRecent(title, feature, markdown) {
  const item = {
    id: crypto.randomUUID(),
    title,
    feature,
    markdown,
    pinned: false,
    createdAt: new Date().toISOString()
  };

  state.recent.unshift(item);
  localStorage.setItem("recentQuestions", JSON.stringify(state.recent));
  renderRecent();
}

function renderRecent() {
  const search = $("#globalSearch").value.toLowerCase();
  const sort = $("#sortRecent").value;

  let items = [...state.recent].filter(item =>
    item.title.toLowerCase().includes(search) ||
    item.feature.toLowerCase().includes(search)
  );

  if (sort === "oldest") {
    items.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  } else if (sort === "pinned") {
    items.sort((a, b) => Number(b.pinned) - Number(a.pinned));
  } else {
    items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  $("#recentList").innerHTML = items.map(item => `
    <div class="list-item">
      <strong>${item.pinned ? "Pinned - " : ""}${item.title}</strong>
      <small>${item.feature} - ${new Date(item.createdAt).toLocaleString()}</small>
      <div class="list-actions">
        <button onclick="openRecent('${item.id}')">Open Again</button>
        <button onclick="renameRecent('${item.id}')">Rename</button>
        <button onclick="pinRecent('${item.id}')">Pin</button>
        <button onclick="deleteRecent('${item.id}')">Delete</button>
      </div>
    </div>
  `).join("") || "<p>No recent questions yet.</p>";
}

function openRecent(id) {
  const item = state.recent.find(entry => entry.id === id);
  if (!item) return;

  state.lastMarkdown = item.markdown;
  $("#output").innerHTML = renderMarkdown(item.markdown);
  showPage("ask");
}

function renameRecent(id) {
  const item = state.recent.find(entry => entry.id === id);
  if (!item) return;

  const title = prompt("Rename question", item.title);
  if (!title) return;

  item.title = title;
  persistRecent();
}

function pinRecent(id) {
  const item = state.recent.find(entry => entry.id === id);
  if (!item) return;

  item.pinned = !item.pinned;
  persistRecent();
}

function deleteRecent(id) {
  state.recent = state.recent.filter(item => item.id !== id);
  persistRecent();
}

function persistRecent() {
  localStorage.setItem("recentQuestions", JSON.stringify(state.recent));
  renderRecent();
}

function saveCurrentAnswer() {
  if (!state.lastMarkdown) return;

  const data = getDoubtData();

  state.saved.unshift({
    id: crypto.randomUUID(),
    title: data.title,
    markdown: state.lastMarkdown,
    createdAt: new Date().toISOString()
  });

  localStorage.setItem("savedAnswers", JSON.stringify(state.saved));
  renderSaved();
}

function renderSaved() {
  $("#savedList").innerHTML = state.saved.map(item => `
    <div class="list-item">
      <strong>${item.title}</strong>
      <small>${new Date(item.createdAt).toLocaleString()}</small>
      <div class="list-actions">
        <button onclick="openSaved('${item.id}')">Open</button>
        <button onclick="deleteSaved('${item.id}')">Delete</button>
      </div>
    </div>
  `).join("") || "<p>No saved answers yet.</p>";
}

function openSaved(id) {
  const item = state.saved.find(entry => entry.id === id);
  if (!item) return;

  state.lastMarkdown = item.markdown;
  $("#output").innerHTML = renderMarkdown(item.markdown);
  showPage("ask");
}

function deleteSaved(id) {
  state.saved = state.saved.filter(item => item.id !== id);
  localStorage.setItem("savedAnswers", JSON.stringify(state.saved));
  renderSaved();
}

function createAutoNotes(data, markdown) {
  const existing = localStorage.getItem("studyNotes") || "";
  const note = `\n\n## ${data.topic}\nQuestion: ${data.title}\nFeature: ${state.lastFeature}\nReview this concept with examples and practice questions.\n`;
  const updated = `${existing}${note}`;

  localStorage.setItem("studyNotes", updated);
  $("#studyNotes").value = updated;
}

function updateStats() {
  const text = $("#questionBody").value.trim();
  const words = text ? text.split(/\s+/).length : 0;

  $("#wordCount").textContent = words;
  $("#charCount").textContent = text.length;
  $("#readingTime").textContent = Math.ceil(words / 220);
  $("#difficultyMeter").textContent = words > 180 ? "Hard" : words > 70 ? "Medium" : "Easy";
  $("#studyTime").textContent = Math.max(5, Math.ceil(words / 40));

  if ($("#autosave").checked) {
    localStorage.setItem("draftDoubt", text);
  }
}

function downloadFile(name, content, type = "text/plain") {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = name;
  link.click();

  URL.revokeObjectURL(url);
}

function addChatMessage(role, text) {
  const message = document.createElement("div");
  message.className = `message ${role}`;
  message.textContent = text;
  $("#chatHistory").appendChild(message);
  $("#chatHistory").scrollTop = $("#chatHistory").scrollHeight;
}

function showPage(id) {
  $$(".page").forEach(page => page.classList.toggle("active", page.id === id));
  $$(".nav-link").forEach(link => link.classList.toggle("active", link.getAttribute("href") === `#${id}`));
}

function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  localStorage.setItem("theme", theme);
  $("#themeToggle").textContent = theme === "dark" ? "Light" : "Dark";
  $("#themeSetting").value = theme;
}

function loadGeneratedFlashcards(topic) {
  state.cards = [
    { front: `What is ${topic}?`, back: `${topic} is the main idea you are trying to understand. Define it in your own words.` },
    { front: `How should you study ${topic}?`, back: "Break it into definition, example, mistake, and practice question." },
    { front: `What proves you understand ${topic}?`, back: "You can explain it simply and apply it to a new example." }
  ];

  state.cardIndex = 0;
  renderFlashcard();
}

function renderFlashcard() {
  const card = state.cards[state.cardIndex];
  $("#flashcard").classList.remove("flipped");
  $("#flashFront").textContent = card.front;
  $("#flashBack").textContent = card.back;
}

function loadGeneratedQuiz(topic) {
  state.quiz = [
    {
      q: `What is the best first step when learning ${topic}?`,
      options: ["Memorize blindly", "Define the core idea", "Skip examples", "Avoid practice"],
      answer: "Define the core idea"
    },
    {
      q: "Which habit improves understanding?",
      options: ["Only copying", "Asking why each step works", "Ignoring mistakes", "Cramming once"],
      answer: "Asking why each step works"
    }
  ];

  state.quizIndex = 0;
  state.quizScore = 0;
  renderQuiz();
}

function renderQuiz() {
  const question = state.quiz[state.quizIndex];
  const progress = ((state.quizIndex + 1) / state.quiz.length) * 100;

  $("#quizProgress").style.width = `${progress}%`;
  $("#quizBox").innerHTML = `
    <h3>${question.q}</h3>
    ${question.options.map(option => `
      <label class="checkbox">
        <input type="radio" name="quizAnswer" value="${option}" />
        ${option}
      </label>
    `).join("")}
  `;
  $("#quizScore").textContent = `Score: ${state.quizScore}/${state.quiz.length}`;
}

function init() {
  features.forEach(feature => {
    const button = document.createElement("button");
    button.className = "feature-card";
    button.type = "button";
    button.textContent = feature;
    button.addEventListener("click", () => runFeature(feature));
    $("#featureGrid").appendChild(button);
  });

  prompts.forEach(prompt => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = prompt;
    button.addEventListener("click", () => {
      $("#chatInput").value = prompt;
      $("#chatInput").focus();
    });
    $("#promptChips").appendChild(button);
  });

  $$(".nav-link, .nav-jump").forEach(link => {
    link.addEventListener("click", event => {
      const id = link.getAttribute("href").replace("#", "");
      showPage(id);
    });
  });

  $("#themeToggle").addEventListener("click", () => {
    const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
  });

  $("#themeSetting").addEventListener("change", event => setTheme(event.target.value));

  $("#fontSize").addEventListener("input", event => {
    document.documentElement.style.fontSize = `${event.target.value}px`;
  });

  $("#questionBody").addEventListener("input", updateStats);

  $("#fileInput").addEventListener("change", event => {
    const files = [...event.target.files].map(file => file.name).join(", ");
    $("#fileStatus").textContent = files || "Future-ready for OCR and document parsing";
  });

  ["dragenter", "dragover"].forEach(type => {
    $("#dropZone").addEventListener(type, event => {
      event.preventDefault();
      $("#dropZone").classList.add("dragover");
    });
  });

  ["dragleave", "drop"].forEach(type => {
    $("#dropZone").addEventListener(type, event => {
      event.preventDefault();
      $("#dropZone").classList.remove("dragover");
    });
  });

  $("#copyBtn").addEventListener("click", () => navigator.clipboard.writeText(state.lastMarkdown));
  $("#printBtn").addEventListener("click", () => window.print());
  $("#pdfBtn").addEventListener("click", () => window.print());
  $("#txtBtn").addEventListener("click", () => downloadFile("ai-doubt-answer.txt", state.lastMarkdown));
  $("#regenerateBtn").addEventListener("click", () => state.lastFeature && runFeature(state.lastFeature));
  $("#bookmarkBtn").addEventListener("click", saveCurrentAnswer);
  $("#saveBtn").addEventListener("click", saveCurrentAnswer);

  $("#shareBtn").addEventListener("click", async () => {
    const shareData = {
      title: "AI Doubt Solver Answer",
      text: state.lastMarkdown || "AI Doubt Solver"
    };

    if (navigator.share) {
      await navigator.share(shareData);
    } else {
      await navigator.clipboard.writeText(shareData.text);
    }
  });

  $("#chatForm").addEventListener("submit", async event => {
    event.preventDefault();

    const message = $("#chatInput").value.trim();
    if (!message) return;

    addChatMessage("user", message);
    $("#chatInput").value = "";

    const result = await generateAnswer(`Follow-up: ${message}`, getDoubtData());
    addChatMessage("assistant", result.markdown.replace(/[#*_`|]/g, "").slice(0, 700));
  });

  $("#sortRecent").addEventListener("change", renderRecent);
  $("#globalSearch").addEventListener("input", () => {
    renderRecent();
    renderSaved();
  });

  $("#studyNotes").addEventListener("input", event => {
    localStorage.setItem("studyNotes", event.target.value);
  });

  $("#exportNotesBtn").addEventListener("click", () => {
    downloadFile("study-notes.txt", $("#studyNotes").value);
  });

  $("#fullscreenBtn").addEventListener("click", () => $("#ask").classList.toggle("fullscreen"));
  $("#splitBtn").addEventListener("click", () => $("#workspace").classList.toggle("split"));

  $("#flipCard").addEventListener("click", () => $("#flashcard").classList.toggle("flipped"));

  $("#prevCard").addEventListener("click", () => {
    state.cardIndex = (state.cardIndex - 1 + state.cards.length) % state.cards.length;
    renderFlashcard();
  });

  $("#nextCard").addEventListener("click", () => {
    state.cardIndex = (state.cardIndex + 1) % state.cards.length;
    renderFlashcard();
  });

  $("#shuffleCards").addEventListener("click", () => {
    state.cards.sort(() => Math.random() - 0.5);
    state.cardIndex = 0;
    renderFlashcard();
  });

  $("#nextQuestion").addEventListener("click", () => {
    const selected = document.querySelector("input[name='quizAnswer']:checked");
    const current = state.quiz[state.quizIndex];

    if (selected && selected.value === current.answer) {
      state.quizScore++;
    }

    state.quizIndex = (state.quizIndex + 1) % state.quiz.length;
    renderQuiz();
  });

  $("#questionBody").value = localStorage.getItem("draftDoubt") || "";
  $("#studyNotes").value = localStorage.getItem("studyNotes") || "";

  setTheme(localStorage.getItem("theme") || "light");
  updateStats();
  renderRecent();
  renderSaved();
  renderFlashcard();
  renderQuiz();
}

init();