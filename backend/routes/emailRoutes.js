import express from "express";
import { checkForm, sendEmail } from "../controllers/emailController.js";
import { limitMessages } from "../middleware/limitMessages.js";

const router = express.Router();

// POST /api/email/send - Send contact form email
router.post("/send", checkForm, limitMessages(), sendEmail);

export default router;
