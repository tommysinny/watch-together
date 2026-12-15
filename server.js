const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(__dirname + '/public'));

// roomId -> { videoId, playing, time, at, chat[], users: Map(socketId -> name) }
const rooms = new Map();

function getRoom(id) {
  if (!rooms.has(id)) {
    rooms.set(id, { videoId: null, playing: false, time: 0, at: Date.now(), chat: [], users: new Map() });
  }
  return rooms.get(id);
}
const currentTime = (r) => (r.playing ? r.time + (Date.now() - r.at) / 1000 : r.time);
const snapshot = (r) => ({ videoId: r.videoId, playing: r.playing, time: currentTime(r) });
function setState(r, playing, time) {
  r.playing = playing;
  r.time = Math.max(0, Number(time) || 0);
  r.at = Date.now();
}

io.on('connection', (socket) => {
  let roomId = null;
  let room = null;
  let name = 'Гость';

  const say = (text, system = false) => {
    const msg = { name: system ? null : name, text, ts: Date.now(), system };
    room.chat.push(msg);
    if (room.chat.length > 100) room.chat.shift();
    io.to(roomId).emit('chat', msg);
  };
  const sendUsers = () => io.to(roomId).emit('users', [...room.users.values()]);
  const others = (event, payload) => socket.to(roomId).emit(event, payload);

  socket.on('join', ({ room: id, name: n } = {}) => {
    roomId = String(id || '').replace(/[^\w-]/g, '').slice(0, 40);
    if (!roomId) return;
    name = String(n || '').trim().slice(0, 24) || 'Гость';
    room = getRoom(roomId);
    socket.join(roomId);
    room.users.set(socket.id, name);
    socket.emit('init', { state: snapshot(room), chat: room.chat });
    say(`${name} зашёл(а) в комнату`, true);
    sendUsers();
  });

  socket.on('load', ({ videoId } = {}) => {
    if (!room || !/^[\w-]{11}$/.test(videoId || '')) return;
    room.videoId = videoId;
    setState(room, true, 0);
    others('state', snapshot(room));
    say(`${name} включил(а) новое видео`, true);
  });

  socket.on('play', ({ time } = {}) => {
    if (!room) return;
    setState(room, true, time);
    others('state', snapshot(room));
  });

  socket.on('pause', ({ time } = {}) => {
    if (!room) return;
    setState(room, false, time);
    others('state', snapshot(room));
  });

  socket.on('seek', ({ time } = {}) => {
    if (!room) return;
    setState(room, room.playing, time);
    others('state', snapshot(room));
  });

  socket.on('sync', () => room && socket.emit('state', snapshot(room)));

  socket.on('chat', (text) => {
    if (!room) return;
    text = String(text || '').trim().slice(0, 500);
    if (text) say(text);
  });

  socket.on('disconnect', () => {
    if (!room) return;
    room.users.delete(socket.id);
    if (room.users.size === 0) {
      rooms.delete(roomId);
      return;
    }
    say(`${name} вышел(а)`, true);
    sendUsers();
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Запущено: http://localhost:${PORT}`));
