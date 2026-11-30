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
  const { first_name, middle_name, surname, mobile, gender, username, password } = req.body;

  // Browser ni check bypass thai shake, etle server par pan check karo
  if (!first_name || !surname || !/^[0-9]{10}$/.test(mobile) || !gender || !username || !password) {
    return res.redirect('/signup.html?error=missing');
  }

  try {
    const [rows] = await pool.query('SELECT id FROM users WHERE username = ?', [username]);
    if (rows.length > 0) {
      return res.redirect('/signup.html?error=exists');
    }
    await pool.query(
      'INSERT INTO users (first_name, middle_name, surname, mobile, gender, username, password) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [first_name.trim(), (middle_name || '').trim() || null, surname.trim(), mobile.trim(), gender, username, password]
    );
    res.redirect('/login.html?registered=1');
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});
app.post('/forgot', async (req, res) => {
  const { username, mobile, new_password } = req.body;

  if (!username || !/^[0-9]{10}$/.test(mobile) || !new_password || new_password.length < 6) {
    return res.redirect('/forgot.html?error=missing');
  }

  try {
    const [rows] = await pool.query(
      'SELECT id FROM users WHERE username = ? AND mobile = ?',
      [username, mobile]
    );
    if (rows.length === 0) {
      return res.redirect('/forgot.html?error=nomatch');
    }
    await pool.query('UPDATE users SET password = ? WHERE username = ?', [new_password, username]);
    res.redirect('/login.html?reset=1');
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

app.get('/me', requireLogin, async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT username, first_name, middle_name, surname, mobile, gender FROM users WHERE username = ?',
      [req.session.user]
    );
    res.json(rows[0] || { username: req.session.user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});
app.get('/logout', (req, res) =>
  req.session.destroy(() => res.redirect('/login.html')));

app.use(express.static(path.join(__dirname, 'public')));

app.listen(PORT, () => console.log(`Running at http://localhost:${PORT}`));