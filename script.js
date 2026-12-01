// 레츠고! 레전드! 최애 동료 월드컵
// 현재 참여자 수는 시연용 고정 수치이며 실제 서버 집계가 아닙니다.

const characters = [
  { id: 1, name: "요정 루나", emoji: "🧚" },
  { id: 2, name: "기사 루크", emoji: "🛡️" },
  { id: 3, name: "꼬마 드래곤", emoji: "🐲" },
  { id: 4, name: "그림자 냥이", emoji: "🐈‍⬛" },
  { id: 5, name: "유니콘 루미", emoji: "🦄" },
  { id: 6, name: "초록 슬라임", emoji: "🟢" },
  { id: 7, name: "불꽃 여우", emoji: "🦊" },
  { id: 8, name: "숲속 곰돌이", emoji: "🐻" },
  { id: 9, name: "밤의 정령", emoji: "👻" },
  { id: 10, name: "별빛 친구", emoji: "⭐" },
  { id: 11, name: "마법사 모모", emoji: "🧙" },
  { id: 12, name: "눈꽃 펭귄", emoji: "🐧" },
  { id: 13, name: "버섯 요정", emoji: "🍄" },
  { id: 14, name: "아기 유니콘", emoji: "🐴" },
  { id: 15, name: "용감한 토끼", emoji: "🐰" },
  { id: 16, name: "별의 수호자", emoji: "🌟" }
];

const DEMO_COUNT = 1258;
const STORAGE_KEY = "legend_worldcup_v1";
const REWARD_TARGETS = [500, 1000, 2000, 3000];

const homeScreen = document.getElementById("homeScreen");
const gameScreen = document.getElementById("gameScreen");
const resultScreen = document.getElementById("resultScreen");

let currentRound = [];
let nextRound = [];
let eliminatedByRound = [];
let matchIndex = 0;
let roundNumber = 1;
let currentMatch = [];

