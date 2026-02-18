const express = require('express');
const router = express.Router();
const { getUsers, updateUserRole, getUserById, updateUser, deleteUser, toggleUserBanStatus } = require('../../controllers/admin/manage-users');
const { authenticateToken } = require('../../middleware/authMiddleware');
const { requireAdmin } = require('../../middleware/roleMiddleware');

// Get all users with filters
router.get('/', authenticateToken, requireAdmin, getUsers);

// Update full user info
router.put('/role/:userId', authenticateToken, requireAdmin, updateUserRole);

// Update user role
router.put('/:userId', authenticateToken, requireAdmin, updateUser);

// Get one user
router.get('/:userId', authenticateToken, requireAdmin, getUserById);

// delete user
router.delete('/:userId', authenticateToken, requireAdmin, deleteUser);

//ban User 
router.put('/ban/:userId', authenticateToken, requireAdmin, toggleUserBanStatus);


module.exports = router;
