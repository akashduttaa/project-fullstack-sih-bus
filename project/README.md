# Smart India Hackathon - Real-Time Bus Tracking System

A comprehensive web application for real-time public transport tracking designed for small cities and tier-2 towns, built for Smart India Hackathon 2024.

## 🚀 Features

### For Passengers
- **Real-time Bus Tracking**: View live bus locations on routes
- **Route Information**: Complete details about bus routes, timing, and fares  
- **Ad-supported Model**: 30-second advertisements before tracking
- **Premium Subscription**: Skip ads with ₹50/month premium plan
- **Responsive Design**: Works on all devices

### For Bus Drivers  
- **GPS-enabled Journey Tracking**: Easy start/stop journey management
- **Automatic Rewards**: ₹100 reward per completed journey
- **Real-time Location Sharing**: GPS tracking throughout the journey
- **Passenger Count Updates**: Track and update passenger numbers
- **Journey History**: View all past journeys and earnings
- **24-hour Session**: Stay logged in for convenience

### For System
- **Real-time Updates**: WebSocket-powered live location updates
- **Secure Authentication**: JWT-based auth with role-based access
- **PostgreSQL Database**: Robust data storage and management
- **Ad Revenue System**: Built-in advertisement management
- **Payment Integration Ready**: Structure for payment gateway integration

## 🛠️ Technology Stack

### Frontend
- **React 18** with TypeScript
- **Tailwind CSS** for styling
- **Axios** for API communication
- **Socket.IO Client** for real-time updates
- **Lucide React** for icons

### Backend
- **Node.js** with Express
- **PostgreSQL** database
- **Socket.IO** for real-time communication
- **JWT** for authentication
- **bcryptjs** for password hashing
- **Express Validator** for input validation

## 📋 Prerequisites

- Node.js (v18 or higher)
- PostgreSQL (v13 or higher)
- npm or yarn package manager

## 🚀 Quick Start

### 1. Clone and Install

```bash
# Clone the repository
git clone <repository-url>
cd sih-bus-tracking-system

# Install frontend dependencies
npm install

# Install backend dependencies
cd server
npm install
```

### 2. Database Setup

```bash
# Create PostgreSQL database
createdb sih_bus_tracking

# Run the database schema
psql -d sih_bus_tracking -f database/schema.sql
```

### 3. Environment Configuration

Create `.env` file in the server directory:

```env
NODE_ENV=development
PORT=3001

# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=sih_bus_tracking
DB_USER=postgres
DB_PASSWORD=your_password

# JWT Secret
JWT_SECRET=your-super-secret-jwt-key

# Google Maps API Key (for production)
GOOGLE_MAPS_API_KEY=your-google-maps-api-key
```

### 4. Start the Application

```bash
# Start backend server (from server directory)
npm run dev

# Start frontend (from root directory)  
npm run dev
```

The application will be available at:
- Frontend: http://localhost:5173
- Backend API: http://localhost:3001

## 👥 User Accounts

### Sample Driver Account
- Email: `driver1@example.com`
- Password: Create during registration
- Type: Driver

### Sample Passenger Account  
- Email: `passenger1@example.com`
- Password: Create during registration
- Type: Passenger

## 🗺️ API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login

### Journeys (Driver)
- `POST /api/journeys/start` - Start a journey
- `PUT /api/journeys/update-location` - Update bus location
- `PUT /api/journeys/end/:journeyId` - End a journey
- `GET /api/journeys/my-journeys` - Get driver's journeys

### Routes (Public)
- `GET /api/routes` - Get all active routes
- `GET /api/routes/:routeId` - Get specific route details
- `GET /api/journeys/active` - Get all active journeys

### Ads & Subscriptions
- `GET /api/ads/random` - Get random advertisement
- `POST /api/subscriptions/premium` - Subscribe to premium
- `GET /api/rewards/my-rewards` - Get driver rewards

## 🔧 Configuration

### Google Maps Integration
To enable real Google Maps:

1. Get Google Maps API key from Google Cloud Console
2. Add it to your `.env` file
3. Update the map components to use Google Maps SDK

### Payment Gateway Integration
The system is ready for payment integration:

1. Add your payment gateway credentials to `.env`
2. Implement payment processing in the subscription endpoints
3. Update the premium modal with real payment flow

## 📊 Database Schema

The system uses PostgreSQL with the following main tables:
- `users` - User accounts (drivers and passengers)
- `buses` - Bus information  
- `routes` - Route definitions
- `journeys` - Active and completed trips
- `rewards` - Driver reward tracking
- `subscriptions` - Premium subscriptions
- `advertisements` - Ad management

## 🔒 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Rate limiting
- Input validation
- CORS configuration
- Helmet security headers
- Row Level Security (RLS) on database

## 📱 Mobile Responsiveness

The application is fully responsive and works on:
- Desktop computers
- Tablets  
- Mobile phones
- Various screen sizes

## 🚀 Deployment

### Frontend Deployment
The React app can be deployed to:
- Vercel
- Netlify  
- AWS S3 + CloudFront
- Any static hosting service

### Backend Deployment
The Node.js server can be deployed to:
- Railway
- Render
- AWS EC2
- Google Cloud Run
- Any Node.js hosting service

### Database Deployment
PostgreSQL can be hosted on:
- Railway PostgreSQL
- AWS RDS
- Google Cloud SQL
- Supabase

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is developed for Smart India Hackathon 2024.

## 🎯 Smart India Hackathon 2024

**Problem Statement ID**: 25013  
**Problem Statement**: Real-Time Public Transport Tracking for Small Cities  
**Organization**: Government of Punjab  
**Category**: Software  
**Theme**: Transportation & Logistics

This solution addresses the critical need for real-time public transport tracking in small cities and tier-2 towns, helping reduce commuter delays and promoting sustainable transportation.

## 📞 Support

For questions or support regarding this Smart India Hackathon project, please reach out to the development team.

---

Built with ❤️ for Smart India Hackathon 2024