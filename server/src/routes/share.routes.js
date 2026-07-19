import { Router } from "express";
import { getSharedWithMe, shareDocument } from "../controllers/share.controller.js";
import authenticate from "../middleware/auth.middleware.js";

const router = Router();

router.use(authenticate);

router.get("/shared-with-me", getSharedWithMe);
router.post("/:documentId", shareDocument);

export default router;
