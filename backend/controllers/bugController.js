const mongoose = require('mongoose');
const Bug = require('../models/Bug');
const {
  PRIORITY_VALUES,
  STATUS_VALUES,
  BUG_FIELD_LIMITS,
} = require('../models/Bug');

const validationError = (res, errors) => res.status(400).json({
  success: false,
  message: 'Validation failed',
  errors,
});

const validateTextField = (value, fieldName, { required = false, min = 0, max } = {}) => {
  if (value === undefined) {
    return required ? [`${fieldName} is required`] : [];
  }
  if (typeof value !== 'string') {
    return [`${fieldName} must be a text string`];
  }

  const trimmed = value.trim();
  const errors = [];
  if (required && trimmed.length === 0) {
    errors.push(`${fieldName} is required`);
  } else if (trimmed.length > 0 && trimmed.length < min) {
    errors.push(`${fieldName} must be at least ${min} characters`);
  }
  if (max !== undefined && trimmed.length > max) {
    errors.push(`${fieldName} cannot exceed ${max} characters`);
  }
  return errors;
};

const validateEnumField = (value, fieldName, allowedValues) => {
  if (value === undefined) return [];
  if (typeof value !== 'string') {
    return [`${fieldName} must be a text string`];
  }
  return allowedValues.includes(value)
    ? []
    : [`${fieldName} must be ${allowedValues.join(', ')}`];
};

const validateCreatePayload = (body) => {
  const errors = [
    ...validateTextField(body.title, 'Title', {
      required: true,
      ...BUG_FIELD_LIMITS.title,
    }),
    ...validateTextField(body.description, 'Description', {
      required: true,
      ...BUG_FIELD_LIMITS.description,
    }),
    ...validateTextField(body.projectName, 'Project name', {
      required: true,
      ...BUG_FIELD_LIMITS.projectName,
    }),
    ...validateEnumField(body.priority, 'Priority', PRIORITY_VALUES),
    ...validateEnumField(body.status, 'Status', STATUS_VALUES),
  ];

  if (body.assignedDeveloper !== undefined) {
    errors.push(...validateTextField(body.assignedDeveloper, 'Assigned developer', {
      max: BUG_FIELD_LIMITS.assignedDeveloper.max,
    }));
  }

  return errors;
};

const validateUpdatePayload = (body) => {
  const errors = [];

  if (body.title !== undefined) {
    errors.push(...validateTextField(body.title, 'Title', {
      required: true,
      ...BUG_FIELD_LIMITS.title,
    }));
  }
  if (body.description !== undefined) {
    errors.push(...validateTextField(body.description, 'Description', {
      required: true,
      ...BUG_FIELD_LIMITS.description,
    }));
  }
  if (body.projectName !== undefined) {
    errors.push(...validateTextField(body.projectName, 'Project name', {
      required: true,
      ...BUG_FIELD_LIMITS.projectName,
    }));
  }
  if (body.priority !== undefined) {
    errors.push(...validateEnumField(body.priority, 'Priority', PRIORITY_VALUES));
  }
  if (body.status !== undefined) {
    errors.push(...validateEnumField(body.status, 'Status', STATUS_VALUES));
  }
  if (body.assignedDeveloper !== undefined) {
    errors.push(...validateTextField(body.assignedDeveloper, 'Assigned developer', {
      max: BUG_FIELD_LIMITS.assignedDeveloper.max,
    }));
  }

  return errors;
};

/**
 * Escapes special regex characters so user search text cannot break MongoDB queries.
 */
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Helper to validate a MongoDB ObjectId before querying.
 */
const isValidObjectId = (id) =>
  typeof id === 'string'
  && /^[a-fA-F0-9]{24}$/.test(id)
  && mongoose.Types.ObjectId.isValid(id);

/**
 * @desc    Create a new bug
 * @route   POST /api/bugs
 */
const createBug = async (req, res, next) => {
  try {
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
      return validationError(res, ['Request body must be a JSON object']);
    }

    const { title, description, projectName, priority, status, assignedDeveloper } = req.body;
    const errors = validateCreatePayload(req.body);
    if (errors.length > 0) {
      return validationError(res, errors);
    }

    const bug = await Bug.create({
      title: title.trim(),
      description: description.trim(),
      projectName: projectName.trim(),
      priority: priority === undefined ? 'Medium' : priority,
      status: status === undefined ? 'Open' : status,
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

    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
      return validationError(res, ['Request body must be a JSON object']);
    }

    const { title, description, projectName, priority, status, assignedDeveloper } = req.body;
    const errors = validateUpdatePayload(req.body);
    if (errors.length > 0) {
      return validationError(res, errors);
    }
    const updates = {};
    if (title !== undefined) updates.title = title.trim();
    if (description !== undefined) updates.description = description.trim();
    if (projectName !== undefined) updates.projectName = projectName.trim();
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
    if (Object.keys(updates).length === 0) {
      return validationError(res, ['Please provide at least one editable field to update']);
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

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid bug ID format',
      });
    }

    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
      return validationError(res, ['Request body must be a JSON object']);
    }

    const { status, priority } = req.body;

    if (status === undefined && priority === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a status or priority to update',
      });
    }

    const errors = [
      ...validateEnumField(status, 'Status', STATUS_VALUES),
      ...validateEnumField(priority, 'Priority', PRIORITY_VALUES),
    ];
    if (errors.length > 0) {
      return validationError(res, errors);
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
