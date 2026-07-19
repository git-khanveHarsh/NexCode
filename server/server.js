import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import compileRoutes from './routes/compile.js';
import authRoutes from './routes/auth.js';
import snippetRoutes from './routes/snippets.js';

dotenv.config();
console.log(process.env.MONGODB_URI);
console.log(process.env.JUDGE0_API_URL);

const app = express();
app.use(cors());
app.use(express.json());

// Bind programmatic access paths
app.use('/api/compiler', compileRoutes);
// Add to your existing app.use middleware list:
app.use('/api/auth', authRoutes);
app.use('/api/snippets', snippetRoutes);

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/compiler_db';

mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('🔌 Distributed persistence grid connection established successfully.');
    app.listen(PORT, () => console.log(`🚀 Gateway server running on port: ${PORT}`));
  })
  .catch(err => {
    console.error('❌ Mongoose operational connection initialization error: ', err);
  });