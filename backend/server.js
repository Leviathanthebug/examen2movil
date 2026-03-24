const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, 'uploads/'),
  filename: (_req, file, cb) =>
    cb(null, `${Date.now()}${path.extname(file.originalname)}`),
});
const upload = multer({ storage });

console.log('Configuración DB:', {
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME
});

const db = mysql.createConnection({
  host:     process.env.DB_HOST     || 'localhost',
  user:     process.env.DB_USER     || 'root',
  password: process.env.DB_PASSWORD || 'basededatos',
  database: process.env.DB_NAME     || 'productos_db',
});

db.connect((err) => {
  if (err) { console.error('Error DB:', err); return; }
  console.log('Conectado a MySQL');
});

app.get('/productos', (_req, res) => {
  db.query('SELECT * FROM productos ORDER BY created_at DESC', (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

app.get('/productos/:id', (req, res) => {
  db.query('SELECT * FROM productos WHERE id = ?', [req.params.id], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!results.length) return res.status(404).json({ error: 'Producto no encontrado' });
    res.json(results[0]);
  });
});

app.post('/productos', upload.single('foto'), (req, res) => {
  const { nombre, descripcion, precio, estado, categoria } = req.body;
  const url_fotografia = req.file
    ? `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`
    : null;

  db.query(
    `INSERT INTO productos (nombre, descripcion, precio, estado, categoria, url_fotografia)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [nombre, descripcion, precio, estado, categoria, url_fotografia],
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json({ id: result.insertId, mensaje: 'Producto creado correctamente' });
    }
  );
});

app.delete('/items/:id', (req, res) => {
  db.query('DELETE FROM productos WHERE id = ?', [req.params.id], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!result.affectedRows) return res.status(404).json({ error: 'Producto no encontrado' });
    res.json({ mensaje: 'Producto eliminado correctamente' });
  });
});

const PORT = process.env.PORT || 8081;
app.listen(PORT, () => console.log(`Servidor en puerto ${PORT}`));
