require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 5000;

const start = async () => {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET manquant dans le fichier .env');
  }
  await connectDB();
  app.listen(PORT, () => console.log(`API disponible sur http://localhost:${PORT}`));
};

start().catch((err) => {
  console.error(err.message);
  process.exit(1);
});