const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/user');
const gameRoutes = require('./routes/game');
const achievementRoutes = require('./routes/achievement');
const friendRoutes = require('./routes/friend');
const battleRoutes = require('./routes/battle');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/game', gameRoutes);
app.use('/api/achievement', achievementRoutes);
app.use('/api/friend', friendRoutes);
app.use('/api/battle', battleRoutes);

app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Coin Game Server is running' });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});