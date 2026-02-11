import Joi from "joi";
import { sendResponse } from "../utils/response.js";

export const createServiceSchema = Joi.object({
  title: Joi.string().min(3).max(100).required().messages({
    "string.empty": "Service title is required",
    "string.min": "Title must be at least 3 characters",
    "string.max": "Title must not exceed 100 characters",
  }),
  group: Joi.string().valid("Printing", "Branding", "Designs").required().messages({
    "any.only": "Group must be one of: Printing, Branding, Designs",
    "string.empty": "Group is required",
  }),
  type: Joi.string()
    .valid(
      "Program & Paper",
      "Banner",
      "Souvenirs",
      "Logo Design",
      "Business Cards",
      "Packaging",
      "Web Design",
      "Brochure",
      "Others"
    )
    .required()
    .messages({
      "any.only": "Invalid service type",
      "string.empty": "Type is required",
    }),
  description: Joi.string().min(10).max(1000).required().messages({
    "string.empty": "Description is required",
    "string.min": "Description must be at least 10 characters",
    "string.max": "Description must not exceed 1000 characters",
  }),
  tags: Joi.array().items(Joi.string().trim()).max(10).default([]).messages({
    "array.max": "Cannot have more than 10 tags",
  }),
  images: Joi.array().items(Joi.string().uri()).max(5).default([]).messages({
    "array.max": "Cannot have more than 5 images",
    "string.uri": "Each image must be a valid URL",
  }),
  featured: Joi.boolean().default(false),
  price: Joi.number().min(0).default(0).messages({
    "number.min": "Price cannot be negative",
  }),
});

export const updateServiceSchema = Joi.object({
  title: Joi.string().min(3).max(100).messages({
    "string.min": "Title must be at least 3 characters",
    "string.max": "Title must not exceed 100 characters",
  }),
  group: Joi.string().valid("Printing", "Branding", "Designs"),
  type: Joi.string().valid(
    "Program & Paper",
    "Banner",
    "Souvenirs",
    "Logo Design",
    "Business Cards",
    "Packaging",
    "Web Design",
    "Brochure",
    "Others"
  ),
  description: Joi.string().min(10).max(1000).messages({
    "string.min": "Description must be at least 10 characters",
    "string.max": "Description must not exceed 1000 characters",
  }),
  tags: Joi.array().items(Joi.string().trim()).max(10),
  images: Joi.array().items(Joi.string().uri()).max(5).messages({
    "string.uri": "Each image must be a valid URL",
  }),
  featured: Joi.boolean(),
  price: Joi.number().min(0).messages({
    "number.min": "Price cannot be negative",
  }),
}).min(1);

export const searchServiceSchema = Joi.object({
  q: Joi.string().min(1).max(100).messages({
    "string.empty": "Search query is required",
    "string.min": "Search query must be at least 1 character",
  }),
});

export const filterServiceSchema = Joi.object({
  group: Joi.string().valid("Printing", "Branding", "Designs"),
  type: Joi.string(),
  featured: Joi.boolean(),
});

export const validateRequest = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(
      req.method === "GET" ? req.query : req.body,
      { abortEarly: false }
    );

    if (error) {
      const messages = error.details.map((detail) => detail.message);
      return sendResponse(res, 400, false, "VALIDATION_ERROR", "Validation failed", {
        errors: messages,
      });
    }

    req.validatedData = value;
    next();
  };
};
