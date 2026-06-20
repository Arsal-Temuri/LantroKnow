import { Request, Response, NextFunction } from 'express';
import { Answer } from '../models/Answer';
import { Question } from '../models/Question';
import { User } from '../models/User';
import { AppError, validateContent } from '../utils/validators';
import { ApiResponse } from '../types';
import { Types } from 'mongoose';

export const createAnswer = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { questionId, content } = req.body;
    const userId = req.user.id;

    if (!Types.ObjectId.isValid(questionId)) {
      throw new AppError('Invalid question ID', 400, 'INVALID_QUESTION_ID');
    }

    if (!validateContent(content)) {
      throw new AppError('Invalid content', 400, 'INVALID_CONTENT');
    }

    // Verify question exists
    const question = await Question.findById(questionId);
    if (!question) {
      throw new AppError('Question not found', 404, 'QUESTION_NOT_FOUND');
    }

    const answer = await Answer.create({
      content,
      questionId,
      authorId: userId,
    });

    // Increment answer count on question
    await Question.updateOne({ _id: questionId }, { $inc: { answerCount: 1 } });

    // Populate author info
    await answer.populate('authorId', 'name');

    res.status(201).json({
      success: true,
      data: answer,
    } as ApiResponse);
  } catch (error) {
    next(error);
  }
};

export const getAnswersByQuestion = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { questionId } = req.params;
    const { page = '1', limit = '20' } = req.query;

    if (!Types.ObjectId.isValid(questionId)) {
      throw new AppError('Invalid question ID', 400, 'INVALID_QUESTION_ID');
    }

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.max(1, Math.min(100, Number(limit) || 20));
    const skip = (pageNum - 1) * limitNum;

    const [answers, total] = await Promise.all([
      Answer.find({ questionId })
        .populate('authorId', 'name')
        .sort({ votes: -1, createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Answer.countDocuments({ questionId }),
    ]);

    res.json({
      success: true,
      data: answers,
      pagination: {
        currentPage: pageNum,
        totalPages: Math.ceil(total / limitNum),
        totalItems: total,
        itemsPerPage: limitNum,
      },
    } as ApiResponse);
  } catch (error) {
    next(error);
  }
};

export const voteAnswer = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { voteType } = req.body as { voteType: 'up' | 'down' };
    const userId = new Types.ObjectId(req.user.id);

    if (!Types.ObjectId.isValid(id)) {
      throw new AppError('Invalid answer ID', 400, 'INVALID_ID');
    }

    if (!['up', 'down'].includes(voteType)) {
      throw new AppError('Invalid vote type', 400, 'INVALID_VOTE_TYPE');
    }

    const answer = await Answer.findById(id);
    if (!answer) {
      throw new AppError('Answer not found', 404, 'NOT_FOUND');
    }

    if (answer.authorId.equals(userId)) {
      throw new AppError('You cannot vote on your own answer', 403, 'SELF_VOTE');
    }

    // Check current vote state
    const wasUpvoted = answer.upvoterIds.some((id) => id.equals(userId));
    const wasDownvoted = answer.downvoterIds.some((id) => id.equals(userId));

    // Remove user from both lists first
    answer.upvoterIds = answer.upvoterIds.filter((id) => !id.equals(userId));
    answer.downvoterIds = answer.downvoterIds.filter((id) => !id.equals(userId));

    // Toggle: clicking the same vote again removes it; clicking the other vote switches it
    if (voteType === 'up' && !wasUpvoted) {
      answer.upvoterIds.push(userId);
    }
    if (voteType === 'down' && !wasDownvoted) {
      answer.downvoterIds.push(userId);
    }

    // Calculate vote count
    const votes = answer.upvoterIds.length - answer.downvoterIds.length;

    // Calculate reputation delta
    const previousScoreContribution = (wasUpvoted ? 1 : 0) - (wasDownvoted ? 1 : 0);
    const newScoreContribution = (answer.upvoterIds.some((id) => id.equals(userId)) ? 1 : 0) -
      (answer.downvoterIds.some((id) => id.equals(userId)) ? 1 : 0);
    const reputationDelta = (newScoreContribution - previousScoreContribution) * 10;

    // Update in parallel
    await Promise.all([
      Answer.updateOne(
        { _id: id },
        {
          upvoterIds: answer.upvoterIds,
          downvoterIds: answer.downvoterIds,
          votes,
        }
      ),
      ...(reputationDelta !== 0 ? [
        User.updateOne(
          { _id: answer.authorId },
          { $inc: { reputation: reputationDelta } }
        ),
      ] : []),
    ]);

    res.json({
      success: true,
      data: { votes },
    } as ApiResponse);
  } catch (error) {
    next(error);
  }
};

export const acceptAnswer = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const userId = new Types.ObjectId(req.user.id);

    if (!Types.ObjectId.isValid(id)) {
      throw new AppError('Invalid answer ID', 400, 'INVALID_ID');
    }

    const answer = await Answer.findById(id);
    if (!answer) {
      throw new AppError('Answer not found', 404, 'NOT_FOUND');
    }

    const question = await Question.findById(answer.questionId);
    if (!question) {
      throw new AppError('Question not found', 404, 'QUESTION_NOT_FOUND');
    }

    if (!question.authorId.equals(userId)) {
      throw new AppError('Only the question author can accept an answer', 403, 'NOT_AUTHORIZED');
    }

    // Update answer as accepted
    answer.isAccepted = true;
    await answer.save();

    // Update question with accepted answer ID
    await Question.updateOne(
      { _id: answer.questionId },
      { acceptedAnswerId: answer._id }
    );

    res.json({
      success: true,
      data: answer,
    } as ApiResponse);
  } catch (error) {
    next(error);
  }
};
