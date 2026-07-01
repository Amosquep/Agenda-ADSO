import express from 'express';
import mysql from 'mysql2';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Pool de conexiones a MySQL usando variables de entorno
const db = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'agenda_adso',
  port: parseInt(process.env.DB_PORT || '3306'),
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

db.getConnection((err, connection) => {
  if (err) {
    console.error('❌ Error crítico al conectar a MySQL:', err.message);
  } else {
    console.log('🚀 Conexión exitosa a la base de datos MySQL');
    connection.release();
  }
});

// =======================================================
// 1. ENDPOINT: REGISTRAR UN NUEVO USUARIO (POST /api/register)
// =======================================================
app.post('/api/register', (req, res) => {
  const { usuario, password } = req.body;

  if (!usuario || !password || usuario.trim() === '' || password.trim() === '') {
    return res.status(400).json({ success: false, message: 'Todos los campos son obligatorios.' });
  }

  // Verificar si el usuario ya existe en la base de datos
  const checkQuery = 'SELECT usuario FROM usuarios WHERE usuario = ?';
  db.query(checkQuery, [usuario.trim()], (err, results) => {
    if (err) return res.status(500).json({ success: false, message: 'Error interno en el servidor.' });
    if (results.length > 0) {
      return res.status(409).json({ success: false, message: 'El nombre de usuario ya está registrado.' });
    }

    // Insertar credenciales
    const insertQuery = 'INSERT INTO usuarios (usuario, password) VALUES (?, ?)';
    db.query(insertQuery, [usuario.trim(), password], (err) => {
      if (err) return res.status(500).json({ success: false, message: 'Error al registrar el usuario.' });
      return res.status(201).json({ success: true, message: '¡Usuario registrado exitosamente!' });
    });
  });
});

// =======================================================
// 2. ENDPOINT: INICIO DE SESIÓN VALIDADO (POST /api/login)
// =======================================================
app.post('/api/login', (req, res) => {
  const { usuario, password } = req.body;

  if (!usuario || !password || usuario.trim() === '' || password.trim() === '') {
    return res.status(400).json({ success: false, message: 'Usuario y contraseña son obligatorios.' });
  }

  const query = 'SELECT usuario FROM usuarios WHERE usuario = ? AND password = ?';
  db.query(query, [usuario.trim(), password], (err, results) => {
    if (err) return res.status(500).json({ success: false, message: 'Error interno en el servidor.' });
    
    if (results.length > 0) {
      return res.json({ success: true, message: 'Acceso concedido', user: results[0].usuario });
    } else {
      return res.status(401).json({ success: false, message: 'El nombre de usuario o la contraseña son incorrectos.' });
    }
  });
});

// =======================================================
// 3. ENDPOINT: OBTENER CONTACTOS (GET /api/contactos)
// =======================================================
app.get('/api/contactos', (req, res) => {
  db.query('SELECT * FROM contactos ORDER BY id DESC', (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    return res.json(results);
  });
});

// =======================================================
// 4. ENDPOINT: CREAR UN CONTACTO (POST /api/contactos)
// =======================================================
app.post('/api/contactos', (req, res) => {
  const { nombre, telefono, correo, etiqueta } = req.body;

  if (!nombre || !telefono || !correo) {
    return res.status(400).json({ error: 'Campos obligatorios vacíos.' });
  }

  const query = 'INSERT INTO contactos (nombre, telefono, correo, etiqueta) VALUES (?, ?, ?, ?)';
  db.query(query, [nombre.trim(), telefono.trim(), correo.trim(), etiqueta], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    return res.json({ id: result.insertId, nombre, telefono, correo, etiqueta });
  });
});

// =======================================================
// 5. ENDPOINT: ACTUALIZAR UN CONTACTO (PUT /api/contactos/:id)
// =======================================================
app.put('/api/contactos/:id', (req, res) => {
  const { id } = req.params;
  const { nombre, telefono, correo, etiqueta } = req.body;

  const query = 'UPDATE contactos SET nombre = ?, telefono = ?, correo = ?, etiqueta = ? WHERE id = ?';
  db.query(query, [nombre, telefono, correo, etiqueta, id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    return res.json({ message: 'Contacto actualizado en la base de datos.' });
  });
});

// =======================================================
// 6. ENDPOINT: ELIMINAR UN CONTACTO (DELETE /api/contactos/:id)
// =======================================================
app.delete('/api/contactos/:id', (req, res) => {
  const { id } = req.params;
  db.query('DELETE FROM contactos WHERE id = ?', [id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    return res.json({ message: 'Contacto eliminado correctamente.' });
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`📡 Servidor Backend corriendo en http://localhost:${PORT}`);
});