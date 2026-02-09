import mongoose from 'mongoose';

const runSchema = new mongoose.Schema(
  {
    collectionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Collection',
      required: true,
    },
    collectionName: {
      type: String,
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
      type: String,
      enum: ['passed', 'failed', 'running'],
      default: 'running',
    },
    passedTests: {
      type: Number,
      default: 0,
    },
    failedTests: {
      type: Number,
      default: 0,
    },
    totalTests: {
      type: Number,
      default: 0,
    },
    duration: {
      type: Number, // in milliseconds
      default: 0,
    },
    results: [
      {
        requestName: String,
        method: String,
        url: String,
        statusCode: Number,
        responseTime: Number,
        passed: Boolean,
        failedTests: [String],
      },
    ],
    startedAt: {
      type: Date,
      default: Date.now,
    },
    completedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
runSchema.index({ userId: 1, createdAt: -1 });
runSchema.index({ collectionId: 1, createdAt: -1 });
runSchema.index({ status: 1 });

const Run = mongoose.model('Run', runSchema);

export default Run;
