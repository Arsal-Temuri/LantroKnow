import mongoose, { Schema, Document } from 'mongoose';

export interface IAnswer extends Document {
  _id: mongoose.Types.ObjectId;
  content: string;
  questionId: mongoose.Types.ObjectId;
  authorId: mongoose.Types.ObjectId;
  author?: { name: string };
  createdAt: Date;
  updatedAt: Date;
  votes: number;
  upvoterIds: mongoose.Types.ObjectId[];
  downvoterIds: mongoose.Types.ObjectId[];
  isAccepted: boolean;
}

const answerSchema = new Schema<IAnswer>(
  {
    content: { type: String, required: true },
    questionId: { type: Schema.Types.ObjectId, required: true, ref: 'Question' },
    authorId: { type: Schema.Types.ObjectId, required: true, ref: 'User' },
    votes: { type: Number, default: 0 },
    upvoterIds: { type: [Schema.Types.ObjectId], default: [] },
    downvoterIds: { type: [Schema.Types.ObjectId], default: [] },
    isAccepted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// Index for common queries
answerSchema.index({ questionId: 1 });
answerSchema.index({ authorId: 1 });

export const Answer = mongoose.model<IAnswer>('Answer', answerSchema);
