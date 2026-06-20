import { Router } from 'express';
import {
  createQuestion,
  getQuestions,
  getQuestionById,
  voteQuestion,
  getUnresolvedQuestions,
  getContributors,
  getMostViewedQuestions,
} from '../controllers/questionController';

const router = Router();

// Create a new question
router.post('/', createQuestion);

// Get all questions with filtering, search, and pagination
router.get('/', getQuestions);

// Get unresolved questions
router.get('/unresolved/list', getUnresolvedQuestions);

// Get top contributors
router.get('/contributors/top', getContributors);

// Get most viewed questions
router.get('/viewed/top', getMostViewedQuestions);

// Get a single question by ID (also increments view count)
router.get('/:id', getQuestionById);

// Vote on a question (up/down)
router.post('/:id/vote', voteQuestion);

export default router;
