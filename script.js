// ---------- 1. 질문 목록 ----------
// 하루 24시간을 30분씩 나눠서 48개의 질문을 보여줘요.
// (지금은 6개만 있어서 반복돼요. 나중에 48개까지 채우기)

const questions = [
  "What have we taken for granted?",
  "What did you love without knowing it?",
  "What do you remember about the sea?",
  "Who did you think of first?",
  "What should we have said sooner?",
  "What is the last thing you want to say?"
];


// ---------- 2. HTML 요소 가져오기 ----------

const questionText = document.querySelector("#question-text");
const questionNumberText = document.querySelector("#question-number");
const sealedText = document.querySelector("#sealed");
const archiveStatus = document.querySelector("#archive-status");
const timerText = document.querySelector("#timer");
const countdownText = document.querySelector("#countdown");
const dayClock = document.querySelector("#day-clock");
const atmosphereText = document.querySelector("#atmosphere");
const temperatureText = document.querySelector("#temperature");
const seaText = document.querySelector("#sea");
const dayBar = document.querySelector("#day-bar");
const todayText = document.querySelector("#today");
const statusDot = document.querySelector("#status-dot");

const form = document.querySelector("#answer-form");
const input = document.querySelector("#answer-input");
const responseList = document.querySelector("#response-list");
const responseCount = document.querySelector("#response-count");


// ---------- 3. 지금 시간으로 화면 정하기 ----------

const now = new Date();
const minutesToday = now.getHours() * 60 + now.getMinutes();

// 몇 번째 질문인지 (0 ~ 47)
const questionIndex = Math.floor(minutesToday / 30);
const questionNumber = questionIndex + 1;

questionText.textContent = questions[questionIndex % questions.length];
questionNumberText.textContent = questionNumber;

// 하루가 얼마나 지났는지 (0 ~ 1)
const progress = minutesToday / 1440;

// 1단계 ~ 6단계 (4시간마다 한 단계)
const stage = Math.floor(progress * 6) + 1;

// 봉인된 정도 %
sealedText.textContent = String(Math.floor(progress * 100)).padStart(2, "0");

if (stage > 1) {
  archiveStatus.textContent = "Sealing";
}

// 문이 열린 정도: 하루가 지날수록 닫혀요
document.documentElement.style.setProperty("--open", 1 - progress);

// 오늘 날짜
todayText.textContent = now.getFullYear() + "." + (now.getMonth() + 1) + "." + now.getDate() + " EST";


// ---------- 3-1. 떠다니는 먼지 ----------
// 작은 점 60개를 만들어 화면에 흩뿌려요. 위치, 크기, 속도는 랜덤이에요.

const dust = document.querySelector("#dust");

for (let i = 0; i < 60; i++) {
  const speck = document.createElement("span");
  speck.classList.add("speck");

  const size = Math.random() * 1.5 + 0.6;
  speck.style.width = size + "px";
  speck.style.height = size + "px";
  speck.style.left = Math.random() * 100 + "vw";
  speck.style.top = Math.random() * 100 + "vh";
  speck.style.animationDuration = Math.random() * 20 + 15 + "s";
  speck.style.animationDelay = Math.random() * -30 + "s";
  speck.style.backgroundColor = "rgba(255, 255, 255, " + (Math.random() * 0.6 + 0.3) + ")";

  dust.appendChild(speck);
}


// ---------- 4. 질문 마감까지 남은 시간 (1초마다 업데이트) ----------

function updateTimer() {
  const time = new Date();
  const minutesLeft = 29 - (time.getMinutes() % 30);
  const secondsLeft = 59 - time.getSeconds();

  const mm = String(minutesLeft).padStart(2, "0");
  const ss = String(secondsLeft).padStart(2, "0");

  timerText.textContent = mm + "." + ss;
  countdownText.textContent = "T-" + mm + ":" + ss;

  // 오늘 자정까지 남은 시간 (24시간에서 줄어들어요)
  const secondsToday = time.getHours() * 3600 + time.getMinutes() * 60 + time.getSeconds();
  const dayLeft = 86400 - secondsToday;

  const h = String(Math.floor(dayLeft / 3600)).padStart(2, "0");
  const m = String(Math.floor((dayLeft % 3600) / 60)).padStart(2, "0");
  const s = String(dayLeft % 60).padStart(2, "0");

  dayClock.textContent = h + ":" + m + ":" + s;

  // 지구 상태: 하루가 지날수록 나빠져요 (0 = 자정, 1 = 하루 끝)
  const dayProgress = secondsToday / 86400;
  const atmosphere = 92 - 84 * dayProgress;   // 92% → 8%
  const temperature = 1.2 + 8.6 * dayProgress; // +1.2°C → +9.8°C
  const sea = 0.4 + 5.6 * dayProgress;         // +0.40m → +6.00m

  atmosphereText.textContent = atmosphere.toFixed(1) + "%";
  temperatureText.textContent = "+" + temperature.toFixed(2) + "°C";
  seaText.textContent = "+" + sea.toFixed(2) + "m";
  dayBar.style.width = (dayLeft / 86400) * 100 + "%";
}

updateTimer();
setInterval(updateTimer, 1000);


// ---------- 5. 익명 게스트 번호 ----------

const guestNumber = String(Math.floor(Math.random() * 10000)).padStart(4, "0");
document.querySelector("#guest").textContent = guestNumber;


// ---------- 6. 서버와 WebSocket 연결 ----------

let address = "ws://" + location.host;
if (location.protocol === "https:") {
  address = "wss://" + location.host;
}

const socket = new WebSocket(address);
let total = 0;

socket.addEventListener("open", function () {
  statusDot.classList.add("is-live");
});

socket.addEventListener("close", function () {
  statusDot.classList.remove("is-live");
});

// 서버에서 메시지가 오면 실행
socket.addEventListener("message", function (event) {
  const data = JSON.parse(event.data);

  // 처음 접속했을 때: 지금까지 저장된 답변 전체
  if (data.type === "history") {
    for (let i = 0; i < data.answers.length; i++) {
      addResponse(data.answers[i]);
    }
  }

  // 누군가 새 답변을 보냈을 때
  if (data.type === "answer") {
    addResponse(data.answer);
  }
});


// ---------- 7. 답변 보내기 ----------

form.addEventListener("submit", function (event) {
  event.preventDefault();

  const text = input.value.trim();
  if (text === "") {
    return;
  }

  const answer = {
    question: questionIndex,
    guest: guestNumber,
    text: text
  };

  socket.send(JSON.stringify(answer));
  input.value = "";
});


// ---------- 8. 화면에 답변 카드 추가 ----------

function addResponse(answer) {
  // 지금 질문에 대한 답변만 보여주기
  if (answer.question !== questionIndex) {
    return;
  }

  const item = document.createElement("li");
  item.classList.add("response");

  const meta = document.createElement("p");
  meta.classList.add("response__meta");

  const guest = document.createElement("span");
  guest.textContent = "guest " + answer.guest;

  const time = document.createElement("span");
  time.textContent = formatTime(answer.time);

  const text = document.createElement("p");
  text.classList.add("response__text");
  text.textContent = answer.text;

  meta.appendChild(guest);
  meta.appendChild(time);
  item.appendChild(meta);
  item.appendChild(text);

  // 최신 답변이 맨 위로
  responseList.prepend(item);

  // 카드는 5개까지만 보여주기
  while (responseList.children.length > 5) {
    responseList.lastElementChild.remove();
  }

  total = total + 1;
  responseCount.textContent = total.toLocaleString();
}

function formatTime(time) {
  const date = new Date(time);
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return hours + ":" + minutes;
}
