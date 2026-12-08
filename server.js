// Dear Earth, 서버
// 1) index.html, style.css, script.js 파일을 브라우저에 보내주고
// 2) WebSocket으로 답변을 받아서 answers.json에 저장한 뒤
// 3) 접속해 있는 모든 사람에게 바로 보내줘요.

const http = require("http");
const fs = require("fs");
const path = require("path");
const { WebSocketServer } = require("ws");

const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, "answers.json");


// ---------- 저장된 답변 불러오기 ----------

let answers = [];

if (fs.existsSync(DATA_FILE)) {
  answers = JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
}

function saveAnswers() {
  fs.writeFileSync(DATA_FILE, JSON.stringify(answers, null, 2));
}


// ---------- 웹페이지 파일 보내기 ----------

const types = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "text/javascript",
  ".svg": "image/svg+xml"
};

const server = http.createServer(function (request, response) {
  let fileName = request.url;
  if (fileName === "/") {
    fileName = "/index.html";
  }

  const allowed = ["/index.html", "/style.css", "/script.js", "/logo.svg"];
  if (!allowed.includes(fileName)) {
    response.writeHead(404);
    response.end("Not found");
    return;
  }

  const filePath = path.join(__dirname, fileName);
  const type = types[path.extname(fileName)];

  fs.readFile(filePath, function (error, content) {
    if (error) {
      response.writeHead(500);
      response.end("Error");
      return;
    }
    response.writeHead(200, { "Content-Type": type });
    response.end(content);
  });
});


// ---------- WebSocket ----------

const wss = new WebSocketServer({ server: server });

wss.on("connection", function (socket) {
  // 새로 들어온 사람에게 지금까지의 답변 전부 보내기
  socket.send(JSON.stringify({ type: "history", answers: answers }));

  // 누군가 답변을 보냈을 때
  socket.on("message", function (message) {
    const data = JSON.parse(message);

    const text = String(data.text).trim().slice(0, 280);
    if (text === "") {
      return;
    }

    const answer = {
      question: Number(data.question),
      guest: String(data.guest).slice(0, 4),
      text: text,
      time: Date.now()
    };

    answers.push(answer);
    saveAnswers();

    // 접속해 있는 모든 사람에게 보내기
    const outgoing = JSON.stringify({ type: "answer", answer: answer });
    wss.clients.forEach(function (client) {
      if (client.readyState === 1) {
        client.send(outgoing);
      }
    });
  });
});

server.listen(PORT, function () {
  console.log("Dear Earth is running at http://localhost:" + PORT);
});
