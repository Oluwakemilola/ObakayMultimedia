import mongoose from "mongoose";

const serviceSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Service title is required"],
      trim: true,
      minlength: [3, "Title must be at least 3 characters"],
      maxlength: [100, "Title must not exceed 100 characters"],
    },
    group: {
      type: String,
      enum: ["Printing", "Branding", "Designs"],
      required: [true, "Service group is required"],
    },
    type: {
      type: String,
      enum: [
        "Program & Paper",
        "Banner",
        "Souvenirs",
        "Logo Design",
        "Business Cards",
        "Packaging",
        "Web Design",
        "Brochure",
        "Others",
      ],
      required: [true, "Service type is required"],
    },
    description: {
      type: String,
      required: [true, "Service description is required"],
      minlength: [10, "Description must be at least 10 characters"],
      maxlength: [1000, "Description must not exceed 1000 characters"],
    },
    tags: {
      type: [String],
      default: [],
      validate: {
        validator: function (v) {
          return v.length <= 10;
        },
        message: "Service cannot have more than 10 tags",
      },
    },
    images: {
      type: [String],
      default: [],
      validate: {
        validator: function (v) {
          return v.length <= 5;
        },
        message: "Service cannot have more than 5 images",
      },
    },
    featured: {
      type: Boolean,
      default: false,
    },
    price: {
      type: Number,
      min: [0, "Price cannot be negative"],
      default: 0,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

// Index for search
serviceSchema.index({ title: "text", description: "text", tags: "text" });

// Index for filters
serviceSchema.index({ group: 1, type: 1 });

export default mongoose.model("Service", serviceSchema);
