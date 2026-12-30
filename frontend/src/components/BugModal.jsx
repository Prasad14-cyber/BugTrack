import React, { useEffect, useState } from 'react';
import { X, Loader2 } from 'lucide-react';

const PRIORITY_OPTIONS = ['Low', 'Medium', 'High', 'Critical'];
const STATUS_OPTIONS = ['Open', 'In Progress', 'Resolved', 'Closed'];

const INITIAL_FORM = {
  title: '',
  description: '',
  projectName: '',
  priority: 'Medium',
  status: 'Open',
  assignedDeveloper: '',
};

export default function BugModal({ isOpen, bug, onClose, onSave }) {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  const isEditing = Boolean(bug);

  useEffect(() => {
    if (isOpen) {
      if (bug) {
        setFormData({
          title: bug.title || '',
          description: bug.description || '',
          projectName: bug.projectName || '',
          priority: bug.priority || 'Medium',
          status: bug.status || 'Open',
          assignedDeveloper: bug.assignedDeveloper || '',
        });
      } else {
        setFormData(INITIAL_FORM);
      }
      setErrors({});
      setServerError('');
    }
  }, [isOpen, bug]);

  if (!isOpen) return null;

  const validate = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Title is required.';
    } else if (formData.title.trim().length < 3) {
      newErrors.title = 'Title must be at least 3 characters.';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Description is required.';
    } else if (formData.description.trim().length < 5) {
      newErrors.description = 'Description must be at least 5 characters.';
    }

    if (!formData.projectName.trim()) {
      newErrors.projectName = 'Project name is required.';
    }

    if (!formData.assignedDeveloper.trim()) {
      newErrors.assignedDeveloper = 'Assigned developer is required.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    if (!validate()) return;

    setSubmitting(true);
    try {
      await onSave({
        title: formData.title.trim(),
        description: formData.description.trim(),
        projectName: formData.projectName.trim(),
        priority: formData.priority,
        status: formData.status,
        assignedDeveloper: formData.assignedDeveloper.trim(),
      });
      onClose();
    } catch (errMessage) {
      setServerError(errMessage || 'Failed to save bug. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-content modal-lg" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2>{isEditing ? `Edit Bug (${bug.bugId})` : 'Report New Bug'}</h2>
            <p className="modal-subtitle">
              {isEditing
                ? 'Update bug details, status, priority, or assignee.'
                : 'Bug ID and creation date will be generated automatically.'}
            </p>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form" noValidate>
          {serverError && <div className="form-alert-error">{serverError}</div>}

          <div className="form-group">
            <label htmlFor="bug-title">
              Bug Title <span className="required">*</span>
            </label>
            <input
              id="bug-title"
              name="title"
              type="text"
              placeholder="e.g., Login button unresponsive on mobile Safari"
              value={formData.title}
              onChange={handleChange}
              className={errors.title ? 'input-error' : ''}
            />
            {errors.title && <span className="field-error">{errors.title}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="bug-description">
              Description <span className="required">*</span>
            </label>
            <textarea
              id="bug-description"
              name="description"
              rows={4}
              placeholder="Describe the steps to reproduce, expected behavior, and actual result..."
              value={formData.description}
              onChange={handleChange}
              className={errors.description ? 'input-error' : ''}
            />
            {errors.description && (
              <span className="field-error">{errors.description}</span>
            )}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="bug-project">
                Project Name <span className="required">*</span>
              </label>
              <input
                id="bug-project"
                name="projectName"
                type="text"
                placeholder="e.g., E-Commerce Web App"
                value={formData.projectName}
                onChange={handleChange}
                className={errors.projectName ? 'input-error' : ''}
              />
              {errors.projectName && (
                <span className="field-error">{errors.projectName}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="bug-developer">
                Assigned Developer <span className="required">*</span>
              </label>
              <input
                id="bug-developer"
                name="assignedDeveloper"
                type="text"
                placeholder="e.g., Priya Sharma"
                value={formData.assignedDeveloper}
                onChange={handleChange}
                className={errors.assignedDeveloper ? 'input-error' : ''}
              />
              {errors.assignedDeveloper && (
                <span className="field-error">{errors.assignedDeveloper}</span>
              )}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="bug-priority">Priority</label>
              <select
                id="bug-priority"
                name="priority"
                value={formData.priority}
                onChange={handleChange}
              >
                {PRIORITY_OPTIONS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="bug-status">Status</label>
              <select
                id="bug-status"
                name="status"
                value={formData.status}
                onChange={handleChange}
              >
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting && <Loader2 size={16} className="spin" />}
              {isEditing ? 'Save Changes' : 'Create Bug'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
