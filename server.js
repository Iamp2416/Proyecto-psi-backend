import 'dotenv/config';
import express from 'express';
import cors from 'cors';

import db from './database/models/index.js';
import { RouteServiceProvider } from './src/Provider/RouteServiceProvider.js';

const app = express();

const corsOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',').map(o => o.trim())
  : [];

app.use(
  cors({
    origin: corsOrigins.length ? corsOrigins : true,
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

app.use(express.json());

const startServer = async () => {
  try {
    await db.sequelize.authenticate();
    console.log('Conexión a la base de datos exitosa.');

    if (process.env.NODE_ENV !== 'production') {
      await db.sequelize.sync();
    }

    RouteServiceProvider.registerRoutes(app, db);

    const PORT = process.env.PORT || 4000;
    app.listen(PORT, () => {
      console.log(`Servidor corriendo en puerto ${PORT}`);
    });

  } catch (error) {
    console.error('Error al conectar a la base de datos:', error);
    process.exit(1);
  }
};

startServer();
