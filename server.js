const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const dataDir = path.join(__dirname, 'data');
const usersFile = path.join(dataDir, 'users.json');
const employeesFile = path.join(dataDir, 'employees.json');

function ensureDataFiles() {
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir);
  }

  if (!fs.existsSync(usersFile)) {
    fs.writeFileSync(usersFile, JSON.stringify([{ username: 'admin', password: 'password' }], null, 2));
  }

  if (!fs.existsSync(employeesFile)) {
    fs.writeFileSync(employeesFile, JSON.stringify({}, null, 2));
  }
}

function readJsonFile(filePath) {
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch (error) {
    return null;
  }
}

function writeJsonFile(filePath, content) {
  fs.writeFileSync(filePath, JSON.stringify(content, null, 2));
}

ensureDataFiles();
app.use(express.json());
app.use(express.static(path.join(__dirname)));

app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ ok: false, message: 'Username and password are required.' });
  }

  const users = readJsonFile(usersFile) || [];
  const user = users.find((item) => item.username === username && item.password === password);
  if (!user) {
    return res.status(401).json({ ok: false, message: 'Invalid username or password.' });
  }

  return res.json({ ok: true, user: { username } });
});

app.post('/api/signup', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ ok: false, message: 'Username and password are required.' });
  }

  const users = readJsonFile(usersFile) || [];
  const exists = users.some((item) => item.username.toLowerCase() === username.toLowerCase());
  if (exists) {
    return res.status(409).json({ ok: false, message: 'Username already exists.' });
  }

  users.push({ username, password });
  writeJsonFile(usersFile, users);
  return res.json({ ok: true, user: { username } });
});

app.get('/api/employees', (req, res) => {
  const { user } = req.query;
  if (!user) {
    return res.status(400).json({ ok: false, message: 'User query parameter is required.' });
  }

  const employees = readJsonFile(employeesFile) || {};
  return res.json(employees[user] || []);
});

app.post('/api/employees', (req, res) => {
  const { user, employee } = req.body;
  if (!user || !employee) {
    return res.status(400).json({ ok: false, message: 'User and employee are required.' });
  }

  const employees = readJsonFile(employeesFile) || {};
  const userEmployees = employees[user] || [];
  const duplicate = userEmployees.some((item) => item.id === employee.id);
  if (duplicate) {
    return res.status(409).json({ ok: false, message: 'Employee ID already exists.' });
  }

  userEmployees.push(employee);
  employees[user] = userEmployees;
  writeJsonFile(employeesFile, employees);
  return res.json({ ok: true, employees: userEmployees });
});

app.delete('/api/employees', (req, res) => {
  const { user, id } = req.query;
  if (!user || !id) {
    return res.status(400).json({ ok: false, message: 'User and employee ID are required.' });
  }

  const employees = readJsonFile(employeesFile) || {};
  const userEmployees = employees[user] || [];
  const filtered = userEmployees.filter((item) => item.id !== id);
  employees[user] = filtered;
  writeJsonFile(employeesFile, employees);
  return res.json({ ok: true, employees: filtered });
});

app.listen(PORT, () => {
  console.log(`Employee management server running at http://localhost:${PORT}`);
});
