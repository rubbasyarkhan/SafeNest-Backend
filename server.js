const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const cors = require('cors');
const cron = require('node-cron');
const User = require('./models/User'); // 👈 Required for the cleanup job

dotenv.config();

const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/user');
const locationRoutes = require('./routes/location');

const app = express();
app.use(cors());
app.use(express.json());

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/location', locationRoutes);

// Test route
app.get('/', (req, res) => {
  res.send('SafeNest API is running ✅');
});

// Connect to MongoDB and start server
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log("✅ Connected to MongoDB Atlas");
    app.listen(process.env.PORT, () =>
      console.log(`🚀 Server running on http://localhost:${process.env.PORT}`)
    );
  })
  .catch((err) => console.error("❌ MongoDB connection failed:", err.message));

// 🧹 CRON JOB: Clear expired location data every minute
cron.schedule('* * * * *', async () => {
  const oneMinuteAgo = new Date(Date.now() - 60 * 1000);

  try {
    const result = await User.updateMany(
      { locationSetAt: { $lt: oneMinuteAgo } },
      { $unset: { location: "", locationSetAt: "" } }
    );

    if (result.modifiedCount > 0) {
      console.log(`🧹 Cleared location for ${result.modifiedCount} user(s).`);
    }
  } catch (err) {
    console.error('❌ Error clearing expired locations:', err);
  }
});
