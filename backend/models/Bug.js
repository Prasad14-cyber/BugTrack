const mongoose = require('mongoose');
const Counter = require('./Counter');

const PRIORITY_VALUES = ['Low', 'Medium', 'High', 'Critical'];
const STATUS_VALUES = ['Open', 'In Progress', 'Resolved', 'Closed'];
const BUG_FIELD_LIMITS = {
  title: { min: 3, max: 150 },
  description: { min: 5, max: 2000 },
  projectName: { max: 100 },
  assignedDeveloper: { max: 100 },
};

const bugSchema = new mongoose.Schema(
  {
    bugId: {
      type: String,
      unique: true,
      immutable: true,
    },
    title: {
      type: String,
      required: [true, 'Bug title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [150, 'Title cannot exceed 150 characters'],
    },
    description: {
      type: String,
      required: [true, 'Bug description is required'],
      trim: true,
      minlength: [5, 'Description must be at least 5 characters'],
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    projectName: {
      type: String,
      required: [true, 'Project name is required'],
      trim: true,
      minlength: [1, 'Project name is required'],
      maxlength: [100, 'Project name cannot exceed 100 characters'],
    },
    priority: {
      type: String,
      required: [true, 'Priority is required'],
      enum: {
        values: PRIORITY_VALUES,
        message: 'Priority must be Low, Medium, High, or Critical',
      },
      default: 'Medium',
    },
    status: {
      type: String,
      required: [true, 'Status is required'],
      enum: {
        values: STATUS_VALUES,
        message: 'Status must be Open, In Progress, Resolved, or Closed',
      },
      default: 'Open',
    },
    assignedDeveloper: {
      type: String,
      required: [true, 'Assigned developer is required'],
      trim: true,
      maxlength: [100, 'Developer name cannot exceed 100 characters'],
      default: 'Unassigned',
    },
  },
  {
    // Automatically adds createdAt and updatedAt fields
    timestamps: true,
  }
);

// Automatically generate a sequential Bug ID (e.g., BUG-0001) before saving a new bug
bugSchema.pre('save', async function generateBugId(next) {
  if (!this.isNew || this.bugId) {
    return next();
  }

  try {
    const counter = await Counter.findByIdAndUpdate(
      { _id: 'bugId' },
      { $inc: { seq: 1 } },
      { new: true, upsert: true }
    );

    const paddedNumber = String(counter.seq).padStart(4, '0');
    this.bugId = `BUG-${paddedNumber}`;
    next();
  } catch (error) {
    next(error);
  }
});

const Bug = mongoose.model('Bug', bugSchema);

module.exports = Bug;
module.exports.PRIORITY_VALUES = PRIORITY_VALUES;
module.exports.STATUS_VALUES = STATUS_VALUES;
module.exports.BUG_FIELD_LIMITS = BUG_FIELD_LIMITS;
