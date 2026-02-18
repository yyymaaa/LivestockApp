const express = require("express");
const bodyParser = require("body-parser");
require("dotenv").config();

const ussdHandler = require("./ussdHandler");

const app = express();
app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());

app.post("/ussd", ussdHandler);

app.get('/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    
    const atResponse = await fetch('https://api.africastalking.com/version');
    if (!atResponse.ok) throw new Error('Africa\'s Talking API down');
    
    res.json({
      status: 'OK',
      db: 'connected',
      africastalking: 'reachable',
      timestamp: new Date()
    });
  } catch (error) {
    res.status(503).json({
      status: 'SERVICE_UNAVAILABLE',
      error: error.message
    });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`USSD server running on port ${PORT}`);
  console.log(`Test URL: http://localhost:${PORT}`);
});