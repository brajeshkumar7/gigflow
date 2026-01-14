const { Server } = require('socket.io');

let io;
const userSocketMap = new Map();

const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: process.env.CLIENT_URL,
      credentials: true,
    },
  });

  io.on('connection', (socket) => {
    socket.on('join', (userId) => {
      if (userId) userSocketMap.set(userId, socket.id);
    });

    socket.on('disconnect', () => {
      for (const [userId, sockId] of userSocketMap.entries()) {
        if (sockId === socket.id) {
          userSocketMap.delete(userId);
          break;
        }
      }
    });
  });
};

const attachIo = () => io;

const notifyUser = (userId, event, payload) => {
  if (!io) return;
  const socketId = userSocketMap.get(String(userId));
  if (socketId) {
    io.to(socketId).emit(event, payload);
  }
};

module.exports = { initSocket, attachIo, notifyUser };
