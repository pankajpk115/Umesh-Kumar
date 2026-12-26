// import projects from "../data/projects.json" assert { type: "json" };

// // Get all projects
// export const getProjects = (req, res) => {
//   res.json(projects);
// };

// // Get project by ID
// export const getProjectById = (req, res) => {
//   const project = projects.find(p => p.id === req.params.id);
//   if (project) {
//     res.json(project);
//   } else {
//     res.status(404).json({ message: "Project not found" });
//   }
// };
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const projectsPath = path.join(__dirname, "../data/projects.json");

// ================== Helper ==================
// Read once and keep in memory; the file only changes with a deploy/restart.
let projectsCache = null;

const readProjectsData = async () => {
  if (projectsCache) return projectsCache;

  try {
    const data = await fs.readFile(projectsPath, "utf8");
    projectsCache = JSON.parse(data);
    return projectsCache;
  } catch (error) {
    console.error("Error reading projects.json:", error);
    throw new Error("Failed to read projects data");
  }
};

// ================== Controllers ==================

// @desc    Get all projects
// @route   GET /api/projects
export const getProjects = async (req, res) => {
  try {
    const projects = await readProjectsData();
    res.json({
      success: true,
      count: projects.length,
      data: projects,
      message: "Projects retrieved successfully",
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// @desc    Get project by ID
// @route   GET /api/projects/:id
export const getProjectById = async (req, res) => {
  try {
    const projects = await readProjectsData();
    const { id } = req.params;

    const project = projects.find((p) => String(p.id) === String(id));

    if (!project) {
      return res.status(404).json({
        success: false,
        message: `Project with ID "${id}" not found`,
      });
    }

    res.json({
      success: true,
      data: project,
      message: "Project retrieved successfully",
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// @desc    Get projects by category
// @route   GET /api/projects/category/:category
export const getProjectsByCategory = async (req, res) => {
  try {
    const projects = await readProjectsData();
    const category = req.params.category.trim().toLowerCase();

    const filteredProjects = projects.filter(
      (p) => p.category.toLowerCase() === category
    );

    if (filteredProjects.length === 0) {
      return res.status(404).json({
        success: false,
        message: `No projects found in category "${req.params.category}"`,
      });
    }

    res.json({
      success: true,
      count: filteredProjects.length,
      category: req.params.category,
      data: filteredProjects,
      message: `Projects in category "${req.params.category}" retrieved successfully`,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// @desc    Search projects by title or category
// @route   GET /api/projects/search/:query
export const searchProjects = async (req, res) => {
  try {
    const projects = await readProjectsData();
    const searchQuery = req.params.query.trim().toLowerCase();

    const searchResults = projects.filter(
      (p) =>
        p.title.toLowerCase().includes(searchQuery) ||
        p.category.toLowerCase().includes(searchQuery)
    );

    if (searchResults.length === 0) {
      return res.status(404).json({
        success: false,
        message: `No projects found matching "${req.params.query}"`,
      });
    }

    res.json({
      success: true,
      count: searchResults.length,
      query: req.params.query,
      data: searchResults,
      message: `Search results for "${req.params.query}" retrieved successfully`,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};
