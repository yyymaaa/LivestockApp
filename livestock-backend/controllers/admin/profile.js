const db = require('../../config/db');
const bcrypt = require('bcryptjs');

// GET admin profile
exports.getProfile = async (req, res) => {
  const { adminId } = req.query;

  try {
    const [rows] = await db.execute(
      'SELECT username, email, contact_info FROM users WHERE id = ? AND role = "Admin"',
      [adminId]
    );

    if (rows.length === 0) return res.status(404).json({ message: 'Admin not found' });

    res.json(rows[0]);
  } catch (err) {
    console.error('Get Profile Error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// PUT update profile
exports.updateProfile = async (req, res) => {
  const { adminId, username, email, contact_info } = req.body;

  try {
    await db.execute(
      'UPDATE users SET username = ?, email = ?, contact_info = ? WHERE id = ? AND role = "Admin"',
      [username, email, contact_info, adminId]
    );

    res.json({ message: 'Profile updated successfully' });
  } catch (err) {
    console.error('Update Profile Error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// PUT update password
exports.updatePassword = async (req, res) => {
  const { adminId, currentPassword, newPassword } = req.body;

  try {
    const [rows] = await db.execute('SELECT password FROM users WHERE id = ? AND role = "Admin"', [adminId]);

    if (rows.length === 0) return res.status(404).json({ message: 'Admin not found' });

    const isMatch = await bcrypt.compare(currentPassword, rows[0].password);
    if (!isMatch) return res.status(400).json({ message: 'Current password is incorrect' });

    const hashed = await bcrypt.hash(newPassword, 10);
    await db.execute('UPDATE users SET password = ? WHERE id = ?', [hashed, adminId]);

    res.json({ message: 'Password updated successfully' });
  } catch (err) {
    console.error('Password Update Error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};
