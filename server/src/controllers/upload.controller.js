import Document from "../models/Document.js";

export const uploadDocument = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "A .txt or .md file is required.",
      });
    }

    const title = req.file.originalname.trim();

    if (!title || title.length > 200) {
      return res.status(400).json({
        success: false,
        message: "File name must be between 1 and 200 characters.",
      });
    }

    const document = await Document.create({
      title,
      content: req.file.buffer.toString("utf-8"),
      owner: req.user._id,
    });

    return res.status(201).json({
      success: true,
      data: { document },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to create document from uploaded file.",
    });
  }
};
