export interface AuthUser {
  id: string;
  name: string;
  role: 'EMPLOYEE' | 'ADMIN';
}

export interface ApiResponse<T = unknown> {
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

export interface PaginationQuery {
  page?: number;
  limit?: number;
}

export interface QuestionListQuery extends PaginationQuery {
  search?: string;
  tag?: string;
  sort?: 'recent' | 'votes' | 'views';
}

declare global {
  namespace Express {
    interface Request {
      user: AuthUser;
    }
  }
}
