import cookieParser from "cookie-parser";
import cors from "cors";
import crypto from "crypto";
import express, {
	type Application,
	NextFunction,
	type Request,
	type Response,
} from "express";
import helmet from "helmet";
import httpStatus from "http-status";
import config from "./app/config/index.js";
import { globalErrorHandler } from "./app/middleware/globalErrorHandler.js";
import { notFound } from "./app/middleware/notFound.js";
import { ExampleRoutes } from "./app/module/example/example.route.js";

const app: Application = express();
app.disable("x-powered-by");
app.set("trust proxy", 1);
app.use(helmet());
app.use(
	cors({
		origin: config.frontend_url,
		credentials: true,
	}),
);

// Enable URL-encoded form data parsing
app.use(express.urlencoded({ extended: true }));

// Middleware to parse JSON bodies
app.use(express.json());
app.use(cookieParser());

// Basic route
app.get("/", async (req: Request, res: Response) => {
	res.status(httpStatus.OK).json({
		success: true,
		message: "Welcome to the API",
	});
});

app.use("/api/v1/example", ExampleRoutes);
// app.use("/api/v1/auth", AuthRoutes);
// app.use("/api/v1/notification", NotificationRoutes);

app.use(notFound);
app.use(globalErrorHandler);

export default app;
