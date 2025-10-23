console.log("🔧 Starting simple test server...");

const http = require("http");

const server = http.createServer((req, res) => {
  console.log("📨 Received request:", req.url);
  res.writeHead(200, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ status: "OK", message: "Simple server works!" }));
});

const PORT = 3000;
server.listen(PORT, () => {
  console.log("✅ Simple server running on port", PORT);
  console.log("🔗 Test: http://localhost:" + PORT);
  console.log("💡 This message means Node.js is working!");
});

// Handle errors
server.on("error", (err) => {
  console.log("❌ Server error:", err.message);
});
