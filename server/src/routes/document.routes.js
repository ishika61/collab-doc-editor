import { Router } from "express";
import {
  createDocument,
  deleteDocument,
  getDocument,
  getMyDocuments,
  updateDocument,
} from "../controllers/document.controller.js";
import authenticate from "../middleware/auth.middleware.js";

const router = Router();

router.use(authenticate);

router.route("/").post(createDocument).get(getMyDocuments);
router.route("/:documentId").get(getDocument).patch(updateDocument).delete(deleteDocument);

export default router;
