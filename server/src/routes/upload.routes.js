import { Router } from "express";
import { uploadDocument } from "../controllers/upload.controller.js";
import authenticate from "../middleware/auth.middleware.js";
import { uploadDocumentFile } from "../middleware/upload.middleware.js";

const router = Router();

router.post("/", authenticate, uploadDocumentFile, uploadDocument);

export default router;
