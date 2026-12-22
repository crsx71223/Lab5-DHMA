const http = require('http');
const express = require('express');
const cors = require('cors');
const { WebSocketServer } = require('ws');

const app = express();
const HOST = '0.0.0.0';
const PORT = 4000;

app.use(cors({ origin: '*' }));

const RACES = ['goblin', 'orc', 'troll'];

function createRandomMonster() {
  const race = RACES[Math.floor(Math.random() * RACES.length)];
  const stamina = Math.floor(Math.random() * 35) + 30; // 30..64 so fights last long enough for WS events
  const strength = Math.floor(Math.random() * 5) + 2;  // 2..6
  return { race, strength, stamina };
}

function createRandomEvent() {
  const events = [
    {
      type: 'BUFF_STRENGTH',
      delta: Math.floor(Math.random() * 2) + 1,
      message: 'Enemy enters a rage!',
    },
    {
      type: 'BUFF_STAMINA',
      delta: Math.floor(Math.random() * 10) + 5,
      message: 'Enemy drinks a dark tonic!',
    },
  ];
  const chosen = events[Math.floor(Math.random() * events.length)];
  return { ...chosen, id: Date.now(), timestamp: new Date().toISOString() };
}

app.get('/', (_req, res) => {
  res.status(200).type('text/plain').send('Lab 7 Combat Server running');
});

// Optional test flags: /return-monster?delay=6000 or /return-monster?fail=500
app.get('/return-monster', (req, res) => {
  const delayMs = Number(req.query.delay) || 0;
  const failStatus = Number(req.query.fail) || 0;

  setTimeout(() => {
    if (failStatus >= 400 && failStatus <= 599) {
      return res.status(failStatus).json({ error: `Simulated HTTP ${failStatus}` });
    }
    return res.status(200).json(createRandomMonster());
  }, delayMs);
});

const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });

wss.on('connection', (ws) => {
  console.log('[WS] Client connected');

  ws.send(
    JSON.stringify({
      type: 'CONNECTED',
      id: Date.now(),
      message: 'Live combat feed connected.',
    })
  );

  const eventTimer = setInterval(() => {
    if (ws.readyState === ws.OPEN) {
      ws.send(JSON.stringify(createRandomEvent()));
    }
  }, 5000);

  ws.on('message', (raw) => {
    try {
      const msg = JSON.parse(raw.toString());
      if (msg.type === 'SYNC' && ws.readyState === ws.OPEN) {
        ws.send(
          JSON.stringify({
            type: 'SYNC_ACK',
            id: Date.now(),
            message: 'Connection resumed and synchronized.',
          })
        );
      }
    } catch {
      // Ignore malformed client frames
    }
  });

  ws.on('close', () => {
    clearInterval(eventTimer);
    console.log('[WS] Client disconnected');
  });
});

server.listen(PORT, HOST, () => {
  console.log(`Server listening on http://${HOST}:${PORT} (WS: /ws)`);
});