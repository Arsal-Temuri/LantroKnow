import mongoose, { Schema, Document } from 'mongoose';

export interface IQuestion extends Document {
  _id: mongoose.Types.ObjectId;
  title: string;
  description: string;
  tags: string[];
  authorId: mongoose.Types.ObjectId;
  author?: { name: string };
  createdAt: Date;
  updatedAt: Date;
  views: number;
  votes: number;
  upvoterIds: mongoose.Types.ObjectId[];
  downvoterIds: mongoose.Types.ObjectId[];
  acceptedAnswerId?: mongoose.Types.ObjectId;
  answerCount: number;
}

const questionSchema = new Schema<IQuestion>(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    tags: { type: [String], default: [] },
    authorId: { type: Schema.Types.ObjectId, required: true, ref: 'User' },
    views: { type: Number, default: 0 },
    votes: { type: Number, default: 0 },
    upvoterIds: { type: [Schema.Types.ObjectId], default: [] },
    downvoterIds: { type: [Schema.Types.ObjectId], default: [] },
    acceptedAnswerId: { type: Schema.Types.ObjectId, ref: 'Answer' },
    answerCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// Index for common queries
questionSchema.index({ authorId: 1 });
questionSchema.index({ createdAt: -1 });
questionSchema.index({ tags: 1 });

export const Question = mongoose.model<IQuestion>('Question', questionSchema);
