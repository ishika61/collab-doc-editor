import mongoose from "mongoose";
import Document from "../models/Document.js";
import DocumentShare from "../models/DocumentShare.js";

const isValidDocumentId = (id) => mongoose.isValidObjectId(id);
const isValidTitle = (title) =>
  typeof title === "string" && title.trim().length > 0 && title.trim().length <= 200;

const findAccessibleDocument = async (documentId, userId) => {
  const document = await Document.findById(documentId);

  if (!document || document.owner.equals(userId)) {
    return document;
  }

  const share = await DocumentShare.exists({
    document: document._id,
    sharedWith: userId,
  });

  return share ? document : null;
};

export const createDocument = async (req, res) => {
  try {
    const { title, content } = req.body;

    if (!isValidTitle(title)) {
      return res.status(400).json({
        success: false,
        message: "Document title must be between 1 and 200 characters.",
      });
    }

    if (content !== undefined && typeof content !== "string") {
      return res.status(400).json({
        success: false,
        message: "Document content must be an HTML string.",
      });
    }

    const document = await Document.create({
      title: title.trim(),
      ...(content !== undefined && { content }),
      owner: req.user._id,
    });

    return res.status(201).json({
      success: true,
      data: { document },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to create document.",
    });
  }
};

export const getMyDocuments = async (req, res) => {
  try {
    const documents = await Document.find({ owner: req.user._id })
      .select("title owner createdAt updatedAt")
      .sort({ updatedAt: -1 });

    return res.status(200).json({
      success: true,
      data: { documents },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve documents.",
    });
  }
};

export const getDocument = async (req, res) => {
  try {
    const { documentId } = req.params;

    if (!isValidDocumentId(documentId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid document id.",
      });
    }

    const document = await findAccessibleDocument(documentId, req.user._id);

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: { document },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve document.",
    });
  }
};

export const updateDocument = async (req, res) => {
  try {
    const { documentId } = req.params;
    const { title, content } = req.body;

    if (!isValidDocumentId(documentId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid document id.",
      });
    }

    if (title === undefined && content === undefined) {
      return res.status(400).json({
        success: false,
        message: "Provide a title or content to update.",
      });
    }

    if (title !== undefined && !isValidTitle(title)) {
      return res.status(400).json({
        success: false,
        message: "Document title must be between 1 and 200 characters.",
      });
    }

    if (content !== undefined && typeof content !== "string") {
      return res.status(400).json({
        success: false,
        message: "Document content must be an HTML string.",
      });
    }

    const document = await findAccessibleDocument(documentId, req.user._id);

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found.",
      });
    }

    if (title !== undefined) {
      document.title = title.trim();
    }

    if (content !== undefined) {
      document.content = content;
    }

    await document.save();

    return res.status(200).json({
      success: true,
      data: { document },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to update document.",
    });
  }
};

export const deleteDocument = async (req, res) => {
  try {
    const { documentId } = req.params;

    if (!isValidDocumentId(documentId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid document id.",
      });
    }

    const document = await Document.findOneAndDelete({
      _id: documentId,
      owner: req.user._id,
    });

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found.",
      });
    }

    await DocumentShare.deleteMany({ document: document._id });

    return res.status(204).send();
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to delete document.",
    });
  }
};
