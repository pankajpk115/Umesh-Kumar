import express from "express";
import {
  getVideos,
  getVideoById,
  searchVideos,
} from "../controllers/videoController.js";

const router = express.Router();

/**
 * @route   GET /api/videos
 * @desc    Get all videos
 */
router.get("/", getVideos);

/**
 * @route   GET /api/videos/search/:query
 * @desc    Search videos by keyword
 */
router.get("/search/:query", searchVideos);

/**
 * @route   GET /api/videos/:id
 * @desc    Get video by ID
 */
router.get("/:id", getVideoById);

export default router;
