import mongoose, { Schema, Document } from 'mongoose';

export interface IAIInsight extends Document {
  _id: mongoose.Types.ObjectId;
  type: 'SENTIMENT' | 'SUMMARY' | 'GAP_ANALYSIS' | 'TOPIC_CLUSTERING' | 'RECOMMENDATION';
  questionId?: mongoose.Types.ObjectId;
  content: string;
  metadata: Record<string, unknown>;
  generatedAt: Date;
  expiresAt?: Date;
}

const aiInsightSchema = new Schema<IAIInsight>(
  {
    type: {
      type: String,
      enum: ['SENTIMENT', 'SUMMARY', 'GAP_ANALYSIS', 'TOPIC_CLUSTERING', 'RECOMMENDATION'],
      required: true,
    },
    questionId: { type: Schema.Types.ObjectId, ref: 'Question' },
    content: { type: String, required: true },
    metadata: { type: Schema.Types.Mixed, default: {} },
    generatedAt: { type: Date, default: Date.now },
    expiresAt: { type: Date },
  },
  { timestamps: false }
);

export const AIInsight = mongoose.model<IAIInsight>('AIInsight', aiInsightSchema);
