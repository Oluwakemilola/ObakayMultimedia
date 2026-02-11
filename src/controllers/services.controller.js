import Service from "../models/services.js";
import { sendResponse } from "../utils/response.js";
import { generateImageUrl, deleteImageFile } from "../middleware/upload.js";

/**
 * @desc    Get all services (paginated)
 * @route   GET /api/services
 * @access  Public
 */
export const getAllServices = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const services = await Service.find()
      .populate("createdBy", "name email")
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    const total = await Service.countDocuments();

    return sendResponse(res, 200, true, "SERVICES_RETRIEVED", "Services retrieved successfully", {
      services,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit),
        limit,
      },
    });
  } catch (error) {
    return sendResponse(res, 500, false, "SERVER_ERROR", error.message);
  }
};

/**
 * @desc    Get single service by ID
 * @route   GET /api/services/:id
 * @access  Public
 */
export const getServiceById = async (req, res) => {
  try {
    const { id } = req.params;

    const service = await Service.findById(id).populate("createdBy", "name email");

    if (!service) {
      return sendResponse(res, 404, false, "SERVICE_NOT_FOUND", "Service not found");
    }

    return sendResponse(res, 200, true, "SERVICE_RETRIEVED", "Service retrieved successfully", {
      service,
    });
  } catch (error) {
    if (error.kind === "ObjectId") {
      return sendResponse(res, 400, false, "INVALID_SERVICE_ID", "Invalid service ID");
    }
    return sendResponse(res, 500, false, "SERVER_ERROR", error.message);
  }
};

/**
 * @desc    Filter services by group and type
 * @route   GET /api/services/filter
 * @access  Public
 */
export const filterServices = async (req, res) => {
  try {
    const { group, type, featured } = req.validatedData;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const filter = {};
    if (group) filter.group = group;
    if (type) filter.type = type;
    if (featured !== undefined) filter.featured = featured;

    const services = await Service.find(filter)
      .populate("createdBy", "name email")
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    const total = await Service.countDocuments(filter);

    return sendResponse(res, 200, true, "SERVICES_FILTERED", "Services filtered successfully", {
      services,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit),
        limit,
      },
    });
  } catch (error) {
    return sendResponse(res, 500, false, "SERVER_ERROR", error.message);
  }
};

/**
 * @desc    Search services by title, description, and tags
 * @route   GET /api/services/search
 * @access  Public
 */
export const searchServices = async (req, res) => {
  try {
    const { q } = req.validatedData;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const services = await Service.find(
      { $text: { $search: q } },
      { score: { $meta: "textScore" } }
    )
      .populate("createdBy", "name email")
      .sort({ score: { $meta: "textScore" }, createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Service.countDocuments({ $text: { $search: q } });

    return sendResponse(res, 200, true, "SEARCH_RESULTS", "Search results retrieved", {
      services,
      query: q,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit),
        limit,
      },
    });
  } catch (error) {
    return sendResponse(res, 500, false, "SERVER_ERROR", error.message);
  }
};

/**
 * @desc    Create a new service
 * @route   POST /api/admin/services
 * @access  Private/Admin
 */
export const createService = async (req, res) => {
  try {
    const { title, group, type, description, tags, featured, price } = req.validatedData;

    // Check if service already exists
    const serviceExists = await Service.findOne({ title, group, type });
    if (serviceExists) {
      return sendResponse(
        res,
        400,
        false,
        "SERVICE_EXISTS",
        "Service with this title, group, and type already exists"
      );
    }

    // Process uploaded files from Cloudinary
    let imageUrls = [];
    if (req.files && req.files.length > 0) {
      imageUrls = req.files.map(file => file.path); // Cloudinary URL is in file.path
    }

    const service = await Service.create({
      title,
      group,
      type,
      description,
      tags,
      images: imageUrls,
      featured,
      price,
      createdBy: req.user.id,
    });

    return sendResponse(res, 201, true, "SERVICE_CREATED", "Service created successfully", {
      service,
    });
  } catch (error) {
    return sendResponse(res, 500, false, "SERVER_ERROR", error.message);
  }
};

/**
 * @desc    Update a service
 * @route   PUT /api/admin/services/:id
 * @access  Private/Admin
 */
export const updateService = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.validatedData;

    // Get existing service
    const existingService = await Service.findById(id);
    if (!existingService) {
      return sendResponse(res, 404, false, "SERVICE_NOT_FOUND", "Service not found");
    }

    // Handle file uploads
    if (req.files && req.files.length > 0) {
      // Delete old images from Cloudinary
      for (const img of existingService.images) {
        await deleteImageFile(img);
      }
      
      // Add new images from Cloudinary
      const newImageUrls = req.files.map(file => file.path);
      updates.images = newImageUrls;
    }

    const service = await Service.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    }).populate("createdBy", "name email");

    return sendResponse(res, 200, true, "SERVICE_UPDATED", "Service updated successfully", {
      service,
    });
  } catch (error) {
    if (error.kind === "ObjectId") {
      return sendResponse(res, 400, false, "INVALID_SERVICE_ID", "Invalid service ID");
    }
    return sendResponse(res, 500, false, "SERVER_ERROR", error.message);
  }
};

/**
 * @desc    Delete a service
 * @route   DELETE /api/admin/services/:id
 * @access  Private/Admin
 */
export const deleteService = async (req, res) => {
  try {
    const { id } = req.params;

    const service = await Service.findByIdAndDelete(id);

    if (!service) {
      return sendResponse(res, 404, false, "SERVICE_NOT_FOUND", "Service not found");
    }

    // Delete associated images from Cloudinary
    for (const img of service.images) {
      await deleteImageFile(img);
    }

    return sendResponse(res, 200, true, "SERVICE_DELETED", "Service deleted successfully");
  } catch (error) {
    if (error.kind === "ObjectId") {
      return sendResponse(res, 400, false, "INVALID_SERVICE_ID", "Invalid service ID");
    }
    return sendResponse(res, 500, false, "SERVER_ERROR", error.message);
  }
};

/**
 * @desc    Get featured services
 * @route   GET /api/services/featured
 * @access  Public
 */
export const getFeaturedServices = async (req, res) => {
  try {
    const services = await Service.find({ featured: true })
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 })
      .limit(6);

    return sendResponse(
      res,
      200,
      true,
      "FEATURED_SERVICES_RETRIEVED",
      "Featured services retrieved",
      { services }
    );
  } catch (error) {
    return sendResponse(res, 500, false, "SERVER_ERROR", error.message);
  }
};
