const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const JwtStrategy = require('passport-jwt').Strategy;
const ExtractJwt = require('passport-jwt').ExtractJwt;
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const bcrypt = require('bcryptjs');
const crypto = require('crypto'); // Para generar ID aleatorio
const pool = require('./db');
require('dotenv').config();

// Función auxiliar para generar ID de 20 caracteres (Tu PK es VARCHAR(20))
const generateID = () => crypto.randomBytes(10).toString('hex'); // 10 bytes = 20 chars hex

// 1. ESTRATEGIA LOCAL
passport.use('local', new LocalStrategy({
    usernameField: 'email', // Usamos 'email' del body para buscar en columna 'Correo'
    passwordField: 'password'
}, async (email, password, done) => {
    try {
        const [rows] = await pool.query('SELECT * FROM Usuarios WHERE Correo = ?', [email]);
        if (rows.length === 0) return done(null, false, { message: 'Usuario no encontrado' });

        const user = rows[0];
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return done(null, false, { message: 'Contraseña incorrecta' });

        return done(null, user);
    } catch (error) {
        return done(error);
    }
}));

// 2. ESTRATEGIA JWT
const opts = {
    jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
    secretOrKey: process.env.JWT_SECRET
};

passport.use(new JwtStrategy(opts, async (jwt_payload, done) => {
    try {
        const [rows] = await pool.query('SELECT ID_Usuario, Correo, Nombre FROM Usuarios WHERE ID_Usuario = ?', [jwt_payload.id]);
        if (rows.length > 0) return done(null, rows[0]);
        return done(null, false);
    } catch (error) {
        return done(error, false);
    }
}));

// 3. ESTRATEGIA GOOGLE
passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID || "dummy_id",
    clientSecret: process.env.GOOGLE_CLIENT_SECRET || "dummy_secret",
    callbackURL: "http://localhost:3000/auth/google/callback"
  },
  async (accessToken, refreshToken, profile, done) => {
    try {
        const email = profile.emails[0].value;
        
        // Buscamos por EMAIL
        let [rows] = await pool.query('SELECT * FROM Usuarios WHERE Correo = ?', [email]);

        if (rows.length > 0) {
            return done(null, rows[0]); // Usuario ya existe
        } else {
            // CREAR USUARIO NUEVO DESDE GOOGLE
            // Tu tabla exige campos NOT NULL. Rellenamos con datos de Google o defaults.
            const newUser = {
                ID_Usuario: generateID(), // Generamos ID de 20 chars
                password: await bcrypt.hash(crypto.randomBytes(10).toString('hex'), 10), // Pass aleatoria
                Correo: email,
                Nombre: profile.name.givenName || 'UsuarioGoogle',
                apellido_1: profile.name.familyName || 'ApellidoGoogle',
                apellido_2: null,
                fecha_nacime: '2000-01-01' // Default porque Google no siempre da la fecha y tu BD la exige
            };

            await pool.query(
                'INSERT INTO Usuarios (ID_Usuario, password, Correo, Nombre, apellido_1, apellido_2, fecha_nacime) VALUES (?, ?, ?, ?, ?, ?, ?)',
                [newUser.ID_Usuario, newUser.password, newUser.Correo, newUser.Nombre, newUser.apellido_1, newUser.apellido_2, newUser.fecha_nacime]
            );

            return done(null, newUser);
        }
    } catch (error) {
        return done(error, null);
    }
  }
));

module.exports = passport;