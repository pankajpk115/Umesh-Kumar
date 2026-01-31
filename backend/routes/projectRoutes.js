// import express from "express";
// import { getProjects, getProjectById } from "../controllers/projectController.js";

// const router = express.Router();

// router.get("/", getProjects);
// router.get("/:id", getProjectById);

// export default router;

import express from "express";
import {
  getProjects,
  getProjectById,
  getProjectsByCategory,
  searchProjects,
} from "../controllers/projectController.js";

const router = express.Router();

// GET all projects
router.get("/", getProjects);

// GET projects by category (must be before /:id to avoid conflicts)
router.get("/category/:category", getProjectsByCategory);

// Search projects (must be before /:id to avoid conflicts)
router.get("/search/:query", searchProjects);

// GET project by id (generic route comes last)
router.get("/:id", getProjectById);

export default router;
