import { config } from "dotenv";

config({path: `.env.${process.env.NODE_ENV || "development"}`})

export const {
    PORT,
    DB_URL,
    JWT_EXPIRES_IN,
    JWT_SECRET,
    CLOUDINARY_CLOUD_NAME,
    CLOUDINARY_API_KEY,
    CLOUDINARY_API_SECRET
} = process.env
