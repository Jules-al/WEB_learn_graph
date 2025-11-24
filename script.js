const state = {
  nodeCount: 5,
  directed: false,
  adjacency: new Map(),
};

const selectors = {
  nodeCountInput: document.querySelector("#node-count"),
  resetBtn: document.querySelector("#reset-graph"),
  directedCheckbox: document.querySelector("#directed"),
  edgeFrom: document.querySelector("#edge-from"),
  edgeTo: document.querySelector("#edge-to"),
  addEdgeBtn: document.querySelector("#add-edge"),
  adjacencyList: document.querySelector("#adjacency-list"),
  adjacencyMatrix: document.querySelector("#adjacency-matrix"),
  degreeList: document.querySelector("#degree-list"),
  bfsStart: document.querySelector("#bfs-start"),
  bfsBtn: document.querySelector("#run-bfs"),
  bfsResult: document.querySelector("#bfs-result"),
  quizQuestion: document.querySelector("#quiz-question"),
  quizOptions: document.querySelector("#quiz-options"),
  quizNext: document.querySelector("#next-question"),
  quizReset: document.querySelector("#reset-quiz"),
  quizTopic: document.querySelector("#quiz-topic"),
  quizProgress: document.querySelector("#quiz-progress"),
  quizScore: document.querySelector("#quiz-score"),
  quizFeedback: document.querySelector("#quiz-feedback"),
};

const quizData = [
  {
    question: "Quelle représentation est la plus économe pour un graphe clairsemé ?",
    options: [
      "La matrice d'adjacence",
      "La liste d'adjacence",
      "L'arbre couvrant",
      "Le graphe complet",
    ],
    answer: 1,
    explanation: "La liste d'adjacence ne stocke que les arêtes existantes.",
    topic: "Représentations",
  },
  {
    question: "Le parcours BFS est particulièrement adapté pour…",
    options: [
      "Trouver un cycle",
      "Calculer un arbre couvrant minimal",
      "Trouver un plus court chemin (non pondéré)",
      "Colorer un graphe",
    ],
    answer: 2,
    explanation: "BFS explore par couches et renvoie une distance minimale en nombre d'arêtes.",
    topic: "Algorithmes",
  },
  {
    question: "Quelle propriété définit un graphe biparti ?",
    options: [
      "Tous les sommets ont le même degré",
      "Les sommets sont séparés en deux ensembles sans lien interne",
      "Toutes les arêtes ont le même poids",
      "Le graphe est orienté",
    ],
    answer: 1,
    explanation: "Dans un graphe biparti, chaque arête relie deux ensembles disjoints.",
    topic: "Typologie",
  },
  {
    question: "Dans un graphe complet Kₙ, combien d'arêtes y a-t-il ?",
    options: [
      "n",
      "n²",
      "n(n - 1) / 2",
      "2n",
    ],
    answer: 2,
    explanation: "Chaque sommet est relié aux n-1 autres, d'où n(n-1)/2 arêtes.",
    topic: "Typologie",
  },
  {
    question: "Que représente le degré d'un sommet dans un graphe non orienté ?",
    options: [
      "Le nombre de cycles passant par ce sommet",
      "Le nombre d'arêtes incidentes à ce sommet",
      "Le nombre total de sommets du graphe",
      "La longueur maximale d'un chemin",
    ],
    answer: 1,
    explanation: "Le degré correspond aux arêtes qui touchent le sommet.",
    topic: "Fondamentaux",
  },
  {
    question: "Quel algorithme est conçu pour trouver un arbre couvrant de coût minimal ?",
    options: [
      "Bellman-Ford",
      "Prim",
      "Floyd-Warshall",
      "Tarjan",
    ],
    answer: 1,
    explanation: "Prim (comme Kruskal) construit un arbre couvrant de poids minimal.",
    topic: "Algorithmes",
  },
  {
    question: "Dans une matrice d'adjacence, que vaut l'entrée (i,j) ?",
    options: [
      "La somme des degrés i et j",
      "1 si une arête relie i à j, sinon 0",
      "Le poids total du graphe",
      "Toujours 0 dans un graphe simple",
    ],
    answer: 1,
    explanation: "La matrice encode la présence d'arêtes entre les sommets.",
    topic: "Représentations",
  },
  {
    question: "Quelle structure utilise-t-on pour représenter efficacement un graphe très dense ?",
    options: [
      "Une liste d'adjacence",
      "Un tas binaire",
      "Une matrice d'adjacence",
      "Un arbre binaire",
    ],
    answer: 2,
    explanation: "La matrice d'adjacence est adaptée aux graphes denses malgré son coût mémoire.",
    topic: "Représentations",
  },
];

