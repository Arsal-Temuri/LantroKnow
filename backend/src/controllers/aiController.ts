import { Request, Response, NextFunction } from 'express';
import { aiService } from '../services/aiService';
import { Question } from '../models/Question';
import { AppError } from '../utils/validators';
import { ApiResponse } from '../types';

export const analyzeSentiment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { text } = req.body as { text: string };

    if (!text || typeof text !== 'string' || text.trim().length === 0) {
      throw new AppError('Text is required and must be a non-empty string', 400, 'INVALID_TEXT');
    }

    const sentiment = await aiService.analyzeSentiment(text);

    res.json({
      success: true,
      data: sentiment,
    } as ApiResponse);
  } catch (error) {
    next(error);
  }
};

export const summarizeThread = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { questionId } = req.body as { questionId: string };

    if (!questionId) {
      throw new AppError('questionId is required', 400, 'MISSING_QUESTION_ID');
    }

    const question = await Question.findById(questionId).populate('answerCount');
    if (!question) {
      throw new AppError('Question not found', 404, 'QUESTION_NOT_FOUND');
    }

    // In a real scenario, you'd fetch the actual answers
    // For now, we'll use the question and a dummy answer
    const summary = await aiService.summarizeThread(question.title, [
      question.description,
    ]);

    res.json({
      success: true,
      data: { summary },
    } as ApiResponse);
  } catch (error) {
    next(error);
  }
};

export const identifyKnowledgeGaps = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Fetch recent questions from database
    const questions = await Question.find()
      .select('title description tags')
      .limit(20)
      .lean();

    if (questions.length === 0) {
      throw new AppError('No questions found', 404, 'NO_QUESTIONS');
    }

    const gaps = await aiService.identifyKnowledgeGaps(questions);

    res.json({
      success: true,
      data: gaps,
    } as ApiResponse);
  } catch (error) {
    next(error);
  }
};

export const generateFAQ = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Fetch most answered questions (frequent Q&As)
    const questions = await Question.find()
      .select('title description tags')
      .sort({ answerCount: -1 })
      .limit(15)
      .lean();

    if (questions.length === 0) {
      throw new AppError('No questions found to generate FAQ', 404, 'NO_QUESTIONS');
    }

    const faq = await aiService.generateFAQ(questions);

    res.json({
      success: true,
      data: faq,
    } as ApiResponse);
  } catch (error) {
    next(error);
  }
};

export const getTrendingTopics = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Fetch recent popular questions
    const questions = await Question.find()
      .select('title description tags views')
      .sort({ views: -1, createdAt: -1 })
      .limit(20)
      .lean();

    if (questions.length === 0) {
      throw new AppError('No questions found to analyze trends', 404, 'NO_QUESTIONS');
    }

    const trends = await aiService.detectTrendingTopics(questions as any);

    res.json({
      success: true,
      data: trends,
    } as ApiResponse);
  } catch (error) {
    next(error);
  }
};
