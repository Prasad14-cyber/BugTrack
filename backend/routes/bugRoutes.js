const express = require('express');
const {
  createBug,
  getAllBugs,
  getBugById,
  updateBug,
  updateBugStatus,
  deleteBug,
} = require('../controllers/bugController');

const router = express.Router();

// Collection routes: /api/bugs
router.route('/').get(getAllBugs).post(createBug);

// Single bug routes: /api/bugs/:id
router.route('/:id').get(getBugById).put(updateBug).delete(deleteBug);

// Status / priority quick-update route: /api/bugs/:id/status
router.patch('/:id/status', updateBugStatus);

module.exports = router;
