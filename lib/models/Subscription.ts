import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface ISubscription extends Document {
  userId: string;
  planId: string;
  valorMensal?: number;
  expiresAt: Date;
  status: "active" | "expiring" | "expired" | "delinquent";
  lastBillingContactAt?: Date | null;
  createdAt?: Date;
  updatedAt?: Date;
}

const SubscriptionSchema = new Schema<ISubscription>(
  {
    userId: { type: String, required: true, trim: true, index: true },
    planId: { type: String, required: true, trim: true },
    valorMensal: { type: Number, min: 0, default: null },
    expiresAt: { type: Date, required: true, index: true },
    status: {
      type: String,
      required: true,
      enum: ["active", "expiring", "expired", "delinquent"],
      default: "active",
      index: true,
    },
    lastBillingContactAt: { type: Date, default: null },
  },
  { timestamps: true, collection: "subscriptions" }
);

SubscriptionSchema.index({ userId: 1, status: 1, expiresAt: 1 });

const Subscription: Model<ISubscription> =
  (mongoose.models.Subscription as Model<ISubscription> | undefined) ||
  mongoose.model<ISubscription>("Subscription", SubscriptionSchema);

export default Subscription;
