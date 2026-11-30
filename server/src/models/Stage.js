const mongoose = require('mongoose');

const { Schema } = mongoose;

const stageSchema = new Schema(
  {
    pathId: {
      type: Schema.Types.ObjectId,
      ref: 'LearningPath',
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '', trim: true },
    order: { type: Number, required: true },
  },
  { timestamps: true }
);

stageSchema.index({ pathId: 1, order: 1 });

module.exports = mongoose.model('Stage', stageSchema);
