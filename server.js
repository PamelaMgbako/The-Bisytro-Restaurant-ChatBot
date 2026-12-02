require("dotenv").config();

const express = require("express");

const session = require("express-session");

// Destructure and import Server from socket.io
const { Server} = require ('socket.io');

const http = require('http');

// Import the path module from Node.js
const  path = require("path");

// Creates the the Express app instance and HTTP server wrapping the app in a variable named server,
// Then creates a new instance of the Socket.IO server, passing in the HTTP server as an argument. 
// This allows Socket.IO to work with the Express app and handle WebSocket connections.
const app = express();
const server = http.createServer(app);
const io = new Server(server);

//Defininfg  a PORT constant that checks the environment varaible first, or falls back to 3000 if the environment variable is not set.
const PORT = process.env.PORT || 3000;

// Configure the session middleware with a secret, resave and saveUninitialized options, and a cookie maxAge of 7 days.
 const sessionMiddleware = session({
    secret: process.env.RESTAURANT_SECRET || "restaurant_secret_key",
    resave: false,
    saveUninitialized: true,
    cookie:  {maxAge: 1000 * 60 * 60 * 24 * 7} // 7 days
})

/// Telling app to use middleware that parses incoming JSON and URL-encoded form data.
app.use(express.urlencoded({extended: true}));
app.use(express.json());
app.use(sessionMiddleware);

// Telling app to serve static files from my public directory (using Node's path.join(__dirname, "public")).
app.use(express.static(path.join(__dirname, "public")));

// Attach session to Socket.io with the engine hook specifically for sharing Express session middleware.
io.engine.use(sessionMiddleware);


//Function to get the main menu containing at least 4–5 food items.
const menuItems = [
{ id: 109, name:  "Oha Soup", price: 3700},
{ id: 107, name:  "Fisherman Soup", price: 4000},
{ id: 110, name:  "Fried rice and Grilled Fish", price: 10500},
{ id: 104, name:  "Coconut Rice and Peppered Snails", price: 7000},
{ id: 111, name:  "Egusi Soup and Pounded Yam", price: 6500},
{ id: 112, name:  "Bitterleaf Soup and Semo", price: 6000},
{ id: 113, name:  "Nsala Soup and Pounded Yam", price: 7500},
{ id: 114, name:  "Afang Soup and Garri", price: 5500},
{ id: 115, name:  "Peppered Snail and Fried Plantain", price: 8500},
{ id: 116, name:  "Grilled Catfish and Chips", price: 9500},
{ id: 117, name:  "Jollof Rice and Grilled Chicken", price: 8000},
{ id: 118, name:  "Party Jollof Rice and Turkey", price: 9500},
{ id: 119, name:  "Fried Rice and Peppered Chicken", price: 8800},
{ id: 120, name:  "Asun Rice", price: 7000},
{ id: 121, name:  "Native Rice and Goat Meat", price: 7500},
{ id: 122, name:  "Yam Porridge with Beef", price: 6500},
{ id: 123, name:  "Porridge Beans and Dodo", price: 4500},
{ id: 124, name:  "Ewa Agoyin and Bread", price: 4000},
{ id: 125, name:  "Moi Moi and Pap", price: 3500},
{ id: 126, name:  "Akara and Pap", price: 3000},
{ id: 127, name:  "Boiled Yam and Egg Sauce", price: 5000},
{ id: 128, name:  "Peppered Beef and Chips", price: 7500},
{ id: 129, name:  "Gizdodo", price: 4500},
{ id: 130, name:  "Peppered Chicken Wings", price: 6500},
{ id: 131, name:  "Grilled Croaker Fish", price: 8200},
{ id: 132, name:  "Spaghetti Jollof and Chicken", price: 6500},
{ id: 133, name:  "Seafood Okra Soup and Pounded Yam", price: 11000},
{ id: 134, name:  "Goat Meat Pepper Soup", price: 6000},
{ id: 135, name:  "Assorted Meat Pepper Soup", price: 7000},
{ id: 136, name:  "Fisherman Soup and Rice", price: 7500},
{ id: 137, name:  "Chicken Suya Platter", price: 9000},
{ id: 138, name:  "Beef Suya Platter", price: 7500},
{ id: 139, name:  "Shawarma with Chicken and Beef", price: 5500},
{ id: 140, name:  "Chicken Burger and Chips", price: 6500},
{ id: 141, name:  "Beef Burger and Chips", price: 6000},
{ id: 142, name:  "Chicken and Chips", price: 7500},
{ id: 143, name:  "Grilled Turkey and Fried Plantain", price: 10500},
{ id: 144, name:  "Coconut Rice and Grilled Chicken", price: 8500},
{ id: 145, name:  "Ofada Rice and Ayamase Sauce", price: 7000},
{ id: 146, name:  "Ofada Rice and Assorted Meat", price: 8500},
{ id: 147, name:  "Efo Riro and Pounded Yam", price: 7000},
{ id: 148, name:  "Owo Soup and Starch", price: 8000},
{ id: 149, name:  "Banga Soup and Starch", price: 7500},
{ id: 150, name:  "White Soup and Pounded Yam", price: 8000}
]

