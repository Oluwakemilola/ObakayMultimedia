import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { sendResponse } from "../utils/response.js";
import { JWT_EXPIRES_IN, JWT_SECRET } from "../config/env.js";




/**
 * @desc    Register a new user
 * @route   POST /api/auth/signup
 * @access  Public
 */
export const signup = async (req, res) => {
  try {
    const { name, email, password } = req.validatedData;

    // Check if user already exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return sendResponse(res, 400, false, "EMAIL_ALREADY_EXISTS", "Email already registered");
    }

    // Hash password with salt
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: "user",
    });

    // Generate JWT token
    const token = jwt.sign({id: user._id, role: user.role}, JWT_SECRET, {expiresIn: JWT_EXPIRES_IN}) 

    return sendResponse(res, 201, true, "USER_CREATED", "User registered successfully", {
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    return sendResponse(res, 500, false, "SERVER_ERROR", error.message);
  }
};

/**
 * @desc    Login user
 * @route   POST /api/auth/login
 * @access  Public
 */
export const login = async (req, res) => {
  try {
    const { email, password } = req.validatedData;

    // Find user and include password field
    const user = await User.findOne({ email }).select("+password");
    if (!user) {
      return sendResponse(res, 401, false, "INVALID_CREDENTIALS", "Invalid email or password");
    }

    // Compare password with hash
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return sendResponse(res, 401, false, "INVALID_CREDENTIALS", "Invalid email or password");
    }

    // Generate JWT token
    const token = jwt.sign({id: user._id, role: user.role}, JWT_SECRET, {expiresIn: JWT_EXPIRES_IN});

    return sendResponse(res, 200, true, "LOGIN_SUCCESS", "Login successful", {
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    return sendResponse(res, 500, false, "SERVER_ERROR", error.message);
  }
};

/**
 * @desc    Get current authenticated user
 * @route   GET /api/auth/me
 * @access  Private
 */
export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return sendResponse(res, 404, false, "USER_NOT_FOUND", "User not found");
    }

    return sendResponse(res, 200, true, "USER_RETRIEVED", "User retrieved successfully", {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    return sendResponse(res, 500, false, "SERVER_ERROR", error.message);
  }
};