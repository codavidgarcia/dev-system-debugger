import express from 'express';
import cors from 'cors';
import { initDatabase, saveFeedback, getAllFeedback } from './database.js';
import { captureSystemContext } from './context.js';
import { validateFeedback } from './validation.js';
import { serverConfig } from './config.js';

const app = express();
const PORT = serverConfig.port;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' })); // For screenshots

// Initialize database
initDatabase();

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    version: process.env.VITE_APP_VERSION || '2.0.0',
    uptime: process.uptime()
  });
});

// Get system context
app.get('/api/context', async (req, res) => {
  try {
    const context = await captureSystemContext();
    res.json(context);
  } catch (error) {
    console.error('Error capturing context:', error);
    res.status(500).json({
      error: 'Failed to capture context',
      message: error.message
    });
  }
});

// Submit feedback (with validation)
app.post('/api/feedback', async (req, res) => {
  try {
    // Validate input
    const validation = validateFeedback(req.body);

    if (!validation.success) {
      return res.status(400).json({
        error: 'Validation failed',
        details: validation.errors
      });
    }

    const { feedback, context, screenshot } = validation.data;

    const feedbackData = {
      ...feedback,
      context,
      screenshot,
      timestamp: new Date().toISOString()
    };

    const id = saveFeedback(feedbackData);

    res.json({
      success: true,
      id,
      message: 'Feedback saved successfully'
    });
  } catch (error) {
    console.error('Error saving feedback:', error);
    res.status(500).json({
      error: 'Failed to save feedback',
      message: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// Get all feedback
app.get('/api/feedback', (req, res) => {
  try {
    const feedback = getAllFeedback();
    res.json(feedback);
  } catch (error) {
    console.error('Error getting feedback:', error);
    res.status(500).json({
      error: 'Failed to get feedback',
      message: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// Export feedback as JSON
app.get('/api/feedback/export', (req, res) => {
  try {
    const feedback = getAllFeedback();
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', 'attachment; filename=devcontext-feedback.json');
    res.json(feedback);
  } catch (error) {
    console.error('Error exporting feedback:', error);
    res.status(500).json({
      error: 'Failed to export feedback',
      message: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

app.listen(PORT, () => {
  console.log(`🔍 DevContext Pro Server running on http://localhost:${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
});