function showScreen(screen) {
  [homeScreen, gameScreen, resultScreen].forEach(el => el.classList.add("hidden"));
  screen.classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function renderParticipantCount() {
  document.getElementById("participantCount").textContent = DEMO_COUNT.toLocaleString("ko-KR");

  REWARD_TARGETS.forEach(target => {
    const percent = Math.min((DEMO_COUNT / target) * 100, 100);
    const bar = document.getElementById(`rewardBar${target}`);
    bar.style.width = `${percent}%`;

    if (DEMO_COUNT >= target) {
      const status = document.getElementById(`rewardStatus${target}`);
      if (status) status.textContent = "달성 완료!";
      const percentEl = document.getElementById(`rewardPercent${target}`);
      if (percentEl) percentEl.textContent = "100%";
    } else {
      const remaining = target - DEMO_COUNT;
      const percentEl = document.getElementById(`rewardPercent${target}`);
      const status = document.getElementById(`rewardStatus${target}`);
      if (percentEl) percentEl.textContent = `${percent.toFixed(1)}%`;
      if (status) status.textContent = `${remaining.toLocaleString("ko-KR")}명 남음`;
    }
  });

  const nextTarget = REWARD_TARGETS.find(target => DEMO_COUNT < target);
  document.getElementById("nextGoalMessage").textContent = nextTarget
    ? `🎁 다음 목표까지 ${(nextTarget - DEMO_COUNT).toLocaleString("ko-KR")}명 남았습니다!`
    : "🎉 모든 보상 목표를 달성했습니다!";
}

function startWorldCup() {
  const previous = localStorage.getItem(STORAGE_KEY);
  if (previous && !confirm("이전에 진행한 월드컵 기록이 있습니다. 새로 시작할까요?")) return;

  currentRound = shuffle(characters);
  nextRound = [];
  eliminatedByRound = [];
  matchIndex = 0;
  roundNumber = 1;
  showScreen(gameScreen);
  renderMatch();
}

function getRoundLabel(count) {
  if (count === 16) return "16강";
  if (count === 8) return "8강";
  if (count === 4) return "4강";
  if (count === 2) return "결승";
  return "최종";
}

function renderMatch() {
  if (currentRound.length === 1) {
    finishWorldCup(currentRound[0]);
    return;
  }

  const totalMatches = currentRound.length / 2;
  currentMatch = [currentRound[matchIndex * 2], currentRound[matchIndex * 2 + 1]];

  document.getElementById("roundName").textContent = getRoundLabel(currentRound.length);
  document.getElementById("matchNumber").textContent = `${matchIndex + 1} / ${totalMatches}`;
  document.getElementById("progressBar").style.width = `${(matchIndex / totalMatches) * 100}%`;

  setChoice("left", currentMatch[0]);
  setChoice("right", currentMatch[1]);
}

function setChoice(side, character) {
  document.getElementById(`${side}Emoji`).textContent = character.emoji;
  document.getElementById(`${side}Name`).textContent = character.name;
}

function selectWinner(winner) {
  const loser = currentMatch.find(character => character.id !== winner.id);
  nextRound.push(winner);

  const roundSize = currentRound.length;
  if (!eliminatedByRound[roundSize]) eliminatedByRound[roundSize] = [];
  eliminatedByRound[roundSize].push(loser);

  matchIndex++;
  if (matchIndex < currentRound.length / 2) {
    renderMatch();
    return;
  }

  currentRound = [...nextRound];
  nextRound = [];
  matchIndex = 0;
  roundNumber++;
  renderMatch();
}

function createRanking(winner) {
  const ranking = [winner];
  const finalLosers = eliminatedByRound[2] || [];
  const semiLosers = eliminatedByRound[4] || [];
  const quarterLosers = eliminatedByRound[8] || [];
  const round16Losers = eliminatedByRound[16] || [];

  // 결승 패자 2위, 4강 패자 공동 3~4위, 이후 탈락 라운드별 순위
  ranking.push(...finalLosers);
  ranking.push(...semiLosers);
  ranking.push(...quarterLosers);
  ranking.push(...round16Losers);

  // 모든 캐릭터가 정확히 한 번 포함되도록 중복 및 누락 방어
  const seen = new Set();
  const unique = ranking.filter(item => {
    if (!item || seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });
  characters.forEach(item => {
    if (!seen.has(item.id)) unique.push(item);
  });
  return unique;
}

function finishWorldCup(winner) {
  const ranking = createRanking(winner);
  document.getElementById("winnerEmoji").textContent = winner.emoji;
  document.getElementById("winnerName").textContent = winner.name;

  const rankingList = document.getElementById("rankingList");
  rankingList.innerHTML = "";
  ranking.forEach((character, index) => {
    const li = document.createElement("li");
    li.className = index < 3 ? `rank-top rank-${index + 1}` : "";
    li.innerHTML = `<span class="rank-number">${index + 1}</span><span class="rank-emoji">${character.emoji}</span><span class="rank-name"></span>${index === 0 ? '<span class="rank-crown">👑</span>' : ""}`;
    li.querySelector(".rank-name").textContent = character.name;
    rankingList.appendChild(li);
  });

  localStorage.setItem(STORAGE_KEY, JSON.stringify({
    winnerId: winner.id,
    ranking: ranking.map(item => item.id),
    completedAt: new Date().toISOString()
  }));
  showScreen(resultScreen);
}

function goHome() {
  showScreen(homeScreen);
}

document.getElementById("startBtn").addEventListener("click", startWorldCup);
document.getElementById("leftChoice").addEventListener("click", () => selectWinner(currentMatch[0]));
document.getElementById("rightChoice").addEventListener("click", () => selectWinner(currentMatch[1]));
document.getElementById("homeBtn").addEventListener("click", goHome);
document.getElementById("resultHomeBtn").addEventListener("click", goHome);
document.getElementById("resultHomeTextBtn").addEventListener("click", goHome);
document.getElementById("restartBtn").addEventListener("click", startWorldCup);

renderParticipantCount();
