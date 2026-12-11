const express = require('express');
const cors = require('cors');
const { notFound, errorHandler } = require('./middlewares/error.middleware');
const authRoutes = require('./routes/auth.routes');
const secteurRoutes = require('./routes/secteur.routes');
const siteRoutes = require('./routes/site.routes');
const interventionRoutes = require('./routes/intervention.routes');
const technicienRoutes = require('./routes/technicien.routes');
const app = express();

app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());
    
//les Routes==============================
app.use('/api/auth', authRoutes);
app.use('/api/secteurs', secteurRoutes);
app.use('/api/sites', siteRoutes);
app.use('/api/interventions', interventionRoutes);
app.use('/api/techniciens', technicienRoutes);
//========================================

app.use(notFound);
app.use(errorHandler);

module.exports = app;