import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const videosPath = path.join(__dirname, "../data/videos.json");

// ✅ Helper function to read videos data
// Read once and keep in memory; the file only changes with a deploy/restart.
let videosCache = null;

const readVideosData = async () => {
  if (videosCache) return videosCache;

  try {
    const data = await fs.readFile(videosPath, "utf8");
    videosCache = JSON.parse(data);
    return videosCache;
  } catch (error) {
    console.error("Error reading videos.json:", error);
    throw new Error("Failed to read videos data");
  }
};

// ✅ Get all videos
export const getVideos = async (req, res) => {
  try {
    const videos = await readVideosData();

    return res.json({
      success: true,
      count: videos.length,
      data: videos,
      message: "Videos retrieved successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Server error",
    });
  }
};

// ✅ Get video by ID
export const getVideoById = async (req, res) => {
  try {
    const videos = await readVideosData();
    const videoId = Number(req.params.id); // safer than parseInt

    if (isNaN(videoId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid video ID",
      });
    }

    const video = videos.find((v) => v.id === videoId);

    if (!video) {
      return res.status(404).json({
        success: false,
        message: "Video not found",
      });
    }

    return res.json({
      success: true,
      data: video,
      message: "Video retrieved successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Server error",
    });
  }
};

// ✅ Search videos by title or description
export const searchVideos = async (req, res) => {
  try {
    const videos = await readVideosData();
    const searchQuery = req.params.query?.toLowerCase().trim();

    if (!searchQuery) {
      return res.status(400).json({
        success: false,
        message: "Search query cannot be empty",
      });
    }

    const searchResults = videos.filter(
      (v) =>
        v.title?.toLowerCase().includes(searchQuery) ||
        v.description?.toLowerCase().includes(searchQuery)
    );

    return res.json({
      success: true,
      count: searchResults.length,
      query: searchQuery,
      data: searchResults,
      message: `Search completed for "${searchQuery}"`,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Server error",
    });
  }
};
