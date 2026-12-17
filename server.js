const express = require('express');
const path = require('path');
const recordsRouter = require('./src/routes/records');
const targetRouter = require('./src/routes/target');
const { ensureDataFiles } = require('./src/store');
const authRouter = require('./src/routes/auth');
const { getUser, initializeAuth } = require('./src/auth');

const app = express();
const port = Number(process.env.PORT) || 3000;

if (process.env.NODE_ENV === 'production') app.set('trust proxy', 1);
ensureDataFiles();
app.use(express.json({ limit: '32kb' }));
app.use('/api/auth', authRouter);
app.use('/api/records', recordsRouter);
app.use('/api/target', targetRouter);
app.get('/healthz', (request, response) => response.status(200).json({ status: 'ok' }));
app.get('/', (request, response) => response.redirect(getUser(request) ? '/index.html' : '/login.html'));
app.get('/index.html', (request, response) => {
  if (!getUser(request)) return response.redirect('/login.html');
  return response.sendFile(path.join(__dirname, 'public', 'index.html'));
});
app.get('/login.html', (request, response) => {
  if (getUser(request)) return response.redirect('/index.html');
  return response.sendFile(path.join(__dirname, 'public', 'login.html'));
});
app.use(express.static(path.join(__dirname, 'public')));

app.use((error, request, response, next) => {
  if (error instanceof SyntaxError && 'body' in error) {
    return response.status(400).json({ error: 'Request body must be valid JSON.' });
  }
  console.error(error);
  return response.status(500).json({ error: 'An unexpected server error occurred.' });
});

initializeAuth().then(() => {
  app.listen(port, () => {
    console.log(`Plastic Waste Reduction Campaign running at http://localhost:${port}`);
  });
}).catch((error) => {
  console.error('Could not initialize authentication:', error);
  process.exitCode = 1;
});
