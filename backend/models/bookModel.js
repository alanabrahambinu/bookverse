import mongoose from "mongoose";

const bookSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  author: { type: String, required: true, trim: true },
  publishYear: { type: Number, default: null },
  notes: { type: String, default: "" },

  source: { type: String, default: "Manual" },
  externalId: { type: String, default: "" },
  coverUrl: { type: String, default: "" },
  previewLink: { type: String, default: "" },
  readUrl: { type: String, default: "" },
  downloadUrl: { type: String, default: "" },
  infoLink: { type: String, default: "" },
  isbn: { type: String, default: "" },
  accessType: { type: String, default: "UNKNOWN" },
  isPublicDomain: { type: Boolean, default: false },
}, { timestamps: true });

export const Book = mongoose.model("Book", bookSchema);
