
import type { Response } from "express";

interface SuccessResponseOptions {
  message: string;
  data?: unknown;
  statusCode?: number;
}

export const sendSuccess = (
  res: Response,
  options: SuccessResponseOptions
) => {
  const {
    message,
    data,
    statusCode = 200,
  } = options;

  return res.status(statusCode).json({
    success: true,
    message,
    ...(data !== undefined && { data }),
    timestamp: new Date().toISOString(),
  });
};
