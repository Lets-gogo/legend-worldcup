(() => {
  "use strict";

  const animals = [
    { id: "bear", name: "곰", emoji: "🐻" },
    { id: "fox", name: "여우", emoji: "🦊" },
    { id: "rabbit", name: "토끼", emoji: "🐰" },
    { id: "cat", name: "고양이", emoji: "🐱" },
    { id: "dog", name: "강아지", emoji: "🐶" },
    { id: "panda", name: "판다", emoji: "🐼" },
    { id: "tiger", name: "호랑이", emoji: "🐯" },
    { id: "lion", name: "사자", emoji: "🦁" },
    { id: "koala", name: "코알라", emoji: "🐨" },
    { id: "penguin", name: "펭귄", emoji: "🐧" },
    { id: "wolf", name: "늑대", emoji: "🐺" },
    { id: "frog", name: "개구리", emoji: "🐸" },
    { id: "monkey", name: "원숭이", emoji: "🐵" },
    { id: "deer", name: "사슴", emoji: "🦌" },
    { id: "hamster", name: "햄스터", emoji: "🐹" },
    { id: "dragon", name: "드래곤", emoji: "🐉" }
  ];

  const homeScreen = document.getElementById("home-screen");
  const tournamentScreen = document.getElementById("tournament-screen");
  const resultArea = document.getElementById("result-area");
  const matchArea = document.querySelector(".match-area");
  const roundLabel = document.getElementById("round-label");
  const matchCount = document.getElementById("match-count");
  const progressPercent = document.getElementById("progress-percent");
  const progressFill = document.getElementById("progress-fill");

  let currentRound = [];
  let nextRound = [];
  let matchIndex = 0;
  let roundNumber = 16;
  let completedMatches = 0;
  let champion = null;
  let eliminatedByRound = { 16: [], 8: [], 4: [], 2: [] };

  const roundNames = { 16: "16강", 8: "8강", 4: "4강", 2: "결승" };

  function shuffle(items) {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function showHome() {
    tournamentScreen.hidden = true;
    homeScreen.hidden = false;
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function showTournament() {
    homeScreen.hidden = true;
    tournamentScreen.hidden = false;
    startTournament();
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function startTournament() {
    currentRound = shuffle(animals);
    nextRound = [];
    matchIndex = 0;
    roundNumber = 16;
    completedMatches = 0;
    champion = null;
    eliminatedByRound = { 16: [], 8: [], 4: [], 2: [] };
    resultArea.hidden = true;
    matchArea.hidden = false;
    renderMatch();
  }

  function renderMatch() {
    if (roundNumber === 1) {
      showChampion();
      return;
    }

    const a = currentRound[matchIndex * 2];
    const b = currentRound[matchIndex * 2 + 1];

    roundLabel.textContent = roundNames[roundNumber] || "우승";
    matchCount.textContent = `${matchIndex + 1} / ${roundNumber / 2} 경기`;
    const totalMatches = 15;
    const percent = Math.round((completedMatches / totalMatches) * 100);
    progressPercent.textContent = `${percent}%`;
    progressFill.style.width = `${percent}%`;

    document.getElementById("match-title").textContent =
      roundNumber === 2 ? "마지막 최애 동료를 선택하세요!" : "어떤 동료가 더 마음에 드나요?";

    document.getElementById("animal-a").textContent = a.emoji;
    document.getElementById("name-a").textContent = a.name;
    document.getElementById("animal-b").textContent = b.emoji;
    document.getElementById("name-b").textContent = b.name;

    document.getElementById("choice-a").querySelector(".choice-number").textContent =
      `후보 ${String(matchIndex * 2 + 1).padStart(2, "0")}`;
    document.getElementById("choice-b").querySelector(".choice-number").textContent =
      `후보 ${String(matchIndex * 2 + 2).padStart(2, "0")}`;
  }

  function chooseWinner(side) {
    const winner = currentRound[matchIndex * 2 + side];
    const loser = currentRound[matchIndex * 2 + (side === 0 ? 1 : 0)];
    eliminatedByRound[roundNumber].push(loser);
    nextRound.push(winner);
    completedMatches++;
    matchIndex++;

    if (matchIndex >= roundNumber / 2) {
      if (nextRound.length === 1) {
        champion = nextRound[0];
        roundNumber = 1;
        renderMatch();
        return;
      }
      currentRound = nextRound;
      nextRound = [];
      roundNumber = currentRound.length;
      matchIndex = 0;
    }
    renderMatch();
  }

  function showChampion() {
    matchArea.hidden = true;
    resultArea.hidden = false;
    roundLabel.textContent = "우승";
    matchCount.textContent = "15 / 15 경기";
    progressPercent.textContent = "100%";
    progressFill.style.width = "100%";
    document.getElementById("winner-animal").textContent = champion.emoji;
    document.getElementById("winner-name").textContent = champion.name;

    const ranking = [
      champion,
      ...eliminatedByRound[2],
      ...eliminatedByRound[4],
      ...eliminatedByRound[8],
      ...eliminatedByRound[16]
    ];
    const rankingList = document.getElementById("ranking-list");
    rankingList.replaceChildren();
    ranking.forEach((animal, index) => {
      const item = document.createElement("li");
      item.className = index === 0 ? "ranking-item ranking-first" : "ranking-item";

      const rank = document.createElement("span");
      rank.className = "ranking-number";
      rank.textContent = `${index + 1}위`;

      const emoji = document.createElement("span");
      emoji.className = "ranking-emoji";
      emoji.textContent = animal.emoji;

      const name = document.createElement("span");
      name.className = "ranking-name";
      name.textContent = animal.name;

      item.append(rank, emoji, name);
      rankingList.append(item);
    });
  }

  document.getElementById("start-button").addEventListener("click", showTournament);
  document.getElementById("home-button").addEventListener("click", showHome);
  document.getElementById("result-home-button").addEventListener("click", showHome);
  document.getElementById("restart-button").addEventListener("click", startTournament);
  document.getElementById("choice-a").addEventListener("click", () => chooseWinner(0));
  document.getElementById("choice-b").addEventListener("click", () => chooseWinner(1));
})();
