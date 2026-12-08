const express = require('express');
const cors = require('cors');
const { notFound, errorHandler } = require('./middlewares/error.middleware');
const authRoutes = require('./routes/auth.routes');
const app = express();

app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());

// Routes ici
app.use('/api/auth', authRoutes);
// app.use('/api/users', userRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;