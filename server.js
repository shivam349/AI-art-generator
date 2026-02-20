import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import axios from 'axios';

dotenv.config();

// Initialize Express app
const app = express();

// Get current directory for serving static files
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const PORT = process.env.PORT || 3000;

/**
 * GET /
 * Serves the main HTML page
 */
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

/**
 * Health check endpoint
 */
app.get('/api/health', (req, res) => {
  res.json({ status: 'Server is running' });
});

async function generateHandler(req, res) {
  try {
    const token = process.env.HUGGINGFACE_API_KEY;
    const prompt = String(req.body?.prompt || '').trim();

    if (!token) {
      return res.status(500).json({
        success: false,
        error: 'HUGGINGFACE_API_KEY is not configured on the server'
      });
    }

    if (!prompt) {
      return res.status(400).json({
        success: false,
        error: 'Prompt cannot be empty'
      });
    }

    const hfResponse = await axios.post(
      'https://router.huggingface.co/hf-inference/models/stabilityai/sdxl-turbo',
      {
        inputs: prompt,
        options: { wait_for_model: true }
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        responseType: 'arraybuffer',
        timeout: 120000
      }
    );

    const contentType = hfResponse.headers['content-type'] || 'image/png';
    res.setHeader('Content-Type', contentType);
    return res.send(Buffer.from(hfResponse.data));
  } catch (error) {
    const hfErrorText = error?.response?.data
      ? Buffer.from(error.response.data).toString('utf8')
      : '';

    let message = 'Failed to generate image';

    if (error.code === 'ECONNABORTED') {
      message = 'Image generation timed out. Please try again.';
    } else if (hfErrorText) {
      try {
        const parsed = JSON.parse(hfErrorText);
        message = parsed.error || message;
      } catch {
        message = hfErrorText || message;
      }
    }

    return res.status(502).json({
      success: false,
      error: message
    });
  }
}

/**
 * POST /generate
 * Backend endpoint requested by user code snippet.
 */
app.post('/generate', generateHandler);

/**
 * POST /api/generate-image
 * Backward-compatible endpoint used by existing frontend.
 */
app.post('/api/generate-image', generateHandler);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// Error handler (catch-all)
app.use((err, req, res, next) => {
  console.error('🔴 Unexpected error:', err);
  res.status(500).json({
    success: false,
    error: 'Internal server error'
  });
});

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`
╔══════════════════════════════════════╗
║   🤖 AI Image Generator Server       ║
║   Server running on port ${PORT}      ║
║   Open http://localhost:${PORT}      ║
╚══════════════════════════════════════╝
  `);
  });
}

export default app;