let currentQuizIndex = 0;
let quizLocked = false;
let currentQuizTopic = "";
let quizScore = 0;
let questionsAnswered = 0;
let quizPool = [];

function initGraph(n = state.nodeCount) {
  state.nodeCount = Math.max(2, Math.min(12, Number(n) || 5));
  state.adjacency = new Map();
  for (let i = 1; i <= state.nodeCount; i++) {
    state.adjacency.set(`S${i}`, new Set());
  }
  selectors.nodeCountInput.value = state.nodeCount;
  updateSelectors();
  renderGraphData();
}

function updateSelectors() {
  const options = Array.from({ length: state.nodeCount }, (_, i) => {
    const value = `S${i + 1}`;
    return `<option value="${value}">${value}</option>`;
  }).join("");
  selectors.edgeFrom.innerHTML = options;
  selectors.edgeTo.innerHTML = options;
  selectors.bfsStart.innerHTML = options;
}

function addEdge() {
  const from = selectors.edgeFrom.value;
  const to = selectors.edgeTo.value;
  if (!from || !to) return;
  if (from === to) {
    selectors.bfsResult.textContent = "Pas de boucle ici, choisis deux sommets distincts.";
    return;
  }
  state.adjacency.get(from).add(to);
  if (!selectors.directed.checked) {
    state.adjacency.get(to).add(from);
  }
  renderGraphData();
}

function renderGraphData() {
  renderAdjacencyList();
  renderMatrix();
  renderDegrees();
  selectors.bfsResult.textContent = "";
}

function renderAdjacencyList() {
  const content = Array.from(state.adjacency.entries())
    .map(([node, neighbors]) => `${node} → ${Array.from(neighbors).join(", ") || "∅"}`)
    .join("\n");
  selectors.adjacencyList.textContent = content;
}

function renderMatrix() {
  const nodes = Array.from(state.adjacency.keys());
  const headerRow = `<tr><th></th>${nodes.map((n) => `<th>${n}</th>`).join("")}</tr>`;
  const rows = nodes
    .map((rowNode) => {
      const cells = nodes
        .map((colNode) => (state.adjacency.get(rowNode).has(colNode) ? "1" : "0"))
        .map((value) => `<td>${value}</td>`)
        .join("");
      return `<tr><th>${rowNode}</th>${cells}</tr>`;
    })
    .join("");
  selectors.adjacencyMatrix.innerHTML = headerRow + rows;
}

function renderDegrees() {
  const entries = Array.from(state.adjacency.entries()).map(([node, neighbors]) => {
    const inDegree = Array.from(state.adjacency.values()).filter((set) => set.has(node)).length;
    return { node, outDegree: neighbors.size, inDegree };
  });
  selectors.degreeList.innerHTML = entries
    .map(
      ({ node, outDegree, inDegree }) =>
        `<li><strong>${node}</strong> — degré sortant : ${outDegree}, degré entrant : ${inDegree}</li>`,
    )
    .join("");
}

function runBfs() {
  const start = selectors.bfsStart.value;
  if (!start) return;
  const visited = new Set([start]);
  const queue = [start];
  const order = [];
  while (queue.length) {
    const node = queue.shift();
    order.push(node);
    for (const neighbor of state.adjacency.get(node)) {
      if (!visited.has(neighbor)) {
        visited.add(neighbor);
        queue.push(neighbor);
      }
    }
  }
  selectors.bfsResult.textContent = `Ordre de visite : ${order.join(" → ")}`;
}

