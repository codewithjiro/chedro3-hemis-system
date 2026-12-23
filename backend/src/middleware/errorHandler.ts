import { Request, Response, NextFunction } from 'express';
import multer from 'multer';

export class AppError extends Error {
  statusCode: number;
  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
  }
}

export const errorHandler = (err: Error | AppError, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof multer.MulterError) {
    const messages: Record<string, string> = {
      LIMIT_FILE_SIZE: 'File is too large. Maximum size is 50MB.',
      LIMIT_UNEXPECTED_FILE: 'Unexpected file field.',
    };
    return res.status(400).json({
      success: false,
      error: messages[err.code] || err.message,
    });
  }

  const code = (err as { cause?: { code?: string } }).cause?.code;
  const status =
    err instanceof AppError
      ? err.statusCode
      : code === '23505'
        ? 409
        : code?.startsWith('23') || code?.startsWith('22')
          ? 400
          : 500;
  if (status === 500) console.error('Request failed', err.name, code);
  res
    .status(status)
    .json({
      success: false,
      error:
        err instanceof AppError
          ? err.message
          : status === 409
            ? 'Record already exists.'
            : status === 400
              ? 'Invalid or missing data.'
              : 'Unable to complete request.',
    });
};
