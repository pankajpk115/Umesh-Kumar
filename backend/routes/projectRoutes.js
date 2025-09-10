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

// GET project by id
router.get("/:id", getProjectById);

// GET projects by category
router.get("/category/:category", getProjectsByCategory);

// Search projects
router.get("/search/:query", searchProjects);

export default router;
