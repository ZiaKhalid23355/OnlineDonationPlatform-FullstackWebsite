import mongoose from "mongoose";

const donationSchema = new mongoose.Schema(
  {
    cause: { type: mongoose.Schema.Types.ObjectId, ref: "Cause", required: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true },
    amountCents: { type: Number, required: true, min: 100 },
    currency: { type: String, default: "EUR" },
    donorName: { type: String, required: true, trim: true, maxlength: 80 },
    // Only used for the receipt; never shown publicly
    email: { type: String, lowercase: true, trim: true, maxlength: 254, select: false },
    isAnonymous: { type: Boolean, default: false },
    message: { type: String, trim: true, maxlength: 280 },
    // Unguessable receipt reference, e.g. "DEMO-7K3Q9X2M"
    reference: { type: String, required: true, unique: true },
    // Demo platform: no payment provider, so every donation completes immediately
    status: { type: String, enum: ["completed"], default: "completed" },
  },
  { timestamps: true }
);

donationSchema.index({ createdAt: -1 });

export default mongoose.model("Donation", donationSchema);
