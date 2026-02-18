const express = require('express');
const router = express.Router();
const {
  getListings,
  deleteListing,
  getListingById,
  updateListingById, 
  getAllListings
} = require('../../controllers/admin/manageListings');
const { authenticateToken } = require('../../middleware/authMiddleware');
const { requireAdmin } = require('../../middleware/roleMiddleware');

// Paginated listings
router.get('/', authenticateToken, requireAdmin, getListings);

// Get single listing by ID
router.get('/:id', authenticateToken, requireAdmin, getListingById);

// Update listing by ID
router.put('/:id', authenticateToken, requireAdmin, updateListingById);

// Delete listing
router.delete('/:listingId', authenticateToken, requireAdmin, deleteListing);

module.exports = router;
