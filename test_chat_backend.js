
const { io } = require("socket.io-client");

const socket = io("http://localhost:1979");

socket.on("connect", () => {
  console.log("Connected to backend");
  
  // Send a test message
  console.log("Sending: Hello Alice");
  socket.emit("message", { text: "Hello Alice" });
});

socket.on("response", (data) => {
  console.log("Received Response:", data.text);
  socket.close();
});

socket.on("error", (data) => {
  console.error("Received Error:", data);
  socket.close();
});

socket.on("disconnect", () => {
  console.log("Disconnected");
});

// Timeout
setTimeout(() => {
  console.log("Timeout waiting for response");
  socket.close();
}, 10000);
