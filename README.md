# Restaurant ChatBot

Live demo: https://your-app-name.onrender.com

A chat-based restaurant ordering app. Customers type numbers to browse a menu, build an order, check out, and pay. Each device gets its own session, so no login is needed. Messages travel over Socket.IO, and payments use a Paystack test account.

## How to Run Locally

1. Clone the repo and go into the folder:
   git clone YOUR_REPO_LINK
   cd restaurant-chatbot
2. Install dependencies:
   npm install
3. Create a .env file in the root folder with these two variables:
   PAYSTACK_PUBLIC_KEY=your_key_here
   RESTUARANT_SECRET=your_key_here
4. Start the app:
   npm start
5. Open http://localhost:3000

## Chatbot Commands

- 1: see the menu and place an order
- 99: checkout the current order
- 98: see order history
- 97: see the current order
- 0: cancel the current order

## Tech Stack

Node.js, Express, Socket.IO, express-session, Paystack Inline
