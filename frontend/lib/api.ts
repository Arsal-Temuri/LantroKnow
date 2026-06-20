import axios, { AxiosInstance } from 'axios';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'EMPLOYEE' | 'ADMIN';
  department: string;
  avatar?: string;
  reputation: number;
}

export interface Question {
  _id: string;
  title: string;
  description: string;
  tags: string[];
  authorId: string;
  author?: User;
  views: number;
  votes: number;
  upvoterIds: string[];
  downvoterIds: string[];
  acceptedAnswerId?: string;
  answerCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface Answer {
  _id: string;
  content: string;
  questionId: string;
  authorId: string;
  author?: User;
  votes: number;
  upvoterIds: string[];
  downvoterIds: string[];
  isAccepted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  pagination?: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
  };
}

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api',
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  // Questions
  async getQuestions(page = 1, limit = 10, search?: string, tag?: string, sort: 'recent' | 'votes' | 'views' = 'recent') {
    const params: any = { page, limit, sort };
    if (search) params.search = search;
    if (tag) params.tag = tag;
    const res = await this.client.get<ApiResponse<Question[]>>('/questions', { params });
    return res.data;
  }

  async getQuestionById(id: string) {
    const res = await this.client.get<ApiResponse<Question>>(`/questions/${id}`);
    return res.data;
  }

  async createQuestion(title: string, description: string, tags: string[]) {
    const res = await this.client.post<ApiResponse<Question>>('/questions', {
      title,
      description,
      tags,
    });
    return res.data;
  }

  async voteQuestion(id: string, voteType: 'up' | 'down') {
    const res = await this.client.post<ApiResponse<Question>>(`/questions/${id}/vote`, { voteType });
    return res.data;
  }

  // Answers
  async getAnswersByQuestion(questionId: string, page = 1, limit = 10) {
    const res = await this.client.get<ApiResponse<Answer[]>>(`/answers/question/${questionId}`, {
      params: { page, limit },
    });
    return res.data;
  }

  async createAnswer(questionId: string, content: string) {
    const res = await this.client.post<ApiResponse<Answer>>('/answers', {
      questionId,
      content,
    });
    return res.data;
  }

  async voteAnswer(id: string, voteType: 'up' | 'down') {
    const res = await this.client.post<ApiResponse<Answer>>(`/answers/${id}/vote`, { voteType });
    return res.data;
  }

  async acceptAnswer(id: string) {
    const res = await this.client.post<ApiResponse<Answer>>(`/answers/${id}/accept`);
    return res.data;
  }

  // AI
  async analyzeSentiment(text: string) {
    const res = await this.client.post<ApiResponse<{ sentiment: string; score: number; confidence: number }>>('/ai/sentiment', { text });
    return res.data;
  }

  async summarizeThread(questionId: string) {
    const res = await this.client.post<ApiResponse<{ summary: string }>>('/ai/summary', { questionId });
    return res.data;
  }

  async identifyKnowledgeGaps() {
    const res = await this.client.get<ApiResponse<{ topics: string[]; gaps: string[]; recommendations: string[] }>>('/ai/gaps');
    return res.data;
  }

  // Health check
  async health() {
    const res = await this.client.get<{ status: string }>('/health');
    return res.data;
  }

  // New methods for Phase 4 enhancements

  async getUnresolvedQuestions(page = 1, limit = 10) {
    const res = await this.client.get<ApiResponse<Question[]>>('/questions/unresolved/list', { params: { page, limit } });
    return res.data;
  }

  async getTopContributors(limit = 10) {
    const res = await this.client.get<ApiResponse<User[]>>('/questions/contributors/top', { params: { limit } });
    return res.data;
  }

  async getMostViewedQuestions(limit = 10) {
    const res = await this.client.get<ApiResponse<Question[]>>('/questions/viewed/top', { params: { limit } });
    return res.data;
  }

  async getKnowledgeGaps() {
    const res = await this.client.get<ApiResponse<{ topics: string[]; gaps: string[]; recommendations: string[] }>>('/ai/gaps');
    return res.data;
  }

  async generateFAQ() {
    const res = await this.client.get<ApiResponse<{ faqItems: { question: string; answer: string; category: string }[] }>>('/ai/faq');
    return res.data;
  }

  async getTrendingTopics() {
    const res = await this.client.get<ApiResponse<{ trends: { topic: string; frequency: number; growth: string }[]; insights: string[] }>>('/ai/trends');
    return res.data;
  }
}

export const apiClient = new ApiClient();
