const express = require('express');
const session = require('express-session');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3001; // Changed to 3001

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));
app.use(session({
  secret: 'your-secret-key-change-in-production',
  resave: false,
  saveUninitialized: true,
  cookie: { secure: false }
}));

// Mock database (in real app, use MongoDB or PostgreSQL)
let products = [
  { 
    id: 1, 
    name: 'MacBook Pro 16"', 
    price: 2499, 
    description: 'M3 Max chip, 36GB RAM, 1TB SSD. Perfect for developers and creators', 
    image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&auto=format&fit=crop&q=80', 
    stock: 10 
  },
  { 
    id: 2, 
    name: 'iPhone 15 Pro', 
    price: 1199, 
    description: 'Titanium design, A17 Pro chip, Pro camera system', 
    image: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=800&auto=format&fit=crop&q=80', 
    stock: 15 
  },
  { 
    id: 3, 
    name: 'Sony WH-1000XM5', 
    price: 399, 
    description: 'Industry-leading noise cancellation, 30-hour battery life', 
    image: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=800&auto=format&fit=crop&q=80', 
    stock: 20 
  },
  { 
    id: 4, 
    name: 'Apple Watch Ultra 2', 
    price: 799, 
    description: 'Rugged titanium case, precision GPS, dive computer', 
    image: 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=800&auto=format&fit=crop&q=80', 
    stock: 12 
  },
  { 
    id: 5, 
    name: 'iPad Pro 12.9"', 
    price: 1099, 
    description: 'M2 chip, Liquid Retina XDR display, Apple Pencil support', 
    image: 'https://images.unsplash.com/photo-1561154464-82e9adf32764?w=800&auto=format&fit=crop&q=80', 
    stock: 8 
  },
  { 
    id: 6, 
    name: 'AirPods Pro', 
    price: 249, 
    description: 'Active noise cancellation, spatial audio, USB-C charging', 
    image: 'https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?w=800&auto=format&fit=crop&q=80', 
    stock: 25 
  }
];

let orders = [];
let nextProductId = 7;
let nextOrderId = 1;

// Routes
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});


// API Endpoints
app.get('/api/products', (req, res) => {
  res.json(products);
});

app.get('/api/products/:id', (req, res) => {
  const product = products.find(p => p.id === parseInt(req.params.id));
  if (product) {
    res.json(product);
  } else {
    res.status(404).json({ error: 'Product not found' });
  }
});


app.post('/api/orders', (req, res) => {
  const { items, customerName, email, address } = req.body;
  
  // Check stock availability
  for (let item of items) {
    const product = products.find(p => p.id === item.id);
    if (!product || product.stock < item.quantity) {
      return res.status(400).json({ error: `Insufficient stock for ${item.name}` });
    }
  }
  
  // Update stock
  items.forEach(item => {
    const product = products.find(p => p.id === item.id);
    product.stock -= item.quantity;
  });
  
  const order = {
    id: nextOrderId++,
    items,
    customerName,
    email,
    address,
    total: items.reduce((sum, item) => sum + (item.price * item.quantity), 0),
    date: new Date().toISOString(),
    status: 'pending'
  };
  
  orders.push(order);
  res.status(201).json(order);
});



app.listen(PORT, () => {
  console.log(`\n✅ Server running successfully!`);
  console.log(`🛒 Shop: http://localhost:${PORT}`);
  console.log(`⚙️  Admin: http://localhost:${PORT}/admin\n`);
});