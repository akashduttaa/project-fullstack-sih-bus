import React, { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { SocketProvider } from './contexts/SocketContext';
import LoginForm from './components/auth/LoginForm';
import RegisterForm from './components/auth/RegisterForm';
import Navbar from './components/common/Navbar';
import RouteList from './components/passenger/RouteList';
import BusMap from './components/passenger/BusMap';
import DriverDashboard from './components/driver/DriverDashboard';
import RewardsPage from './components/driver/RewardsPage';
import LoadingSpinner from './components/common/LoadingSpinner';
import axios from 'axios';

// Configure axios base URL
axios.defaults.baseURL = 'http://localhost:3001';

interface Route {
  id: string;
  route_name: string;
  start_location: string;
  end_location: string;
  estimated_duration: number;
  fare: number;
  buses: Array<{
    bus_id: string;
    bus_number: string;
    bus_name: string;
    capacity: number;
    driver_name: string;
    is_active: boolean;
    current_location?: {
      lat: number;
      lng: number;
    };
    passenger_count?: number;
    journey_id?: string;
  }>;
}

const AuthenticatedApp: React.FC = () => {
  const { user } = useAuth();
  const [currentView, setCurrentView] = useState<'routes' | 'map' | 'dashboard' | 'rewards'>('dashboard');
  const [selectedRoute, setSelectedRoute] = useState<Route | null>(null);

  const handleRouteSelect = (route: Route) => {
    setSelectedRoute(route);
    setCurrentView('map');
  };

  const handleBackToRoutes = () => {
    setSelectedRoute(null);
    setCurrentView('routes');
  };

  if (user?.userType === 'driver') {
    return (
      <SocketProvider>
        <div className="min-h-screen bg-gray-50">
          <Navbar />
          
          {/* Driver Navigation */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="mb-6">
              <nav className="flex space-x-4">
                <button
                  onClick={() => setCurrentView('dashboard')}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    currentView === 'dashboard'
                      ? 'bg-green-600 text-white'
                      : 'text-gray-600 hover:text-green-600'
                  }`}
                >
                  Dashboard
                </button>
                <button
                  onClick={() => setCurrentView('rewards')}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    currentView === 'rewards'
                      ? 'bg-green-600 text-white'
                      : 'text-gray-600 hover:text-green-600'
                  }`}
                >
                  My Rewards
                </button>
              </nav>
            </div>

            {currentView === 'dashboard' && <DriverDashboard />}
            {currentView === 'rewards' && <RewardsPage />}
          </div>
        </div>
      </SocketProvider>
    );
  }

  // Passenger Interface
  return (
    <SocketProvider>
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        
        {/* Passenger Navigation */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="mb-6">
            <nav className="flex space-x-4">
              <button
                onClick={() => setCurrentView('routes')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  currentView === 'routes' || currentView === 'map'
                    ? 'bg-green-600 text-white'
                    : 'text-gray-600 hover:text-green-600'
                }`}
              >
                Track Buses
              </button>
            </nav>
          </div>

          {currentView === 'routes' && (
            <RouteList onRouteSelect={handleRouteSelect} />
          )}
          
          {currentView === 'map' && selectedRoute && (
            <BusMap route={selectedRoute} onBack={handleBackToRoutes} />
          )}
        </div>
      </div>
    </SocketProvider>
  );
};

const UnauthenticatedApp: React.FC = () => {
  const [showLogin, setShowLogin] = useState(true);

  return showLogin ? (
    <LoginForm onSwitchToRegister={() => setShowLogin(false)} />
  ) : (
    <RegisterForm onSwitchToLogin={() => setShowLogin(true)} />
  );
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
};

const AppContent: React.FC = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return user ? <AuthenticatedApp /> : <UnauthenticatedApp />;
};

export default App;