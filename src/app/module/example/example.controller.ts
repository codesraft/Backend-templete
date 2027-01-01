import type { Request, Response } from "express";
import httpStatus from "http-status";
import { catchAsync } from "../../utils/catchAsync.js";
import { sendResponse } from "../../utils/sendResponse.js";
import { ExampleService } from "./example.service.js";

const createExample = catchAsync(async (req: Request, res: Response) => {
	const data = await ExampleService.createExample(req.body);

	sendResponse(res, {
		statusCode: httpStatus.OK,
		success: true,
		message: "Example Message",
		data,
	});
});

export const ExampleController = {
	createExample,
};
