import { Router } from "express";
import { validateRequest } from "../../middleware/validateRequest.js";
import { ExampleController } from "./example.controller.js";
import { ExampleValidation } from "./example.validation.js";

const router = Router();

router.post(
	"/",
	validateRequest(ExampleValidation.LoginZodSchema),
	ExampleController.createExample,
);

// Protected route: add auth() from "../../middleware/checkAuth"
// router.get("/me", auth(Role.ADMIN, Role.USER), ExampleController.getMe);

export const ExampleRoutes = router;
