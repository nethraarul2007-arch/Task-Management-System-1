const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      maxlength: [100, "Title cannot be longer than 100 characters"],
    },
    description: {
      type: String,
      trim: true,
      default: "",
      maxlength: [500, "Description cannot be longer than 500 characters"],
    },
    status: {
      type: String,
      enum: {
        values: ["Pending", "In Progress", "Completed"],
        message: "Status must be Pending, In Progress or Completed",
      },
      default: "Pending",
    },
    priority: {
      type: String,
      enum: {
        values: ["Low", "Medium", "High"],
        message: "Priority must be Low, Medium or High",
      },
      default: "Medium",
    },
    dueDate: { type: Date },
    // Bonus: task categories
    category: {
      type: String,
      enum: {
        values: ["Personal", "Work", "Study", "Other"],
        message: "Category must be Personal, Work, Study or Other",
      },
      default: "Other",
    },
  },
  { timestamps: true } // adds createdAt and updatedAt automatically
);

module.exports = mongoose.model("Task", taskSchema);
