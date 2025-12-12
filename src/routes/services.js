const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const crypto = require('crypto');

// Helper to generate ID (hex)
const generateID = () => crypto.randomBytes(10).toString('hex');

/**
 * @swagger
 * /services:
 *   get:
 *     summary: Obtiene todos los servicios
 *     tags: [Servicios]
 *     responses:
 *       200:
 *         description: Lista de servicios
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   ID_Servicio:
 *                     type: string
 *                   Nombre:
 *                     type: string
 *                   descripcion:
 *                     type: string
 *                   precio:
 *                     type: number
 *                     format: float
 *                   duracion:
 *                     type: string
 */
router.get('/', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT ID_Servicio, Nombre, descripcion, precio, duracion FROM Servicios');
        return res.json(rows);
    } catch (error) {
        console.error('Error GET /services:', error.message);
        return res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /services/{id}:
 *   get:
 *     summary: Obtiene un servicio por ID
 *     tags: [Servicios]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: El ID del servicio
 *     responses:
 *       200:
 *         description: Servicio retornado
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 ID_Servicio:
 *                   type: string
 *                 Nombre:
 *                   type: string
 *                 descripcion:
 *                   type: string
 *                 precio:
 *                   type: number
 *                   format: float
 *                 duracion:
 *                   type: string
 *       404:
 *         description: Servicio no encontrado
 */
router.get('/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const [rows] = await pool.query('SELECT ID_Servicio, Nombre, descripcion, precio, duracion FROM Servicios WHERE ID_Servicio = ?', [id]);
        if (!rows || rows.length === 0) return res.status(404).json({ message: 'Servicio no encontrado' });
        return res.json(rows[0]);
    } catch (error) {
        console.error('Error GET /services/:id:', error.message);
        return res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /services:
 *   post:
 *     summary: Crea un nuevo servicio
 *     tags: [Servicios]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - Nombre
 *               - descripcion
 *               - precio
 *               - duracion
 *             properties:
 *               Nombre:
 *                 type: string
 *               descripcion:
 *                 type: string
 *               precio:
 *                 type: number
 *                 format: float
 *               duracion:
 *                 type: string
 *                 example: '00:30:00'
 *     responses:
 *       201:
 *         description: Servicio creado
 */
router.post('/', async (req, res) => {
    const { Nombre, descripcion, precio, duracion } = req.body;
    if (!Nombre || !descripcion || precio === undefined || !duracion) {
        return res.status(400).json({ message: 'Faltan campos requeridos (Nombre, descripcion, precio, duracion)' });
    }

    try {
        const newId = generateID();
        await pool.query('INSERT INTO Servicios (ID_Servicio, Nombre, descripcion, precio, duracion) VALUES (?, ?, ?, ?, ?)', [newId, Nombre, descripcion, precio, duracion]);
        return res.status(201).json({ message: 'Servicio creado', id: newId });
    } catch (error) {
        console.error('Error POST /services:', error.message);
        return res.status(500).json({ error: error.message });
    }
});

module.exports = router;
