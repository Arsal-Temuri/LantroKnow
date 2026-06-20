import { Router } from 'express';
import {
  createAnswer,
  getAnswersByQuestion,
  voteAnswer,
  acceptAnswer,
} from '../controllers/answerController';

const router = Router();

// Create a new answer
router.post('/', createAnswer);

// Get answers for a question
router.get('/question/:questionId', getAnswersByQuestion);

// Vote on an answer (up/down)
router.post('/:id/vote', voteAnswer);

// Accept an answer (question author only)
router.post('/:id/accept', acceptAnswer);

export default router;
