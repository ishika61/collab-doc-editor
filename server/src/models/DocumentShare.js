import mongoose from "mongoose";

const documentShareSchema = new mongoose.Schema(
  {
    document: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Document",
      required: true,
    },
    sharedWith: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

documentShareSchema.index({ document: 1, sharedWith: 1 }, { unique: true });
documentShareSchema.index({ sharedWith: 1 });

export default mongoose.model("DocumentShare", documentShareSchema);
