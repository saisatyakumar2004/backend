const mongoose = require("mongoose");
const { TASK_STATUS, TASK_PRIORITY } = require("../constants");

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      minlength: [3, "Title must be at least 3 characters long"],
      maxlength: [150, "Title cannot exceed 150 characters"],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [2000, "Description cannot exceed 2000 characters"],
      default: "",
    },
    status: {
      type: String,
      enum: Object.values(TASK_STATUS),
      default: TASK_STATUS.PENDING,
    },
    priority: {
      type: String,
      enum: Object.values(TASK_PRIORITY),
      default: TASK_PRIORITY.MEDIUM,
    },
    dueDate: {
      type: Date,
      default: null,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index to speed up "list my tasks, filtered/sorted" queries
taskSchema.index({ user: 1, status: 1, priority: 1 });
taskSchema.index({ user: 1, createdAt: -1 });
// Text index to support ?search= on title and description
taskSchema.index({ title: "text", description: "text" });

module.exports = mongoose.model("Task", taskSchema);
