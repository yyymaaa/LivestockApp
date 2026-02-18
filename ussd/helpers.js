const pool = require('./db');

// Normalize phone number format
function normalizePhone(phone) {
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.startsWith('254') && cleaned.length === 12) {
    return '0' + cleaned.substring(3);
  }
  return cleaned;
}

// Get or create USSD user with proper username handling
async function getUser(phoneNumber) {
  const localPhone = normalizePhone(phoneNumber);
  
  try {
    // Check existing user
    const [users] = await pool.query(
      "SELECT user_id, username, role, location_name, contact_info FROM user WHERE contact_info = ?", 
      [localPhone]
    );
    
    if (users.length > 0) return users[0];
    
    // Create new USSD user with temporary username
    const tempUsername = `ussd_user_${Date.now()}`;
    const [result] = await pool.query(
      "INSERT INTO user (contact_info, username, role, created_at) VALUES (?, ?, 'USSD User', NOW())",
      [localPhone, tempUsername]
    );
    
    return {
      user_id: result.insertId,
      contact_info: localPhone,
      role: 'USSD User',
      username: tempUsername
    };
  } catch (error) {
    console.error("Error getting user:", error);
    throw error;
  }
}

async function saveProductListing(userId, data) {
  await pool.query(
    `INSERT INTO product_listing 
    (user_id, title, description, price_per_unit, quantity_available, status, created_at) 
    VALUES (?, ?, ?, ?, ?, 'available', NOW())`,
    [userId, data.title, data.description, data.price, data.quantity]
  );
}

async function saveServiceListing(userId, data) {
  await pool.query(
    `INSERT INTO service_listing 
    (user_id, title, description, price, available_slots, status, created_at) 
    VALUES (?, ?, ?, ?, ?, 'available', NOW())`,
    [userId, data.title, data.description, data.price, data.slots]
  );
}

async function getUserListings(userId, page) {
  const limit = 5;
  const offset = (page - 1) * limit;
  
  const [products] = await pool.query(
    `SELECT listing_id AS id, title, price_per_unit AS price 
     FROM product_listing 
     WHERE user_id = ? 
     LIMIT ? OFFSET ?`,
    [userId, limit, offset]
  );
  
  const [services] = await pool.query(
    `SELECT offering_id AS id, title, price 
     FROM service_listing 
     WHERE user_id = ? 
     LIMIT ? OFFSET ?`,
    [userId, limit, offset]
  );
  
  return [...products, ...services];
}

async function findListings(type, page) {
  const limit = 5;
  const offset = (page - 1) * limit;
  const table = type === 'product' ? 'product_listing' : 'service_listing';
  
  const [listings] = await pool.query(
    `SELECT l.*, u.contact_info, u.location_name 
     FROM ${table} l 
     JOIN user u ON l.user_id = u.user_id 
     WHERE l.status = 'available'
     ORDER BY l.created_at DESC
     LIMIT ? OFFSET ?`,
    [limit, offset]
  );
  
  return listings;
}

async function updateUserLocation(userId, location) {
  await pool.query(
    "UPDATE user SET location_name = ? WHERE user_id = ?",
    [location, userId]
  );
}

async function updateUsername(userId, username) {
  await pool.query(
    "UPDATE user SET username = ? WHERE user_id = ?",
    [username, userId]
  );
}

function formatListings(listings, title, page, showContact = false) {
  if (listings.length === 0) return "END No listings found";
  
  let response = `CON ${title} (Page ${page}):\n`;
  
  listings.forEach((item, index) => {
    const location = item.location_name ? `[${item.location_name}] ` : '';
    const contact = showContact ? `\n   Contact: ${item.contact_info}` : '';
    response += `${index+1}. ${location}${item.title} - ${item.price}${contact}\n`;
  });
  
  if (listings.length === 5) response += `\n99. Next Page`;
  if (page > 1) response += `\n0. Previous Page`;
  
  return response;
}

module.exports = {
  normalizePhone,
  getUser,
  saveProductListing,
  saveServiceListing,
  getUserListings,
  findListings,
  updateUserLocation,
  updateUsername,
  formatListings
};