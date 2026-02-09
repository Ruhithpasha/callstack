import mongoose from 'mongoose';

const collectionSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Collection name is required'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    requests: [
      {
        name: {
          type: String,
          required: true,
        },
        method: {
          type: String,
          enum: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'],
          default: 'GET',
        },
        url: {
          type: String,
          required: true,
        },
        headers: {
          type: Map,
          of: String,
          default: {},
        },
        body: {
          type: String,
          default: '',
        },
        tests: [
          {
            type: {
              type: String,
              enum: ['status', 'header', 'body', 'responseTime'],
              required: true,
            },
            field: String,
            operator: {
              type: String,
              enum: ['equals', 'contains', 'lessThan', 'greaterThan', 'exists'],
              required: true,
            },
            value: String,
          },
        ],
        order: {
          type: Number,
          default: 0,
        },
      },
    ],
  },
  {
    timestamps: true,
  }
);

// Indexes
collectionSchema.index({ userId: 1, createdAt: -1 });
collectionSchema.index({ name: 1, userId: 1 });

const Collection = mongoose.model('Collection', collectionSchema);

export default Collection;
