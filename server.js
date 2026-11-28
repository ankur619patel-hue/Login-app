require('dotenv').config();
const express = require('express');
const session = require('express-session');
const mysql = require('mysql2/promise');
const path = require('path');

const app = express();
const PORT = 3000;

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME
});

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

app.post('/signup', async (req, res) => {
  const { username, password } = req.body;
  try {
    const [rows] = await pool.query('SELECT id FROM users WHERE username = ?', [username]);
    if (rows.length > 0) {
      return res.redirect('/signup.html?error=exists');
    }
    await pool.query('INSERT INTO users (username, password) VALUES (?, ?)', [username, password]);
    req.session.user = username;
    res.redirect('/dashboard.html');
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

app.post('/login', async (req, res) => {
  const { username, password } = req.body;
  try {
    const [rows] = await pool.query(
      'SELECT id FROM users WHERE username = ? AND password = ?',
      [username, password]
    );
    if (rows.length > 0) {
      req.session.user = username;
      return res.redirect('/dashboard.html');
    }
    res.redirect('/login.html?error=1');
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

app.get('/dashboard.html', requireLogin, (req, res) =>
  res.sendFile(path.join(__dirname, 'public', 'dashboard.html')));

app.get('/me', requireLogin, (req, res) => res.json({ user: req.session.user }));

app.get('/logout', (req, res) =>
  req.session.destroy(() => res.redirect('/login.html')));

app.use(express.static(path.join(__dirname, 'public')));

app.listen(PORT, () => console.log(`Running at http://localhost:${PORT}`));