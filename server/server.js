require('dotenv').config();

const express = require('express');
const cors = require('cors');
const productsRoutes = require('./routes/products.routes');
const cartRoutes = require('./routes/cart.routes');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const app = express();
const PORT = Number(process.env.PORT) || 5000;

const allowedOrigins = (
  process.env.CLIENT_ORIGIN || 'http://localhost:5173,http://127.0.0.1:5173'
)
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow same-origin / curl / Postman requests with no Origin header
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`CORS policy blocked origin: ${origin}`));
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  })
);

app.use(express.json());

// Request logger for easy debugging during development
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`${req.method} ${req.originalUrl} -> ${res.statusCode} (${duration}ms)`);
  });
  next();
});

// Health check & API overview
app.get('/', (req, res) => {
  res.json({
    service: 'Shopping Cart Express API',
    status: 'ok',
    dataSource: process.env.DUMMYJSON_API_URL || 'https://dummyjson.com',
    endpoints: {
      products: [
        'GET /products',
        'GET /products/search?q=phone',
        'GET /products/:id',
      ],
      cart: [
        'POST /cart',
        'GET /cart',
        'PUT /cart/:id',
        'DELETE /cart/:id',
        'DELETE /cart/',
        'GET /cart/summary',
      ],
    },
  });
});

// Mount API routes
app.use('/products', productsRoutes);
app.use('/cart', cartRoutes);

// Fallback & error handlers
app.use(notFoundHandler);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Express server running at http://localhost:${PORT}`);
  console.log(`Product source: ${process.env.DUMMYJSON_API_URL || 'https://dummyjson.com'}/products`);
});
