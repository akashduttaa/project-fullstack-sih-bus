const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { createServer } = require('http');
const { Server } = require('socket.io');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const journeyRoutes = require('./routes/journeys');
const routeRoutes = require('./routes/routes');
const adRoutes = require('./routes/ads');
const subscriptionRoutes = require('./routes/subscriptions');
const rewardRoutes = require('./routes/rewards');

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.NODE_ENV === 'production' 
      ? "https://your-domain.com" 
      : "http://localhost:5173",
    methods: ["GET", "POST"]
  }
});

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? "https://your-domain.com" 
    : "http://localhost:5173",
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});
app.use(limiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/journeys', journeyRoutes);
app.use('/api/routes', routeRoutes);
app.use('/api/ads', adRoutes);
app.use('/api/subscriptions', subscriptionRoutes);
app.use('/api/rewards', rewardRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    error: 'Something went wrong!',
    ...(process.env.NODE_ENV !== 'production' && { stack: err.stack })
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Socket.IO for real-time updates
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // Join journey room for real-time location updates
  socket.on('join-journey', (journeyId) => {
    socket.join(`journey-${journeyId}`);
    console.log(`User ${socket.id} joined journey ${journeyId}`);
  });

  // Leave journey room
  socket.on('leave-journey', (journeyId) => {
    socket.leave(`journey-${journeyId}`);
    console.log(`User ${socket.id} left journey ${journeyId}`);
  });

  // Handle location updates from drivers
  socket.on('location-update', (data) => {
    const { journeyId, location, passengerCount } = data;
    // Broadcast to all passengers tracking this journey
    socket.to(`journey-${journeyId}`).emit('location-updated', {
      journeyId,
      location,
      passengerCount,
      timestamp: new Date().toISOString()
    });
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 3001;

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});

module.exports = app;