

const socket = io()

const chatBox = document.getElementById("chat-box");
const messageInput = document.getElementById("message-input");
const sendButton = document.getElementById("send-button");

function addMessage(text, isUser) {
    const msgDiv = document.createElement("div");
    msgDiv.className = isUser ? "message user-msg" : "message bot-msg";
    msgDiv.textContent = text;
    chatBox.appendChild(msgDiv);
    chatBox.scrollTop = chatBox.scrollHeight;
}

function sendMessage() {
    const message = messageInput.value.trim();
    if (!message) return;

    // 1. Show user message on screen
    addMessage(message, true);

    // 2. Send to server
    socket.emit("user_message", message);

    // 3. Clear text box
    messageInput.value = "";
}

messageInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        sendMessage();
    }
});

sendButton.addEventListener("click", sendMessage);

socket.on("bot_message", (data) => {
    addMessage(data.text, false);
});

socket.on("initiate_payment", (data) => {
    const handler = PaystackPop.setup({
        key: data.publicKey,
        email: "customer@bistro.com",
        amount: data.amount,
        currency: "NGN",
        callback: function (response) {
            // Payment succeeded! Tell the server!
            socket.emit("payment_success", { reference: response.reference });
        },
        onClose: function () {
            addMessage("⚠️ Payment cancelled. You can type 99 to try again.", false);
        }
    });

    handler.openIframe();
});