// Create the function called getMainMenu() that returns a string formatted with the restaurant's welcome message and menu options.
const getMainMenu = () => {
    return `Welcome to The Bisytro restaurant! 
Here are our menu items:
   - Select 1 to Place an order
   - Select 99 to checkout order
   - Select 98 to see order history
   - Select 97 to see current order
   - Select 0 to cancel order`
};

// Setting Up The Socket.IO Connection:
// The moment a customer opens the website in their browser, the browser connects to the server via Socket.IO.
// The server triggers the "connection" event.

io.on('connection', socket => {

//Socket.io attaches the customer's session right to the request object, allowing you to access the session data within your Socket.IO event handlers.
const session = socket.request.session;

// If this is the customer's very first time visiting 
// We need defensive intialization of the currentOrder and orderHistory arrays in the session object. 
// This ensures that we have a place to store the customer's current order and their order history.
if(!session.currentOrder) {
    session.currentOrder = [];
}
if(!session.orderHistory) {
    session.orderHistory = [];
}

// Once a customer connects, the server should emit a message to the customer containing our getMainMenu() text!
socket.emit("bot_message", { text: getMainMenu() });

// We need to listen for when the user types something in the chat box; incoming messages from the user is sent to the server via the "user_message" event.  
socket.on("user_message", (message) => {
    // Trim the incoming message and parse it into an integer called input).
    const input = parseInt(message.toString().trim(), 10    );
    
    // Check if isNaN(input); If it is NaN, emit a "bot_message" back asking they select a valid number from the options provided in the main menu.
    // And return early!
    // This prevents further processing of invalid input.
    if (isNaN(input)){
    socket.emit("bot_message", { text: "This is an invalid input. Please enter a valid number from the options." });
    return;

    }


switch (input) {
    // The menu showcase; where the customer see what food the restaurant has 
    
    case 1:{
        //Create a menuItems array and .map() converts each raw object into a clean, human-readable line
        const menulist = menuItems.map((item) => {
            return `[${item.id}]  [${item.name}] [${item.price}]`;
        }).join("\n"); //.join("\n") lets each meal sit on its own line like a printed restaurant menu.

        // Emit bot_message telling the user to type the meal ID (e.g. 109) to add it to their basket, or type 97 to view their cart.
        socket.emit("bot_message", {
        text: `📋 Here is our menu:\n\n${menulist}\n\n👉 Type the item number to add it to your order.\n👉 Select 97 to view current order.\n👉 Select 99 to checkout.`
    });
    break;
        }


        // The Basket Inspector
    case 97:

    // Checks the current order/basket. If they haven't picked anything yet, a message is emitted.
        {
    if (session.currentOrder.length === 0) {
        socket.emit("bot_message", {
            text: "🛒 Your current order is empty.\n\nSelect 1 to view the menu and add items."
        });
    } else {
        // 1. Calculate the total price using .reduce() as our digital calculator to add up the price of every dish currently in session.currentOrder.
        const total = session.currentOrder.reduce((sum, item) => sum + item.price, 0);
        // 2. Format the items using .map()
      const orderList = session.currentOrder.map((item, index) => {
          return `${index + 1}. ${item.name} - ₦${item.price.toLocaleString()}`;
        }).join("\n");
        // 3. Emit the bot_message that sends the total sum and reminded them of their choices
        socket.emit("bot_message", {
            text: `🛒 Current Order:\n\n${orderList}\n\n💵 Total: ₦${total.toLocaleString()}\n\n👉 Select 1 to add more items\n👉 Select 99 to checkout\n👉 Select 0 to cancel order`
        });
    }
    break;
}

 // Cancel order
    case 0:
       //Checks if they even had anything in their cart. If already empty, tells them there is nothing to cancel.
        if (session.currentOrder.length === 0) {
        socket.emit("bot_message", {
            text: "ℹ️ You don't have an active order to cancel.\n\n" + getMainMenu()
          
        });
    } else {

        // Completely clear their active session cart in server memory so they won't be charged.
        session.currentOrder = []; 
            //Emit a clear confirmation message and display the main menu again so they can start fresh.
        socket.emit("bot_message", {
            text: "❌ Your current order has been cancelled.\n\n" + getMainMenu()
        });

               session.save();
    }
        break;
    

// See order history: When a customer selects '98', the bot should be able to return all placed orders
    case 98:
        // If session.orderHistory.length === 0, emit a bot_message
        if(session.orderHistory.length === 0) {
            socket.emit("bot_message", {
                text: "📜 You have no placed orders in your history yet.\n\n" + getMainMenu()
            });
        } else{ 
            // if it not empty, we use .map() on session.orderHistory to format each past order into text, join with \n\n, and emit it back!
            const historyText = session.orderHistory.map((order, i) => {
                  const items = order.items.map(it => `${it.name} (₦${it.price.toLocaleString()})`).join(", ");
            return `Order #${i + 1} [${order.date}]:\n Items: ${items}\n Total: ₦ ${order.total.toLocaleString()} (${order.status})`;
        }).join("\n\n");
        
        socket.emit("bot_message", {
            text: `📜 Order History:\n\n${historyText}\n\n` + getMainMenu()

           });
        break;
}

        // Checkout order;The Cashier & Checkout (Paystack)
    case 99:
        // if session.currentOrder.length === 0 the bot must respond with 'No order to place' with an an option to place a new order.
          if(session.currentOrder.length === 0) {
            socket.emit("bot_message", {
                text: "⚠️ No order to place.\n\n👉 Select 1 to see the menu and place an order."
            });
            } else{ 
                // Calculate the total in Naira using .reduce()
               const totalAmount = session.currentOrder.reduce((sum, item) => sum + item.price, 0); 

                // 1. Tell browser to open Paystack popup by emitting a special event named "initiate_payment" to the browser:
               socket.emit("initiate_payment", {
               amount: totalAmount * 100, // Amount in Kobo!
               totalFormatted: totalAmount.toLocaleString(),
               publicKey: process.env.PAYSTACK_PUBLIC_KEY || "pk_test_cf46e912d27805e4d25142835576f0fc40b4cabd"
});
             // 2. The bot immediately sends a message confirming the order is placed
        socket.emit("bot_message", {
        text: `✅ Order placed!\nTotal: ₦${totalAmount.toLocaleString()}.\n\n💳 Please complete your payment using the payment gateway.`
});
            }
               break;

    default: {
      const selectedMeal = menuItems.find(item => item.id === input);

        // Check if the number is a food ID (like 101, 102), or unrecognized!
if (selectedMeal) {
    session.currentOrder.push(selectedMeal);
    // now send the success message!
          socket.emit("bot_message", {
            text: `Added "${selectedMeal.name}" to your basket! 🛒\n\n👉 Enter another item number to add more\n👉 Select 97 to view order\n👉 Select 99 to checkout\n👉 Select 0 to cancel`
        });

         session.save();
    } else {
        socket.emit("bot_message", {
            text: "❓ Unrecognized option.\n\n" + getMainMenu()
        });
    }
    break;
  } // <--- closes default
}   // <--- closes switch (input)
}); // <--- closes socket.on("user_message")


// Add the payment success listener here!
socket.on("payment_success", (data) => {
    if(session.currentOrder && session.currentOrder.length > 0) {
        const totalAmount = session.currentOrder.reduce((sum, item) => sum + item.price, 0);
    
    
    session.orderHistory.push({
        items: [...session.currentOrder],
        total: totalAmount,
        date: new Date().toLocaleString(),
        reference: data.reference,
        status: "Paid"
    });

    session.currentOrder = [];
        socket.emit("bot_message", {
            text: `🎉 Your payment has been confirmed! (Ref: ${data.reference})\nYour delicious meal is now being prepared! 🍳\n\nWould you like to place a new order?\n\n` + getMainMenu()
        });
        session.save();
    }
});


}); // <--- closes io.on("connection")

// Add an explicit fallback route; This tells Express: "Whenever anyone requests ANY page, send them public/index.html!"
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

server.listen(PORT, () => {
     console.log(`Server listening on http://localhost:${PORT}`);
});