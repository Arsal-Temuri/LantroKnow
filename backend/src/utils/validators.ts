export class AppError extends Error {
  constructor(
    public message: string,
    public statusCode: number = 500,
    public code?: string
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export const validateTitle = (title: string): boolean => {
  return !!(title && typeof title === 'string' && title.trim().length > 0 && title.length <= 500);
};

export const validateDescription = (description: string): boolean => {
  return !!(description && typeof description === 'string' && description.trim().length > 0);
};

export const validateContent = (content: string): boolean => {
  return !!(content && typeof content === 'string' && content.trim().length > 0);
};

export const validateTags = (tags: unknown): boolean => {
  return !!(Array.isArray(tags) && tags.every((tag) => typeof tag === 'string' && tag.length > 0));
};
