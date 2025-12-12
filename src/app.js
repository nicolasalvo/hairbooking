const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swaggerJsDoc = require('swagger-jsdoc');
const passport = require('./config/passport');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(cors());
app.use(passport.initialize());

// Swagger Config
const swaggerOptions = {
    definition: {
        openapi: '3.0.0',
        info: { title: 'HairBooking API', version: '1.0.0' },
        components: {
            securitySchemes: {
                bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' }
            }
        },
        security: [{ bearerAuth: [] }]
    },
    apis: ['./src/routes/*.js'],
};
const swaggerDocs = swaggerJsDoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocs));

// Rutas
app.use('/auth', require('./routes/auth'));

// Ruta protegida de prueba
app.get('/perfil', passport.authenticate('jwt', { session: false }), (req, res) => {
    res.json({ 
        message: 'Bienvenido a HairBooking', 
        usuario: req.user 
    });
});

app.listen(PORT, () => {
    console.log(`🚀 HairBooking API corriendo en http://localhost:${PORT}`);
    console.log(`📄 Documentación en http://localhost:${PORT}/api-docs`);
});