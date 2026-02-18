const db = require('../../config/db');

// Get Listings with Pagination and Type Filtering
exports.getListings = async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const type = req.query.type || 'all';
  const role = req.query.role || 'all';
  const search = req.query.search || '';
  const offset = (page - 1) * limit;

  try {
    let listings = [];
    let total = 0;

    if (type === 'product') {
      const [rows] = await db.query(`
        SELECT 
          p.listing_id AS id, 
          p.title, 
          p.status, 
          p.created_at, 
          u.username,
          u.role,
          'Product' AS listing_type
        FROM product_listing p
        JOIN user u ON p.user_id = u.user_id
        ORDER BY p.created_at DESC
        LIMIT ? OFFSET ?`,
        [`%${search}%`, `%${search}%`, `%${search}%`, limit, offset]);

      const [[{ count }]] = await db.query(`
      SELECT COUNT(*) AS count 
      FROM product_listing p
      JOIN user u ON p.user_id = u.user_id
      WHERE p.title LIKE ? OR u.username LIKE ? OR u.role LIKE ?`,
      [`%${search}%`, `%${search}%`, `%${search}%`]);
      
      listings = rows;
      total = count;

    } else if (type === 'service') {
      const [rows] = await db.query(`
        SELECT 
          s.offering_id AS id, 
          s.title, 
          s.status, 
          s.created_at, 
          u.username,
          u.role,
          'Service' AS listing_type
        FROM service_listing s
        JOIN user u ON s.user_id = u.user_id
        ORDER BY s.created_at DESC
        LIMIT ? OFFSET ?`,
        
        [`%${search}%`, `%${search}%`, `%${search}%`, limit, offset]);

      const [[{ count }]] = await db.query(`
        SELECT COUNT(*) AS count 
        FROM service_listing s
        JOIN user u ON s.user_id = u.user_id
        WHERE s.title LIKE ? OR u.username LIKE ? OR u.role LIKE ?`,
        [`%${search}%`, `%${search}%`, `%${search}%`]);

      listings = rows;
      total = count;

    } else {
      const [products] = await db.query(`
        SELECT 
          p.listing_id AS id, 
          p.title, 
          p.status, 
          p.created_at, 
          u.username,
          u.role,
          'Product' AS listing_type
        FROM product_listing p
        JOIN user u ON p.user_id = u.user_id`);

      const [services] = await db.query(`
        SELECT 
          s.offering_id AS id, 
          s.title, 
          s.status, 
          s.created_at, 
          u.username,
          u.role,
          'Service' AS listing_type
        FROM service_listing s
        JOIN user u ON s.user_id = u.user_id`);

      const combined = [...products, ...services];
      total = combined.length;

      listings = combined
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
        .slice(offset, offset + limit); 
    }

    return res.json({
      listings,
      totalListings: total,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
    });
  } catch (err) {
    console.error('Error fetching listings:', err);
    res.status(500).json({ error: 'Failed to fetch listings' });
  }
};

// Get Single Listing By ID
exports.getListingById = async (req, res) => {
  const { id } = req.params;

  try {
    const [product] = await db.query(`
      SELECT 
        p.listing_id AS id, 
        p.title, 
        p.status, 
        p.created_at, 
        u.username, 
        u.role,
        'Product' AS listing_type
      FROM product_listing p
      JOIN user u ON p.user_id = u.user_id
      WHERE p.listing_id = ?`, [id]);

    if (product.length > 0) return res.json(product[0]);

    const [service] = await db.query(`
      SELECT 
        s.offering_id AS id, 
        s.title, 
        s.status, 
        s.created_at, 
        u.username, 
        u.role,
        'Service' AS listing_type
      FROM service_listing s
      JOIN user u ON s.user_id = u.user_id
      WHERE s.offering_id = ?`, [id]);

    if (service.length > 0) return res.json(service[0]);

    res.status(404).json({ error: 'Listing not found' });
  } catch (err) {
    console.error('Error fetching listing by ID:', err);
    res.status(500).json({ error: 'Failed to fetch listing' });
  }
};

// Update Listing By ID
exports.updateListingById = async (req, res) => {
  const { id } = req.params;
  const { title, status } = req.body;

  try {
    const [productResult] = await db.query(`
      UPDATE product_listing 
      SET title = ?, status = ?
      WHERE listing_id = ?`, [title, status, id]);

    if (productResult.affectedRows > 0) {
      return res.json({ message: 'Product listing updated successfully' });
    }

    const [serviceResult] = await db.query(`
      UPDATE service_listing 
      SET title = ?, status = ?
      WHERE offering_id = ?`, [title, status, id]);

    if (serviceResult.affectedRows > 0) {
      return res.json({ message: 'Service listing updated successfully' });
    }

    return res.status(404).json({ error: 'Listing not found' });
  } catch (err) {
    console.error('Error updating listing:', err);
    res.status(500).json({ error: 'Failed to update listing' });
  }
};

exports.getAllListings = async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const offset = (page - 1) * limit;
  const type = req.query.type || 'all';
  const search = req.query.search || '';

  try {
    let baseQuery = `
      SELECT l.id, l.title, l.listing_type, l.status, l.created_at,
             u.username, u.role
      FROM listings l
      JOIN user u ON l.user_id = u.user_id
      WHERE (l.title LIKE ? OR u.username LIKE ? OR u.role LIKE ?)
    `;

    const params = [`%${search}%`, `%${search}%`, `%${search}%`];

    if (type !== 'all') {
      baseQuery += ' AND l.listing_type = ?';
      params.push(type);
    }

    const countQuery = `
      SELECT COUNT(*) AS count
      FROM listings l
      JOIN user u ON l.user_id = u.user_id
      WHERE (l.title LIKE ? OR u.username LIKE ? OR u.role LIKE ?)
      ${type !== 'all' ? ' AND l.listing_type = ?' : ''}
    `;

    const countParams = [...params];

    // Add pagination
    baseQuery += ' ORDER BY l.created_at DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    const [listings] = await db.query(baseQuery, params);
    const [[{ count }]] = await db.query(countQuery, countParams);

    res.json({
      listings,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
    });
  } catch (err) {
    console.error('Error fetching listings:', err);
    res.status(500).json({ error: 'Failed to fetch listings' });
  }
};

// Delete Listing
exports.deleteListing = async (req, res) => {
  const { listingId } = req.params;

  try {
    const [productResult] = await db.query(`
      DELETE FROM product_listing WHERE listing_id = ?`, [listingId]);

    if (productResult.affectedRows > 0) {
      return res.json({ message: 'Product listing deleted successfully' });
    }

    const [serviceResult] = await db.query(`
      DELETE FROM service_listing WHERE offering_id = ?`, [listingId]);

    if (serviceResult.affectedRows > 0) {
      return res.json({ message: 'Service listing deleted successfully' });
    }

    return res.status(404).json({ error: 'Listing not found' });
  } catch (err) {
    console.error('Error deleting listing:', err);
    res.status(500).json({ error: 'Failed to delete listing' });
  }
};
