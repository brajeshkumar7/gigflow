require('dotenv').config();
const { createServer } = require('http');
const app = require('./src/server');

const PORT = process.env.PORT || 5000;

const server = createServer(app);

// Initialize socket server
const { initSocket } = require('./src/config/socket');
initSocket(server);

server.listen(PORT, () => {
  console.log(`GigFlow API running on port ${PORT}`);
});
