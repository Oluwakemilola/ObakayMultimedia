import express from "express";
import { signup, login, getMe } from "../controllers/user.controller.js";
import { validateRequest, signupSchema, loginSchema } from "../validators/authValidator.js";
import { authenticate } from "../middleware/auth.js";

const router = express.Router();

/**
 * @route   POST /api/auth/signup
 * @desc    Register a new user with Joi validation
 * @access  Public
 */
router.post("/signup", validateRequest(signupSchema), signup);

/**
 * @route   POST /api/auth/login
 * @desc    Login user with Joi validation
 * @access  Public
 */
router.post("/login", validateRequest(loginSchema), login);

/**
 * @route   GET /api/auth/me
 * @desc    Get current authenticated user
 * @access  Private
 */
router.get("/me", authenticate, getMe);

export default router;
