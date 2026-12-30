const mongoose = require('mongoose');
const Bug = require('../models/Bug');
const { PRIORITY_VALUES, STATUS_VALUES } = require('../models/Bug');

/**
 * Escapes special regex characters so user search text cannot break MongoDB queries.
 */
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Helper to validate a MongoDB ObjectId before querying.
 */
const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

/**
 * @desc    Create a new bug
 * @route   POST /api/bugs
 */
const createBug = async (req, res, next) => {
  try {
    const { title, description, projectName, priority, status, assignedDeveloper } = req.body;

    if (assignedDeveloper !== undefined && typeof assignedDeveloper !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Assigned developer must be a text string',
      });
    }

    const bug = await Bug.create({
      title,
      description,
      projectName,
      priority: priority || 'Medium',
      status: status || 'Open',
      assignedDeveloper: assignedDeveloper?.trim() || 'Unassigned',
    });

    res.status(201).json({
      success: true,
      message: 'Bug created successfully',
      data: bug,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all bugs with optional search (title), status, and priority filters
 * @route   GET /api/bugs?search=&status=&priority=
 */
const getAllBugs = async (req, res, next) => {
  try {
    const { search, status, priority } = req.query;
    const filter = {};

    if (typeof search === 'string' && search.trim()) {
      filter.title = { $regex: escapeRegex(search.trim()), $options: 'i' };
    }

    if (status && status !== 'All') {
      if (!STATUS_VALUES.includes(status)) {
        return res.status(400).json({
          success: false,
          message: `Invalid status filter. Allowed values: ${STATUS_VALUES.join(', ')}`,
        });
      }
      filter.status = status;
    }

    if (priority && priority !== 'All') {
      if (!PRIORITY_VALUES.includes(priority)) {
        return res.status(400).json({
          success: false,
          message: `Invalid priority filter. Allowed values: ${PRIORITY_VALUES.join(', ')}`,
        });
      }
      filter.priority = priority;
    }

    const bugs = await Bug.find(filter).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: bugs.length,
      data: bugs,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get a single bug by MongoDB _id
 * @route   GET /api/bugs/:id
 */
const getBugById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid bug ID format',
      });
    }

    const bug = await Bug.findById(id);

    if (!bug) {
      return res.status(404).json({
        success: false,
        message: 'Bug not found',
      });
    }

    res.status(200).json({
      success: true,
      data: bug,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update all editable bug details
 * @route   PUT /api/bugs/:id
 */
const updateBug = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid bug ID format',
      });
    }

    const { title, description, projectName, priority, status, assignedDeveloper } = req.body;

    const updates = {};
    if (title !== undefined) updates.title = title;
    if (description !== undefined) updates.description = description;
    if (projectName !== undefined) updates.projectName = projectName;
    if (priority !== undefined) updates.priority = priority;
    if (status !== undefined) updates.status = status;
    if (assignedDeveloper !== undefined) {
      if (typeof assignedDeveloper !== 'string') {
        return res.status(400).json({
          success: false,
          message: 'Assigned developer must be a text string',
        });
      }
      updates.assignedDeveloper = assignedDeveloper.trim() || 'Unassigned';
    }

    const bug = await Bug.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    if (!bug) {
      return res.status(404).json({
        success: false,
        message: 'Bug not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Bug updated successfully',
      data: bug,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update only a bug's status (and optionally priority)
 * @route   PATCH /api/bugs/:id/status
 */
const updateBugStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, priority } = req.body;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid bug ID format',
      });
    }

    if (status === undefined && priority === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a status or priority to update',
      });
    }

    const updates = {};
    if (status !== undefined) updates.status = status;
    if (priority !== undefined) updates.priority = priority;

    const bug = await Bug.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    if (!bug) {
      return res.status(404).json({
        success: false,
        message: 'Bug not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Bug status updated successfully',
      data: bug,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a bug by MongoDB _id
 * @route   DELETE /api/bugs/:id
 */
const deleteBug = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid bug ID format',
      });
    }

    const bug = await Bug.findByIdAndDelete(id);

    if (!bug) {
      return res.status(404).json({
        success: false,
        message: 'Bug not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Bug deleted successfully',
      data: { id: bug._id, bugId: bug.bugId },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createBug,
  getAllBugs,
  getBugById,
  updateBug,
  updateBugStatus,
  deleteBug,
};
