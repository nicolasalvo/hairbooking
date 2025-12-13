const express = require('express');
const router = express.Router();
const passport = require('passport');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const pool = require('../config/db');
require('dotenv').config();

const signToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '2h' });
};

// Generador de ID manual
const generateID = () => crypto.randomBytes(10).toString('hex');
// (Removed duplicate and malformed Swagger comment above.)

/**
 * @swagger
 * /auth/register:
 *   post:
 *     summary: Registra un usuario en HairBooking
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *               - nombre
 *               - apellido1
 *               - fecha_nacimiento
 *             properties:
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *               nombre:
 *                 type: string
 *               apellido1:
 *                 type: string
 *               apellido2:
 *                 type: string
 *               fecha_nacimiento:
 *                 type: string
 *                 format: date
 *                 example: "1990-12-31"
 *     responses:
 *       201:
 *         description: Usuario creado exitosamente
 */

router.post('/register', async (req, res) => {
    // Recibimos los campos exactos de tu tabla
    const { email, password, nombre, apellido1, apellido2, fecha_nacimiento } = req.body;

    try {
        // Validar campos obligatorios de tu BD
        if (!email || !password || !nombre || !apellido1 || !fecha_nacimiento) {
            return res.status(400).json({ message: 'Faltan campos obligatorios (email, password, nombre, apellido1, fecha_nacimiento)' });
        }

        // Verificar si existe el correo
        const [exists] = await pool.query('SELECT Correo FROM Usuarios WHERE Correo = ?', [email]);
        if (exists.length > 0) return res.status(400).json({ message: 'El correo ya está registrado' });

        // Hashear password y Generar ID
        const salt = await bcrypt.genSalt(10);
        const hash = await bcrypt.hash(password, salt);
        const newID = generateID(); // ID de 20 chars

        // Insertar en HairBooking
        await pool.query(
            'INSERT INTO Usuarios (ID_Usuario, password, Correo, Nombre, apellido_1, apellido_2, fecha_nacime) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [newID, hash, email, nombre, apellido1, apellido2 || null, fecha_nacimiento]
        );
        
        res.status(201).json({ message: 'Usuario registrado', userId: newID });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: error.message });
    }
});

// --- RUTAS GITHUB ---
router.get('/github', passport.authenticate('github', { scope: ['user:email'] }));

router.get('/github/callback', 
    passport.authenticate('github', { session: false, failureRedirect: '/login' }),
    (req, res) => {
        // Reutilizamos tu función signToken que ya tienes definida arriba
        const token = signToken(req.user.ID_Usuario);
        
        // Mostramos el mismo HTML de éxito que con Google
        res.send(`
            <h1>Login con GitHub Exitoso</h1>
            <p>Copia tu token:</p>
            <textarea cols="50" rows="5">${token}</textarea>
        `);
    }
);
/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Login local
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Retorna el Token JWT
 */
router.post('/login', (req, res, next) => {
    passport.authenticate('local', { session: false }, (err, user, info) => {
        if (err || !user) return res.status(400).json({ message: info?.message || 'Login fallido' });
        
        // Generamos token con el ID_Usuario (que es VARCHAR)
        const token = signToken(user.ID_Usuario);
        res.json({ token, user: { nombre: user.Nombre, email: user.Correo } });
    })(req, res, next);
});

// --- RUTAS GOOGLE ---
router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));

router.get('/google/callback', 
    passport.authenticate('google', { session: false, failureRedirect: '/login' }),
    (req, res) => {
        const token = signToken(req.user.ID_Usuario);
        res.send(`
            <h1>Login Exitoso</h1>
            <p>Copia tu token:</p>
            <textarea cols="50" rows="5">${token}</textarea>
        `);
    }
);



module.exports = router;