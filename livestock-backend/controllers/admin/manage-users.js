const db = require('../../config/db');

exports.getUsers = async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const role = req.query.role || 'all';
  const search = req.query.search || '';
  const offset = (page - 1) * limit;

  try {
    let sql = `
      SELECT user_id, username, email, role, contact_info, created_at, is_banned
      FROM user
      WHERE (username LIKE ? OR email LIKE ?)
    `;
    const params = [`%${search}%`, `%${search}%`];

    if (role !== 'all') {
      sql += ' AND role = ?';
      params.push(role);
    }

    sql += ' LIMIT ? OFFSET ?';
    params.push(limit, offset);

    const [users] = await db.query(sql, params);

    let countSql = `
      SELECT COUNT(*) AS count FROM user
      WHERE (username LIKE ? OR email LIKE ?)
    `;
    const countParams = [`%${search}%`, `%${search}%`];

    if (role !== 'all') {
      countSql += ' AND role = ?';
      countParams.push(role);
    }

    const [[{ count }]] = await db.query(countSql, countParams);

    res.json({
      users,
      totalUsers: count,
      currentPage: page,
      totalPages: Math.ceil(count / limit),
    });
  } catch (err) {
    console.error('Error fetching users:', err);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
};

exports.updateUserRole = async (req, res) => {
  const { userId } = req.params;
  const { role } = req.body;

  console.log('Full request body:', req.body);

   console.log(' Role received:', role);

  const validRoles = [
    'admin',
    'Farmer',
    'Livestock Service Provider',
    'Livestock Product Buyer',
  ];

  if (!validRoles.includes(role)) {
    console.log('Invalid role received:', role);
    return res.status(400).json({ error: 'Invalid role' });
  }

  try {
    await db.execute('UPDATE user SET role = ? WHERE user_id = ?', [role, userId]);
    res.json({ message: 'User role updated successfully' });
  } catch (err) {
    console.error('Error updating user role:', err);
    res.status(500).json({ error: 'Failed to update role' });
  }
};

exports.getUserById = async (req, res) => {
  const { userId } = req.params;

  try {
    const [rows] = await db.query('SELECT * FROM user WHERE user_id = ?', [userId]);

    if (rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error('Error fetching user:', err);
    res.status(500).json({ message: 'Server error while fetching user' });
  }
};

exports.updateUser = async (req, res) => {
  const { userId } = req.params;
  const { username, email, role, contact_info } = req.body;

  try {
    await db.query(
      'UPDATE user SET username = ?, email = ?, role = ?, contact_info = ? WHERE user_id = ?',
      [username, email, role, contact_info, userId]
    );

    res.json({ message: 'User updated successfully' });
  } catch (err) {
    console.error('Error updating user:', err);
    res.status(500).json({ error: 'Failed to update user' });
  }
};

exports.deleteUser = async (req, res) => {
  const { userId } = req.params;

  try {
    const [result] = await db.query('DELETE FROM user WHERE user_id = ?', [userId]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ message: 'User deleted successfully' });
  } catch (err) {
    console.error('Error deleting user:', err);
    res.status(500).json({ message: 'Failed to delete user' });
  }
};

exports.toggleUserBanStatus = async (req, res) => {
  const { userId } = req.params;
  const { is_banned } = req.body;

  try {
    const [result] = await db.query(
      'UPDATE user SET is_banned = ? WHERE user_id = ?',
      [is_banned ? 1 : 0, userId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ message: `User has been ${is_banned ? 'banned' : 'unbanned'} successfully` });
  } catch (err) {
    console.error('Error toggling ban status:', err);
    res.status(500).json({ message: 'Failed to update ban status' });
  }
};

