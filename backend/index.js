const express = require('express');
const cors = require('cors');
const { PrismaClient } = require('@prisma/client');
const path = require('path');

// Esto asegura que cargue el .env correctamente desde la carpeta backend
require('dotenv').config({ path: path.join(__dirname, '.env') });

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 5000;

// Middlewares
app.use(cors());
app.use(express.json());

// 1. OBTENER CONTACTOS (GET)
app.get('/api/contactos', async (req, res) => {
  try {
    const contactos = await prisma.contacto.findMany({
      orderBy: {
        id: 'desc' // Ordenamos por ID para evitar cualquier problema con las fechas
      }
    });
    res.json(contactos);
  } catch (error) {
    console.error("Error en GET:", error);
    res.status(500).json({ error: 'Error al obtener los contactos' });
  }
});

// 2. CREAR CONTACTO (POST)
app.post('/api/contactos', async (req, res) => {
  const { nombre, telefono, direccion, comuna } = req.body;
  
  if (!nombre || !telefono || !direccion || !comuna) {
    return res.status(400).json({ error: 'Todos los campos son obligatorios' });
  }

  try {
    const nuevoContacto = await prisma.contacto.create({
      data: { nombre, telefono, direccion, comuna }
    });
    res.status(201).json(nuevoContacto);
  } catch (error) {
    console.error("Error en POST:", error);
    res.status(500).json({ error: 'Error al guardar el contacto' });
  }
});

// Servidor escuchando
app.listen(PORT, () => {
  console.log(`Servidor de la agenda corriendo en http://localhost:${PORT}`);
});