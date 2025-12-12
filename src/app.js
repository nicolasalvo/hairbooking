const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swaggerJsDoc = require('swagger-jsdoc');
const passport = require('./config/passport');
const path = require('path'); // <--- 1. Importar path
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
    // <--- 2. USAR PATH.JOIN PARA LA RUTA ABSOLUTA
    // Esto busca la carpeta 'routes' que está al lado de 'app.js'
    apis: [path.join(__dirname, 'routes', '*.js')], 
};

const swaggerDocs = swaggerJsDoc(swaggerOptions);

// <--- 3. DEBUG: Añade esto para ver si está leyendo algo
console.log("Rutas detectadas por Swagger:", swaggerDocs.paths); 

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocs));

// Rutas
app.use('/auth', require('./routes/auth'));
// Servicios API
app.use('/services', require('./routes/services'));

// ... resto de tu código (ruta perfil, listen, etc) ...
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