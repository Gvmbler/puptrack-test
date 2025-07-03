import express from 'express';
import cors from 'cors';
import authRoutes from './routes/authRoutes.js';
import petRoutes from './routes/petRoutes.js';

const app = express();

app.use(cors());
app.use(express.json({ limit: '10mb' })); // Increased limit for image uploads

app.use((req, res, next) => {
  console.log(`[${req.method}] ${req.url}`);
  next();
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/pets', petRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

// Error handling middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

const PORT = parseInt(process.env.PORT || '3000', 10);
const HOST = process.env.HOST || '0.0.0.0';

app.listen({ port: PORT, host: HOST }, () => {
  console.log(`Servidor corriendo en http://${HOST}:${PORT}`);
});