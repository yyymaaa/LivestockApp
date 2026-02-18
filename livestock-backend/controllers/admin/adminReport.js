const db = require('../../config/db');

console.log('Admin report controller loaded');
exports.createReport = async (req, res) => {
  console.log('createReport called with body:', req.body);
  const {
    report_type,
    content,
    reporter_id,
    target_user_id,
    product_listing_id,
    service_listing_id,
  } = req.body;

  try {
    const [result] = await db.execute(
      `INSERT INTO reports 
        (report_type, content, reporter_id, target_user_id, product_listing_id, service_listing_id)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        report_type,
        content,
        reporter_id,
        target_user_id || null,
        product_listing_id || null,
        service_listing_id || null,
      ]
    );

    const newReport = {
      report_id: result.insertId,
      report_type,
      content,
      reporter_id,
      target_user_id,
      product_listing_id,
      service_listing_id,
      created_at: new Date(),
    };

    res.status(201).json(newReport);
  } catch (err) {
    console.error('Error creating report:', err);
    res.status(500).json({ error: 'Failed to create report' });
  }
};

exports.getReports = async (req, res) => {
  console.log('getReports called');
  try {
    const [rows] = await db.query('SELECT * FROM reports ORDER BY created_at DESC');
    res.json(Array.isArray(rows) ? rows : []); 
  } catch (err) {
    console.error('Error fetching reports:', err);
    res.status(500).json({ error: 'Failed to fetch reports' });
  }
};
