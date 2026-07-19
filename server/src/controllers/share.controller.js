import mongoose from "mongoose";
import Document from "../models/Document.js";
import DocumentShare from "../models/DocumentShare.js";
import User from "../models/User.js";

export const shareDocument = async (req, res) => {
  try {
    const { documentId } = req.params;
    const { email } = req.body;

    if (!mongoose.isValidObjectId(documentId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid document id.",
      });
    }

    if (typeof email !== "string" || !email.trim()) {
      return res.status(400).json({
        success: false,
        message: "A recipient email is required.",
      });
    }

    const document = await Document.findById(documentId);

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found.",
      });
    }

    if (!document.owner.equals(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: "Only the document owner can share this document.",
      });
    }

    const recipient = await User.findOne({ email: email.toLowerCase().trim() });

    if (!recipient) {
      return res.status(404).json({
        success: false,
        message: "No user exists with that email address.",
      });
    }

    if (recipient._id.equals(req.user._id)) {
      return res.status(400).json({
        success: false,
        message: "The document owner already has access.",
      });
    }

    const existingShare = await DocumentShare.exists({
      document: document._id,
      sharedWith: recipient._id,
    });

    if (existingShare) {
      return res.status(409).json({
        success: false,
        message: "Document is already shared with this user.",
      });
    }

    const share = await DocumentShare.create({
      document: document._id,
      sharedWith: recipient._id,
    });

    return res.status(201).json({
      success: true,
      data: {
        share: {
          id: share._id,
          documentId: document._id,
          user: {
            id: recipient._id,
            name: recipient.name,
            email: recipient.email,
          },
        },
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Document is already shared with this user.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to share document.",
    });
  }
};

export const getSharedWithMe = async (req, res) => {
  try {
    const shares = await DocumentShare.find({ sharedWith: req.user._id })
      .populate({
        path: "document",
        select: "title content owner createdAt updatedAt",
        populate: { path: "owner", select: "name email" },
      })
      .sort({ updatedAt: -1 });

    const documents = shares
      .filter((share) => share.document)
      .map((share) => share.document);

    return res.status(200).json({
      success: true,
      data: { documents },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve shared documents.",
    });
  }
};
