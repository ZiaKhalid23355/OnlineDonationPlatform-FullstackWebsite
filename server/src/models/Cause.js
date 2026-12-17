import mongoose from "mongoose";

export const CATEGORIES = ["Environment", "Health", "Education", "Community", "Emergency"];

const causeSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    title: { type: String, required: true, trim: true, maxlength: 80 },
    category: { type: String, enum: CATEGORIES, required: true },
    summary: { type: String, required: true, trim: true, maxlength: 160 },
    story: { type: String, required: true, trim: true, maxlength: 3000 },
    image: { type: String, required: true, trim: true },
    video: { type: String, trim: true },
    goalCents: { type: Number, required: true, min: 100 },
    // Running totals, updated in the same transaction as each donation
    raisedCents: { type: Number, default: 0, min: 0 },
    donationCount: { type: Number, default: 0, min: 0 },
    featured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
  },
  {
    timestamps: true,
    toJSON: {
      versionKey: false,
      transform: (doc, ret) => {
        ret.id = ret._id.toString();
        delete ret._id;
        // The API speaks euros; cents stay internal
        ret.goal = ret.goalCents / 100;
        ret.raised = ret.raisedCents / 100;
        delete ret.goalCents;
        delete ret.raisedCents;
        delete ret.progress; // helper field from the "closest to goal" sort
        return ret;
      },
    },
  }
);

causeSchema.index({ isActive: 1, category: 1 });

export default mongoose.model("Cause", causeSchema);