function shuffle(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

function updateScoreboard() {
  const total = quizPool.length || 0;
  const nextIndex = Math.min(questionsAnswered + 1, total);
  selectors.quizProgress.textContent = total ? `${nextIndex} / ${total}` : "0 / 0";
  selectors.quizScore.textContent = `${quizScore} / ${total}`;
}

function loadQuizQuestion() {
  selectors.quizFeedback.textContent = "";
  selectors.quizOptions.innerHTML = "";
  selectors.quizQuestion.textContent = "";
  quizLocked = false;
  selectors.quizNext.disabled = true;
  selectors.quizNext.textContent =
    questionsAnswered >= quizPool.length ? "Terminé" : "Question suivante";

  if (!quizPool.length) {
    selectors.quizQuestion.textContent =
      "Aucune question pour ce thème. Choisis-en un autre.";
    return;
  }

  if (questionsAnswered >= quizPool.length) {
    selectors.quizQuestion.textContent =
      "Tu as répondu à toutes les questions de ce thème. Relance le quiz ou change de thème.";
    return;
  }

  const current = quizPool[currentQuizIndex];
  selectors.quizQuestion.textContent = current.question;
  selectors.quizOptions.innerHTML = current.options
    .map(
      (option, idx) =>
        `<button data-index="${idx}" class="quiz-option">${option}</button>`,
    )
    .join("");
  updateScoreboard();
}

function handleQuizClick(event) {
  const button = event.target.closest("button[data-index]");
  if (!button || quizLocked) return;
  quizLocked = true;
  const idx = Number(button.dataset.index);
  const current = quizPool[currentQuizIndex];
  const isCorrect = idx === current.answer;
  if (isCorrect) {
    quizScore += 1;
  }
  questionsAnswered += 1;
  selectors.quizFeedback.textContent = isCorrect
    ? "✅ Bonne réponse !"
    : `❌ Ce n'est pas ça. ${current.explanation}`;
  if (!isCorrect) {
    button.style.borderColor = "#ef4444";
  } else {
    button.style.borderColor = "#22c55e";
  }
  updateScoreboard();
  if (questionsAnswered >= quizPool.length) {
    selectors.quizNext.disabled = true;
    selectors.quizNext.textContent = "Terminé";
    selectors.quizFeedback.textContent +=
      " 🎉 Tu as terminé ce thème. Clique sur « Recommencer » ou change de thème.";
  } else {
    selectors.quizNext.disabled = false;
  }
}

function nextQuizQuestion() {
  if (questionsAnswered >= quizPool.length) {
    selectors.quizFeedback.textContent =
      "Thème terminé ! Utilise « Recommencer » ou choisis un autre thème.";
    return;
  }
  currentQuizIndex = questionsAnswered;
  loadQuizQuestion();
}

function resetQuiz() {
  quizScore = 0;
  questionsAnswered = 0;
  currentQuizIndex = 0;
  quizLocked = false;
  quizPool = shuffle(
    quizData.filter((item) => item.topic === currentQuizTopic),
  );
  updateScoreboard();
  loadQuizQuestion();
}

function populateQuizTopics() {
  const topics = Array.from(new Set(quizData.map((item) => item.topic)));
  selectors.quizTopic.innerHTML = topics
    .map((topic) => `<option value="${topic}">${topic}</option>`)
    .join("");
  currentQuizTopic = topics[0] || "";
  selectors.quizTopic.value = currentQuizTopic;
}

function initQuiz() {
  populateQuizTopics();
  resetQuiz();
}

function registerEvents() {
  selectors.nodeCountInput.addEventListener("change", (event) => {
    initGraph(Number(event.target.value));
  });
  selectors.resetBtn.addEventListener("click", () => initGraph(state.nodeCount));
  selectors.addEdgeBtn.addEventListener("click", addEdge);
  selectors.bfsBtn.addEventListener("click", runBfs);
  selectors.quizOptions.addEventListener("click", handleQuizClick);
  selectors.quizNext.addEventListener("click", nextQuizQuestion);
  selectors.quizReset.addEventListener("click", resetQuiz);
  selectors.quizTopic.addEventListener("change", (event) => {
    currentQuizTopic = event.target.value;
    resetQuiz();
  });
}

function main() {
  initGraph();
  initQuiz();
  registerEvents();
}

document.addEventListener("DOMContentLoaded", main);


