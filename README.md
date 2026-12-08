# Dear Earth,

A live website where people answer one question every 30 minutes.
Answers are saved on the server and appear for everyone in real time.

## Run it on your computer

1. Install [Node.js](https://nodejs.org) (LTS version).
2. In Terminal, go to this folder and run:

```
npm install
npm start
```

3. Open http://localhost:3000 in two browser windows.
   An answer sent in one window shows up in the other right away.

## Files

- `index.html` – page structure
- `style.css` – design
- `script.js` – shows the question, sends answers, adds live response cards
- `server.js` – sends the page, receives answers through WebSocket, saves them to `answers.json`, and sends each new answer to everyone
- `answers.json` – created automatically when the first answer arrives
