const express = require('express');
const session = require('express-session');
const path = require('path');

const app = express();
const PORT = 3000;

// Demo user
//const users = { ankur: 'test123' };
const users = { ankur: 'test123', raj: 'abc123' };
app.use(express.urlencoded({ extended: false }));
app.use(session({
  secret: 'change-this-secret',
  resave: false,
  saveUninitialized: false
}));

function requireLogin(req, res, next) {
  if (!req.session.user) return res.redirect('/login.html');
  next();
}

app.get('/', (req, res) => res.redirect('/login.html'));

app.post('/login', (req, res) => {
  const { username, password } = req.body;
  if (users[username] && users[username] === password) {
    req.session.user = username;
    return res.redirect('/dashboard.html');
  }
  res.redirect('/login.html?error=1');
});

// Dashboard fakt login pachi j khule (static serving pehla lakhvu jaruri chhe)
app.get('/dashboard.html', requireLogin, (req, res) =>
  res.sendFile(path.join(__dirname, 'public', 'dashboard.html')));

app.get('/me', requireLogin, (req, res) => res.json({ user: req.session.user }));

app.get('/logout', (req, res) =>
  req.session.destroy(() => res.redirect('/login.html')));

app.use(express.static(path.join(__dirname, 'public')));

app.listen(PORT, () => console.log(`Running at http://localhost:${PORT}`));
