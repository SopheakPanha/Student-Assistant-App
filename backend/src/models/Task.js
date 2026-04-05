import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: 500,
    },
    category: {
      type: String,
      trim: true,
      lowercase: true,
      default: 'general',
      maxlength: 40,
    },
    tags: {
      type: [String],
      default: [],
    },
    subtasks: {
      type: [
        {
          title: {
            type: String,
            required: true,
            trim: true,
            maxlength: 120,
          },
          completed: {
            type: Boolean,
            default: false,
          },
        },
      ],
      default: [],
    },
    dueDate: {
      type: Date,
      required: true,
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium',
    },
    status: {
      type: String,
      enum: ['pending', 'completed'],
      default: 'pending',
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

taskSchema.pre('save', function syncCompletion(next) {
  this.tags = (this.tags || [])
    .map((tag) => tag.trim().toLowerCase())
    .filter(Boolean);

  if (this.status === 'completed' && !this.completedAt) {
    this.completedAt = new Date();
  }

  if (this.status !== 'completed') {
    this.completedAt = null;
  }

  next();
});

export default mongoose.model('Task', taskSchema);
