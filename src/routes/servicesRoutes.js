import express from "express";
import {
  getAllServices,
  getServiceById,
  filterServices,
  searchServices,
  createService,
  updateService,
  deleteService,
  getFeaturedServices,
} from "../controllers/services.controller.js";
import {
  validateRequest,
  createServiceSchema,
  updateServiceSchema,
  searchServiceSchema,
  filterServiceSchema,
} from "../validators/servicesValidator.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { uploadMiddleware } from "../middleware/upload.js";

const router = express.Router();

/**
 * PUBLIC ROUTES
 */

/**
 * @route   GET /api/services
 * @desc    Get all services with pagination
 * @access  Public
 */
router.get("/", getAllServices);

/**
 * @route   GET /api/services/featured
 * @desc    Get featured services
 * @access  Public
 */
router.get("/featured", getFeaturedServices);

/**
 * @route   GET /api/services/filter
 * @desc    Filter services by group, type, featured
 * @access  Public
 */
router.get("/filter", validateRequest(filterServiceSchema), filterServices);

/**
 * @route   GET /api/services/search
 * @desc    Search services by title, description, tags
 * @access  Public
 */
router.get("/search", validateRequest(searchServiceSchema), searchServices);

/**
 * @route   GET /api/services/:id
 * @desc    Get single service by ID
 * @access  Public
 */
router.get("/:id", getServiceById);

/**
 * ADMIN ROUTES
 */

/**
 * @route   POST /api/admin/services
 * @desc    Create a new service with image uploads
 * @access  Private/Admin
 */
router.post(
  "/",
  authenticate,
  authorize,
  uploadMiddleware.array("images", 5),
  validateRequest(createServiceSchema),
  createService
);

/**
 * @route   PUT /api/admin/services/:id
 * @desc    Update a service with optional image uploads
 * @access  Private/Admin
 */
router.put(
  "/:id",
  authenticate,
  authorize,
  uploadMiddleware.array("images", 5),
  validateRequest(updateServiceSchema),
  updateService
);

/**
 * @route   DELETE /api/admin/services/:id
 * @desc    Delete a service
 * @access  Private/Admin
 */
router.delete("/:id", authenticate, authorize, deleteService);

export default router;
