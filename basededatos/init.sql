-- --- Base de Datos ---

CREATE DATABASE IF NOT EXISTS HairBooking CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE HairBooking;



-- --- Creación de Tablas ---



-- 1. Tabla Usuarios

CREATE TABLE IF NOT EXISTS Usuarios (

    ID_Usuario VARCHAR(20) PRIMARY KEY,

    password VARCHAR(255) NOT NULL, -- Recomendado aumentar longitud para hashes seguros

    Correo VARCHAR(100) NOT NULL,   -- Aumentado a 100 para correos reales

    Nombre VARCHAR(50) NOT NULL,

    apellido_1 VARCHAR(50) NOT NULL,

    apellido_2 VARCHAR(50),

    fecha_nacime DATE NOT NULL,

    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP

) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;



-- 2. Tabla Empresa

CREATE TABLE IF NOT EXISTS Empresa (

    ID_Empresa INT AUTO_INCREMENT PRIMARY KEY,

    NombreLegal VARCHAR(210) NOT NULL,

    Direccion VARCHAR(210) NOT NULL,

    NumEmpleados INT NOT NULL,

    ID_Usuario VARCHAR(20) NOT NULL,

    FOREIGN KEY (ID_Usuario) REFERENCES Usuarios(ID_Usuario) ON DELETE CASCADE ON UPDATE CASCADE

) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;



-- 3. Tabla Clientes

CREATE TABLE IF NOT EXISTS Clientes (

    ID_Cliente VARCHAR(20) PRIMARY KEY,

    ID_Usuario VARCHAR(20) NOT NULL,

    FOREIGN KEY (ID_Usuario) REFERENCES Usuarios(ID_Usuario) ON DELETE CASCADE ON UPDATE CASCADE

) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;



-- 4. Tabla Servicios

CREATE TABLE IF NOT EXISTS Servicios (

    ID_Servicio CHAR(20) PRIMARY KEY,

    Nombre VARCHAR(50) NOT NULL,

    descripcion VARCHAR(150) NOT NULL,

    precio DECIMAL(10, 2) NOT NULL, -- DECIMAL es mejor que FLOAT para dinero en MariaDB

    duracion TIME NOT NULL

) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;



-- 5. Tabla Productos

CREATE TABLE IF NOT EXISTS Productos (

    ID_producto INT AUTO_INCREMENT PRIMARY KEY,

    ID_Empresa INT NOT NULL,

    Producto VARCHAR(50) NOT NULL,

    Precio DECIMAL(10, 2) NOT NULL,

    Cantidad INT NOT NULL,

    ServicioE BLOB NOT NULL, 

    FOREIGN KEY (ID_Empresa) REFERENCES Empresa(ID_Empresa) ON DELETE CASCADE

) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;



-- 6. Tabla Locales

CREATE TABLE IF NOT EXISTS Locales (

    ID_Local INT AUTO_INCREMENT PRIMARY KEY,

    ID_empresa INT NOT NULL,

    Nombre_local VARCHAR(50) NOT NULL,

    Direccion VARCHAR(210) NOT NULL,

    Telefono VARCHAR(20) NOT NULL,

    Hora_Apertura TIME NOT NULL,

    Hora_Cierre TIME NOT NULL,

    FOREIGN KEY (ID_empresa) REFERENCES Empresa(ID_Empresa) ON DELETE CASCADE

) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;



-- 7. Tabla Pedidos

CREATE TABLE IF NOT EXISTS Pedidos (

    ID_pedido INT AUTO_INCREMENT PRIMARY KEY,

    ID_Cliente VARCHAR(20) NOT NULL,

    FOREIGN KEY (ID_Cliente) REFERENCES Clientes(ID_Cliente)

) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;



-- 8. Tabla Detalle_Pedidos

CREATE TABLE IF NOT EXISTS Detalle_Pedidos (

    ID_pedido INT,

    ID_producto INT,

    Cantidad_pedido INT NOT NULL,

    PRIMARY KEY (ID_pedido, ID_producto),

    FOREIGN KEY (ID_pedido) REFERENCES Pedidos(ID_pedido) ON DELETE CASCADE,

    FOREIGN KEY (ID_producto) REFERENCES Productos(ID_producto)

) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;



-- 9. Tabla Amigos

CREATE TABLE IF NOT EXISTS Amigos (

    ID_Amigo VARCHAR(20),

    ID_Cliente VARCHAR(20),

    PRIMARY KEY (ID_Amigo, ID_Cliente),

    FOREIGN KEY (ID_Cliente) REFERENCES Clientes(ID_Cliente) ON DELETE CASCADE,

    FOREIGN KEY (ID_Amigo) REFERENCES Clientes(ID_Cliente) ON DELETE CASCADE

) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;



-- 10. Tabla Empresas_Servicios

CREATE TABLE IF NOT EXISTS Empresas_Servicios (

    ID_empresa INT,

    ID_Servicio CHAR(20),

    PRIMARY KEY (ID_empresa, ID_Servicio),

    FOREIGN KEY (ID_empresa) REFERENCES Empresa(ID_Empresa) ON DELETE CASCADE,

    FOREIGN KEY (ID_Servicio) REFERENCES Servicios(ID_Servicio) ON DELETE CASCADE

) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;



-- 11. Tabla User_Servicios

CREATE TABLE IF NOT EXISTS User_Servicios (

    ID_User_servicio INT AUTO_INCREMENT PRIMARY KEY,

    ID_Total INT NOT NULL,

    ID_Servicio CHAR(20) NOT NULL,

    ID_Local INT NOT NULL,

    FOREIGN KEY (ID_Servicio) REFERENCES Servicios(ID_Servicio),

    FOREIGN KEY (ID_Local) REFERENCES Locales(ID_Local)

) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;



-- 12. Tabla Citas

CREATE TABLE IF NOT EXISTS Citas (

    ID_Cita INT AUTO_INCREMENT PRIMARY KEY,

    ID_Cliente VARCHAR(20) NOT NULL,

    ID_Local INT NOT NULL,

    ID_Servicio CHAR(20) NOT NULL,

    Fecha_Hora TIMESTAMP NOT NULL,

    Estado VARCHAR(20) NOT NULL,

    Monto DECIMAL(10, 2) NOT NULL, -- Cambiado a DECIMAL para consistencia financiera

    ID_empresa INT NOT NULL,

    FOREIGN KEY (ID_Cliente) REFERENCES Clientes(ID_Cliente),

    FOREIGN KEY (ID_Local) REFERENCES Locales(ID_Local),

    FOREIGN KEY (ID_Servicio) REFERENCES Servicios(ID_Servicio),

    FOREIGN KEY (ID_empresa) REFERENCES Empresa(ID_Empresa)

) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;