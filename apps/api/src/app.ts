import * as express from "express";
import type { Express } from "express";                    // ← ADD (for annotation)
import cors from "cors";
import helmet from "helmet";
import { pinoHttp } from "pino-http";                      // ← FIX: named import

import { env } from "./config/env.js";
import { corsOptions } from "./config/cors.js";
import { logger } from "./utils/logger.js";

import healthRoutes from "./routes/health.routes.js";
import apiRoutes from './routes/index.js';
import { errorMiddleware } from "./middleware/error.middleware.js";

const app: Express = express.default();                    // ← FIX: type annotation

app.disable("x-powered-by");

app.use(helmet());

app.use(cors(corsOptions));

app.use(express.json({ limit: "1mb" }));

app.use(
  express.urlencoded({
    extended: true,
    limit: "1mb",
  })
);

app.use(
  pinoHttp({
    logger,
  })
);

app.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to FluxGrid API",
    version: "v1",
  });
});

app.use(`${env.API_PREFIX}/health`, healthRoutes);
app.use("/api/v1", apiRoutes);

app.use((_req, res) => {
  res.status(404).json({
    success: false,
    code: "NOT_FOUND",
    message: "API endpoint not found",
  });
});

app.use(errorMiddleware);

export default app;