import { randomUUID } from 'crypto';
import fs from 'fs';
import path from 'path';

const DB_FILE = 'feedback.json';

// Initialize database file if it doesn't exist
export function initDatabase() {
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify([], null, 2));
    console.log('✅ Database file created');
  } else {
    console.log('✅ Database file loaded');
  }
}

// Read all feedback from file
function readFeedback() {
  try {
    const data = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading feedback:', error);
    return [];
  }
}

// Write feedback to file
function writeFeedback(feedback) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(feedback, null, 2));
  } catch (error) {
    console.error('Error writing feedback:', error);
  }
}

export function saveFeedback(feedbackData) {
  const id = randomUUID();
  const feedback = readFeedback();

  const newFeedback = {
    id,
    type: feedbackData.type,
    severity: feedbackData.severity,
    title: feedbackData.title,
    description: feedbackData.description,
    steps: feedbackData.steps,
    expected: feedbackData.expected,
    actual: feedbackData.actual,
    context: feedbackData.context,
    screenshot: feedbackData.screenshot || null,
    timestamp: feedbackData.timestamp,
    created_at: new Date().toISOString()
  };

  feedback.unshift(newFeedback); // Add to beginning
  writeFeedback(feedback);

  console.log(`✅ Feedback saved with ID: ${id}`);
  return id;
}

export function getAllFeedback() {
  return readFeedback();
}

export function getFeedbackById(id) {
  const feedback = readFeedback();
  return feedback.find(f => f.id === id) || null;
}
