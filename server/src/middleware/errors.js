import mongoose from "mongoose";
import { HttpError } from "../utils/httpError.js";

export function apiNotFound(req, res) {
  res.status(404).json({ message: "Route not found." });
}

// Turns every error into the same JSON shape: { message, fields? }
// eslint-disable-next-line no-unused-vars -- Express needs all 4 arguments to treat this as an error handler
export function errorHandler(error, req, res, next) {
  if (error instanceof HttpError) {
    return res.status(error.status).json({ message: error.message, fields: error.details });
  }

  if (error instanceof mongoose.Error.CastError) {
    return res.status(400).json({ message: "Invalid id." });
  }

  if (error?.code === 11000) {
    return res.status(409).json({ message: "That value is already taken." });
  }

  if (error?.type === "entity.parse.failed") {
    return res.status(400).json({ message: "The request body is not valid JSON." });
  }

  if (error?.type === "entity.too.large") {
    return res.status(413).json({ message: "The request is too large." });
  }

  console.error(error);
  res.status(500).json({ message: "Something went wrong on our side. Please try again." });
}
