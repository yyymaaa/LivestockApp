const helpers = require('./helpers');
const sessions = {};

module.exports = async (req, res) => {
  const { sessionId, phoneNumber, text } = req.body;
  let session = sessions[sessionId];
  const input = text ? text.split('*') : [];
  const currentInput = input.length > 0 ? input[input.length - 1] : '';
  const step = input.length;

  try {
    // Initialize session
    if (!session) {
      const user = await helpers.getUser(phoneNumber);
      session = {
        user,
        state: 'check_username',
        data: {},
        page: 1,
        items: []
      };
      sessions[sessionId] = session;
    }

    let response = "";
    const user = session.user;

    // State machine
    switch (session.state) {
      // NEW: Check if username needs setup
      case 'check_username':
        if (user.username.startsWith('ussd_user_')) {
          response = "CON Please set your name:";
          session.state = 'set_username';
        } else {
          session.state = 'main_menu';
          response = "CON Redirecting to main menu...";
        }
        break;
        
      // NEW: Set username flow
      case 'set_username':
        if (currentInput.length < 2) {
          response = "END Name must be at least 2 characters";
        } else {
          await helpers.updateUsername(user.user_id, currentInput);
          user.username = currentInput;
          session.state = 'set_location';
          response = "CON Enter your location (e.g., Nairobi):";
        }
        break;
      
      case 'set_location':
        if (currentInput.length < 3) {
          response = "END Location must be at least 3 characters";
        } else {
          await helpers.updateUserLocation(user.user_id, currentInput);
          user.location_name = currentInput;
          session.state = 'main_menu';
          response = "END Setup complete! Dial again to start.";
        }
        break;
        
      case 'main_menu':
        response = `CON Welcome ${user.username}!\n1. Add Listing\n2. My Listings\n3. Find Products\n4. Find Services`;
        session.state = 'option_selection';
        break;

      case 'option_selection':
        switch (currentInput) {
          case '1':
            response = "CON Listing Type:\n1. Product\n2. Service";
            session.state = 'add_listing_type';
            break;
          case '2':
            session.items = await helpers.getUserListings(user.user_id, session.page);
            response = helpers.formatListings(session.items, "Your Listings", session.page);
            session.state = 'view_listings';
            break;
          case '3':
            session.items = await helpers.findListings('product', session.page);
            response = helpers.formatListings(session.items, "Available Products", session.page, true);
            session.state = 'find_products';
            break;
          case '4':
            session.items = await helpers.findListings('service', session.page);
            response = helpers.formatListings(session.items, "Available Services", session.page, true);
            session.state = 'find_services';
            break;
          default:
            response = "END Invalid option. Try again.";
        }
        break;

      case 'add_listing_type':
        session.data.type = currentInput === '1' ? 'product' : 'service';
        session.state = 'add_title';
        response = "CON Enter title:";
        break;

      case 'add_title':
        session.data.title = currentInput;
        session.state = 'add_description';
        response = "CON Enter description:";
        break;

      case 'add_description':
        session.data.description = currentInput;
        session.state = 'add_price';
        response = "CON Enter price (e.g., 5000):";
        break;

      case 'add_price':
        if (isNaN(currentInput)) {
          response = "END Invalid price. Numbers only.";
        } else {
          session.data.price = currentInput;
          if (session.data.type === 'product') {
            session.state = 'add_quantity';
            response = "CON Enter quantity:";
          } else {
            session.state = 'add_slots';
            response = "CON Enter availability (e.g., Mon-Fri 9am-5pm):";
          }
        }
        break;

      case 'add_quantity':
        if (isNaN(currentInput)) {
          response = "END Invalid quantity. Numbers only.";
        } else {
          session.data.quantity = currentInput;
          await helpers.saveProductListing(user.user_id, session.data);
          response = "END Product listed successfully!";
          resetSession(session);
        }
        break;

      case 'add_slots':
        session.data.slots = currentInput;
        await helpers.saveServiceListing(user.user_id, session.data);
        response = "END Service listed successfully!";
        resetSession(session);
        break;

      // Handle listing views and searches
      case 'view_listings':
      case 'find_products':
      case 'find_services':
        // Pagination handling
        if (currentInput === '99') {
          session.page++;
          session.items = await getListingsForState(session);
          response = helpers.formatListings(
            session.items, 
            getPageTitle(session.state), 
            session.page,
            session.state !== 'view_listings'
          );
        } 
        else if (currentInput === '0' && session.page > 1) {
          session.page--;
          session.items = await getListingsForState(session);
          response = helpers.formatListings(
            session.items, 
            getPageTitle(session.state), 
            session.page,
            session.state !== 'view_listings'
          );
        }
        // Item selection
        else if (!isNaN(currentInput)) {
          const index = parseInt(currentInput) - 1;
          if (index >= 0 && index < session.items.length) {
            const item = session.items[index];
            response = `END Contact seller:\n${item.contact_info}\nLocation: ${item.location_name || 'Not specified'}`;
            resetSession(session);
          } else {
            response = "END Invalid selection. Try again.";
          }
        } else {
          response = "END Invalid option. Try again.";
        }
        break;

      default:
        response = "END Session expired. Please dial again.";
    }

    res.set('Content-Type', 'text/plain');
    res.send(response);
    
  } catch (error) {
    console.error('USSD Error:', error);
    res.send("END System error. Please try later.");
  }
};

// Helper functions for session handling
function resetSession(session) {
  session.state = 'main_menu';
  session.data = {};
  session.page = 1;
  session.items = [];
}

async function getListingsForState(session) {
  if (session.state === 'view_listings') {
    return helpers.getUserListings(session.user.user_id, session.page);
  } else if (session.state === 'find_products') {
    return helpers.findListings('product', session.page);
  } else {
    return helpers.findListings('service', session.page);
  }
}

function getPageTitle(state) {
  switch(state) {
    case 'view_listings': return "Your Listings";
    case 'find_products': return "Available Products";
    case 'find_services': return "Available Services";
    default: return "Listings";
  }
}