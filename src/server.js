const app = require('./app');
const config = require('./config/env');

const port = config.server.port;

app.listen(port, () => {
  console.log(`🚀 Server listening on port ${port}`);
});
