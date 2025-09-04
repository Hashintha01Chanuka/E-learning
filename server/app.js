import express from 'express';
import mongoose from 'mongoose';
import noteRoutes from './routes/noteRoutes.js';
import cors from 'cors';
import feedbackRoutes from './routes/feedbackRoutes.js';
import adminRoutes from "./routes/adminRoutes.js";
import downloadRoutes from './routes/downloadRoutes.js';
const stressWebhookRouter = require('./webhooks/stressWebhook');
const stressSubscriptionRoutes = require('./routes/stressSubscriptionRoutes');


const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());
app.use(cors());

// Add this middleware before your routes
app.use((req, res, next) => {
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  next();
});

mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
  .then(() => console.log('MongoDB connected'))
  .catch((err) => console.log(err));

app.use('/api/notes', noteRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/webhook', stressWebhookRouter);
app.use('/api/stress-subscription', stressSubscriptionRoutes);
app.use("/api/admin", adminRoutes);
app.use('/api/download', downloadRoutes);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});