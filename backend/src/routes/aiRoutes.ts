import { Router } from 'express';
import {
  analyzeSentiment,
  summarizeThread,
  identifyKnowledgeGaps,
  generateFAQ,
  getTrendingTopics,
} from '../controllers/aiController';

const router = Router();

// Analyze sentiment of a given text
router.post('/sentiment', analyzeSentiment);

// Summarize a question-answer thread
router.post('/summary', summarizeThread);

// Identify knowledge gaps across questions
router.get('/gaps', identifyKnowledgeGaps);

// Generate FAQ from frequently asked questions
router.get('/faq', generateFAQ);

// Get trending topics from popular questions
router.get('/trends', getTrendingTopics);

export default router;
