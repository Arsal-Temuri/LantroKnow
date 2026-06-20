import { Request, Response, NextFunction } from 'express';
import { Question } from '../models/Question';
import { User } from '../models/User';
import { AppError, validateTitle, validateDescription, validateTags } from '../utils/validators';
import { QuestionListQuery, ApiResponse } from '../types';
import { Types } from 'mongoose';

export const createQuestion = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { title, description, tags } = req.body;
    const userId = req.user.id;

    if (!validateTitle(title)) {
      throw new AppError('Invalid title', 400, 'INVALID_TITLE');
    }
    if (!validateDescription(description)) {
      throw new AppError('Invalid description', 400, 'INVALID_DESCRIPTION');
    }
    if (tags && !validateTags(tags)) {
      throw new AppError('Invalid tags', 400, 'INVALID_TAGS');
    }

    const question = await Question.create({
      title,
      description,
      tags: tags ?? [],
      authorId: userId,
    });

    // Populate author info for response
    await question.populate('authorId', 'name');

    res.status(201).json({
      success: true,
      data: question,
    } as ApiResponse);
  } catch (error) {
    next(error);
  }
};

export const getQuestions = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { page = '1', limit = '10', search, tag, sort = 'recent' } = req.query as QuestionListQuery & { [key: string]: string };

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.max(1, Math.min(100, Number(limit) || 10)); // Cap at 100
    const skip = (pageNum - 1) * limitNum;

    const where: any = {};
    if (search) {
      where.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }
    if (tag) {
      where.tags = { $in: [tag] };
    }

    const sortBy: any = {};
    if (sort === 'votes') {
      sortBy.votes = -1;
    } else if (sort === 'views') {
      sortBy.views = -1;
    } else {
      sortBy.createdAt = -1;
    }

    const [questions, total] = await Promise.all([
      Question.find(where)
        .populate('authorId', 'name')
        .sort(sortBy)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Question.countDocuments(where),
    ]);

    res.json({
      success: true,
      data: questions,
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

export const getQuestionById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    if (!Types.ObjectId.isValid(id)) {
      throw new AppError('Invalid question ID', 400, 'INVALID_ID');
    }

    const question = await Question.findByIdAndUpdate(
      id,
      { $inc: { views: 1 } },
      { new: true }
    ).populate([
      { path: 'authorId', select: 'name' },
      { path: 'answerCount' }, // Will be populated from Answer collection
    ]);

    if (!question) {
      throw new AppError('Question not found', 404, 'NOT_FOUND');
    }

    res.json({
      success: true,
      data: question,
    } as ApiResponse);
  } catch (error) {
    next(error);
  }
};

export const voteQuestion = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { voteType } = req.body as { voteType: 'up' | 'down' };
    const userId = new Types.ObjectId(req.user.id);

    if (!Types.ObjectId.isValid(id)) {
      throw new AppError('Invalid question ID', 400, 'INVALID_ID');
    }

    if (!['up', 'down'].includes(voteType)) {
      throw new AppError('Invalid vote type', 400, 'INVALID_VOTE_TYPE');
    }

    const question = await Question.findById(id);
    if (!question) {
      throw new AppError('Question not found', 404, 'NOT_FOUND');
    }

    if (question.authorId.equals(userId)) {
      throw new AppError('You cannot vote on your own question', 403, 'SELF_VOTE');
    }

    // Check current vote state
    const wasUpvoted = question.upvoterIds.some((id) => id.equals(userId));
    const wasDownvoted = question.downvoterIds.some((id) => id.equals(userId));

    // Remove user from both lists first
    question.upvoterIds = question.upvoterIds.filter((id) => !id.equals(userId));
    question.downvoterIds = question.downvoterIds.filter((id) => !id.equals(userId));

    // Toggle: clicking the same vote again removes it; clicking the other vote switches it
    if (voteType === 'up' && !wasUpvoted) {
      question.upvoterIds.push(userId);
    }
    if (voteType === 'down' && !wasDownvoted) {
      question.downvoterIds.push(userId);
    }

    // Calculate vote count
    const votes = question.upvoterIds.length - question.downvoterIds.length;

    // Calculate reputation delta
    const previousScoreContribution = (wasUpvoted ? 1 : 0) - (wasDownvoted ? 1 : 0);
    const newScoreContribution = (question.upvoterIds.some((id) => id.equals(userId)) ? 1 : 0) -
      (question.downvoterIds.some((id) => id.equals(userId)) ? 1 : 0);
    const reputationDelta = (newScoreContribution - previousScoreContribution) * 10;

    // Update in parallel
    await Promise.all([
      Question.updateOne(
        { _id: id },
        {
          upvoterIds: question.upvoterIds,
          downvoterIds: question.downvoterIds,
          votes,
        }
      ),
      ...(reputationDelta !== 0 ? [
        User.updateOne(
          { _id: question.authorId },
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

export const getUnresolvedQuestions = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { page = '1', limit = '10' } = req.query as { [key: string]: string };

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.max(1, Math.min(100, Number(limit) || 10));
    const skip = (pageNum - 1) * limitNum;

    const [questions, total] = await Promise.all([
      Question.find({ acceptedAnswerId: null })
        .populate('authorId', 'name')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Question.countDocuments({ acceptedAnswerId: null }),
    ]);

    res.json({
      success: true,
      data: questions,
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

export const getContributors = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { limit = '10' } = req.query as { [key: string]: string };
    const limitNum = Math.max(1, Math.min(100, Number(limit) || 10));

    // Get users sorted by reputation (top contributors)
    const contributors = await User.find()
      .select('name department reputation')
      .sort({ reputation: -1 })
      .limit(limitNum)
      .lean();

    res.json({
      success: true,
      data: contributors,
    } as ApiResponse);
  } catch (error) {
    next(error);
  }
};

export const getMostViewedQuestions = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { limit = '10' } = req.query as { [key: string]: string };
    const limitNum = Math.max(1, Math.min(100, Number(limit) || 10));

    const questions = await Question.find()
      .populate('authorId', 'name')
      .sort({ views: -1 })
      .limit(limitNum)
      .lean();

    res.json({
      success: true,
      data: questions,
    } as ApiResponse);
  } catch (error) {
    next(error);
  }
};
