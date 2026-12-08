// ---------- 1. 질문 목록 ----------
// 30분마다 다음 질문으로 넘어가요. (지금은 6개만, 나중에 48개까지 채우기)

const questions = [
  "What have we taken for granted?",
  "What did you love without knowing it?",
  "What do you remember about the sea?",
  "Who did you think of first?",
  "What should we have said sooner?",
  "What is the last thing you want to say?"
];

// 지금 몇 번째 질문인지: 현재 시간을 30분 단위로 나눈 값
const thirtyMinutes = 30 * 60 * 1000;
const questionIndex = Math.floor(Date.now() / thirtyMinutes) % questions.length;
const questionNumber = String(questionIndex + 1).padStart(3, "0");


// 하루(24시간)가 지날수록 문이 닫히게: 1 = 열림, 0 = 닫힘
const now = new Date();
const minutesToday = now.getHours() * 60 + now.getMinutes();
const open = 1 - minutesToday / 1440;
document.documentElement.style.setProperty("--open", open);


// ---------- 2. HTML 요소 가져오기 ----------

const questionText = document.querySelector("#question-text");
const questionLabel = document.querySelector("#question-label");
const questionNumberText = document.querySelector("#question-number");
const statusText = document.querySelector("#status");
const form = document.querySelector("#answer-form");
const input = document.querySelector("#answer-input");
const charCount = document.querySelector("#char-count");
const responseList = document.querySelector("#response-list");
const responseCount = document.querySelector("#response-count");

questionText.textContent = questions[questionIndex];
questionLabel.textContent = questionNumber;
questionNumberText.textContent = questionNumber;


// ---------- 3. 익명 게스트 번호 ----------

const guestNumber = String(Math.floor(Math.random() * 10000)).padStart(4, "0");


// ---------- 4. 서버와 WebSocket 연결 ----------

let address = "ws://" + location.host;
if (location.protocol === "https:") {
  address = "wss://" + location.host;
}

const socket = new WebSocket(address);

socket.addEventListener("open", function () {
  statusText.textContent = "Live";
});

socket.addEventListener("close", function () {
  statusText.textContent = "Disconnected";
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


// ---------- 5. 답변 보내기 ----------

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
  charCount.textContent = "0 / 280";
});

// 글자 수 세기
input.addEventListener("input", function () {
  charCount.textContent = input.value.length + " / 280";
});


// ---------- 6. 화면에 답변 카드 추가 ----------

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
  guest.textContent = "Guest " + answer.guest;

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

  responseCount.textContent = responseList.children.length;
}

function formatTime(time) {
  const date = new Date(time);
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return hours + ":" + minutes;
}
