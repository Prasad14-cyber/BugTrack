const Bug = require('../models/Bug');

/**
 * @desc    Get dashboard summary statistics calculated directly from MongoDB
 * @route   GET /api/dashboard/stats
 */
const getDashboardStats = async (req, res, next) => {
  try {
    const [
      totalBugs,
      openBugs,
      inProgressBugs,
      resolvedBugs,
      closedBugs,
      criticalBugs,
    ] = await Promise.all([
      Bug.countDocuments(),
      Bug.countDocuments({ status: 'Open' }),
      Bug.countDocuments({ status: 'In Progress' }),
      Bug.countDocuments({ status: 'Resolved' }),
      Bug.countDocuments({ status: 'Closed' }),
      Bug.countDocuments({ priority: 'Critical' }),
    ]);

    res.status(200).json({
      success: true,
      data: {
        total: totalBugs,
        open: openBugs,
        inProgress: inProgressBugs,
        resolved: resolvedBugs,
        closed: closedBugs,
        critical: criticalBugs,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboardStats };
