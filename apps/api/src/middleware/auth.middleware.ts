
import type {
  RequestHandler,
  Request, Response,
  NextFunction,
} from "express";

import { verifyAccessToken } from "../utils/jwt.js";
import { AppError } from "../errors/AppError.js";
import { ERROR_CODES } from "../errors/error.code.js";

export const authenticate: RequestHandler = (
  req: Request,
  _res: Response,
  next: NextFunction
) => {
  try {
    const authorization = req.headers.authorization;

    if (!authorization?.startsWith("Bearer ")) {
      throw new AppError(
        "Authentication required",
        401,
        ERROR_CODES.UNAUTHORIZED
      );
    }

    const token = authorization.slice(7).trim();

    if (!token) {
      throw new AppError(
        "Access token is missing",
        401,
        ERROR_CODES.UNAUTHORIZED
      );
    }

    const payload = verifyAccessToken(token);

    req.user = {
      id: payload.sub,
      role: payload.role,
      organizationId: payload.organizationId,
    };

    next();
  } catch (error) {
    next(error);
  }
};
