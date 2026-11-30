const mongoose = require('mongoose');

const { Schema } = mongoose;

const topicSchema = new Schema(
  {
    pathId: {
      type: Schema.Types.ObjectId,
      ref: 'LearningPath',
      required: true,
      index: true,
    },
    stageId: {
      type: Schema.Types.ObjectId,
      ref: 'Stage',
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '', trim: true },
    order: { type: Number, required: true },
    prerequisites: [{ type: Schema.Types.ObjectId, ref: 'Topic' }],
    passingScore: { type: Number, default: 60, min: 0, max: 100 },
  },
  { timestamps: true }
);

topicSchema.index({ pathId: 1, stageId: 1, order: 1 });

module.exports = mongoose.model('Topic', topicSchema);
