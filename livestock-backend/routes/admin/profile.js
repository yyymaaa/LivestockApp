const express = require('express');
const router = express.Router();
const {
  getProfile,
  updateProfile,
  updatePassword,
} = require('../../controllers/admin/profile');

router.get('/', getProfile);           // /api/admin/profile?adminId=1
router.put('/', updateProfile);        // body: { adminId, username, email, contact_info }
router.put('/password', updatePassword); // body: { adminId, currentPassword, newPassword }

module.exports = router;
