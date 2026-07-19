import multer from "multer";
import path from "path";

const supportedExtensions = new Set([".txt", ".md"]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();

    if (!supportedExtensions.has(extension)) {
      const error = new Error("Only .txt and .md files are supported.");
      error.statusCode = 415;
      return callback(error);
    }

    return callback(null, true);
  },
});

export const uploadDocumentFile = (req, res, next) => {
  upload.single("file")(req, res, (error) => {
    if (!error) {
      return next();
    }

    if (error instanceof multer.MulterError && error.code === "LIMIT_FILE_SIZE") {
      return res.status(413).json({
        success: false,
        message: "File size must not exceed 2 MB.",
      });
    }

    return res.status(error.statusCode || 400).json({
      success: false,
      message: error.message || "Unable to upload file.",
    });
  });
};
