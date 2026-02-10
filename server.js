const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 3000;

let products = [
  {
    id: "orbit-pro-max",
    category: "Orbit Phone",
    name: "Orbit Phone Pro Max",
    tagline: "The ultimate Orbit experience.",
    description:
      "A massive display, pro-grade cameras, and a battery built for all-day work and play.",
    price: 119999,
    visual: "phone-pro-max",
    swatches: ["#ff7a50", "#10151c", "#f2f2f2"],
    image:
      "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='280' height='360' viewBox='0 0 280 360'><defs><linearGradient id='g1' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='%23ffb07c'/><stop offset='1' stop-color='%23ff6a3d'/></linearGradient><linearGradient id='g2' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='%23202a36'/><stop offset='1' stop-color='%230a0d12'/></linearGradient></defs><rect x='28' y='16' width='180' height='328' rx='34' fill='url(%23g1)'/><rect x='66' y='30' width='180' height='328' rx='34' fill='url(%23g2)' opacity='0.75'/><circle cx='74' cy='64' r='18' fill='%23111721'/><circle cx='118' cy='64' r='18' fill='%23111721'/><circle cx='96' cy='102' r='18' fill='%23111721'/><circle cx='210' cy='70' r='6' fill='%23ffffff' opacity='0.8'/></svg>",
  },
  {
    id: "orbit-pro",
    category: "Orbit Phone",
    name: "Orbit Phone Pro",
    tagline: "Pro power in a sleek size.",
    description:
      "Pro performance with a refined build and a camera system tuned for clarity.",
    price: 99999,
    visual: "phone-pro",
    swatches: ["#8aa0ff", "#10151c", "#e8edf8"],
    image:
      "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='280' height='360' viewBox='0 0 280 360'><defs><linearGradient id='g3' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='%23e4ebff'/><stop offset='1' stop-color='%238aa0ff'/></linearGradient><linearGradient id='g4' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='%23313c5e'/><stop offset='1' stop-color='%23141b2b'/></linearGradient></defs><rect x='30' y='14' width='180' height='330' rx='34' fill='url(%23g3)'/><rect x='70' y='28' width='180' height='330' rx='34' fill='url(%23g4)' opacity='0.78'/><circle cx='78' cy='62' r='18' fill='%23111721'/><circle cx='120' cy='62' r='18' fill='%23111721'/><circle cx='100' cy='100' r='18' fill='%23111721'/></svg>",
  },
  {
    id: "orbit-plus",
    category: "Orbit Phone",
    name: "Orbit Phone Plus",
    tagline: "Big screen. Big value.",
    description:
      "A generous display, rich color, and a battery that keeps you moving.",
    price: 89999,
    visual: "phone-plus",
    swatches: ["#73d98b", "#10151c", "#e9f7ee"],
    image:
      "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='280' height='360' viewBox='0 0 280 360'><defs><linearGradient id='g5' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='%23e8ffe9'/><stop offset='1' stop-color='%2373d98b'/></linearGradient><linearGradient id='g6' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='%23304a3b'/><stop offset='1' stop-color='%23131d18'/></linearGradient></defs><rect x='30' y='12' width='180' height='334' rx='34' fill='url(%23g5)'/><rect x='70' y='26' width='180' height='334' rx='34' fill='url(%23g6)' opacity='0.8'/><circle cx='78' cy='62' r='17' fill='%23111721'/><circle cx='118' cy='62' r='17' fill='%23111721'/><circle cx='98' cy='98' r='17' fill='%23111721'/></svg>",
  },
  {
    id: "orbit-air",
    category: "Orbit Phone",
    name: "Orbit Phone Air",
    tagline: "Lightweight. Pure Orbit.",
    description:
      "Ultra-light design with a vibrant display and smart AI features.",
    price: 69999,
    visual: "phone-air",
    swatches: ["#f2c05d", "#10151c", "#fff0cf"],
    image:
      "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='280' height='360' viewBox='0 0 280 360'><defs><linearGradient id='g7' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='%23fff0cf'/><stop offset='1' stop-color='%23f2c05d'/></linearGradient><linearGradient id='g8' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='%234c3e22'/><stop offset='1' stop-color='%231a140b'/></linearGradient></defs><rect x='30' y='14' width='180' height='330' rx='34' fill='url(%23g7)'/><rect x='70' y='28' width='180' height='330' rx='34' fill='url(%23g8)' opacity='0.78'/><circle cx='82' cy='64' r='18' fill='%23111721'/><circle cx='118' cy='64' r='18' fill='%23111721'/></svg>",
  },
];

const clients = new Set();

const broadcastProducts = () => {
  const payload = `event: products\ndata: ${JSON.stringify({ products })}\n\n`;
  for (const res of clients) {
    res.write(payload);
  }
};

const serveFile = (res, filePath, contentType) => {
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404);
      res.end("Not found");
      return;
    }
    res.writeHead(200, { "Content-Type": contentType });
    res.end(data);
  });
};

const server = http.createServer((req, res) => {
  if (req.url === "/") {
    return serveFile(res, path.join(__dirname, "index.html"), "text/html");
  }

  if (req.url === "/styles.css") {
    return serveFile(res, path.join(__dirname, "styles.css"), "text/css");
  }

  if (req.url === "/script.js") {
    return serveFile(res, path.join(__dirname, "script.js"), "text/javascript");
  }

  if (req.url === "/api/products") {
    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end(JSON.stringify({ products }));
  }

  if (req.url === "/events") {
    res.writeHead(200, {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    });
    res.write(`event: products\ndata: ${JSON.stringify({ products })}\n\n`);
    clients.add(res);
    req.on("close", () => clients.delete(res));
    return;
  }

  res.writeHead(404);
  res.end("Not found");
});

// Demo: simulate reactive updates every 25 seconds
setInterval(() => {
  products = products.map((product) => ({
    ...product,
    price:
      product.price +
      (Math.random() > 0.5 ? 1000 : -1000),
  }));
  broadcastProducts();
}, 25000);

server.listen(PORT, () => {
  console.log(`Orbit Store running on http://localhost:${PORT}`);
});
