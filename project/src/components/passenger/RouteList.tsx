import React, { useState, useEffect } from 'react';
import { MapPin, Clock, IndianRupee, Users, Bus as BusIcon } from 'lucide-react';
import axios from 'axios';
import LoadingSpinner from '../common/LoadingSpinner';
import AdModal from './AdModal';
import PremiumModal from './PremiumModal';
import { useAuth } from '../../contexts/AuthContext';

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

interface RouteListProps {
  onRouteSelect: (route: Route) => void;
}

const RouteList: React.FC<RouteListProps> = ({ onRouteSelect }) => {
  const [routes, setRoutes] = useState<Route[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdModal, setShowAdModal] = useState(false);
  const [showPremiumModal, setShowPremiumModal] = useState(false);
  const [selectedRoute, setSelectedRoute] = useState<Route | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    loadRoutes();
  }, []);

  const loadRoutes = async () => {
    try {
      const response = await axios.get('/api/routes');
      setRoutes(response.data);
    } catch (error) {
      console.error('Error loading routes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRouteClick = (route: Route) => {
    setSelectedRoute(route);
    
    // Check if user is premium
    if (user?.isPremium && new Date() < new Date(user.premiumExpiresAt || '')) {
      onRouteSelect(route);
    } else {
      setShowAdModal(true);
    }
  };

  const handleAdComplete = () => {
    setShowAdModal(false);
    if (selectedRoute) {
      onRouteSelect(selectedRoute);
    }
  };

  const handlePremiumSuccess = () => {
    setShowPremiumModal(false);
    // Refresh user data or update context
    window.location.reload();
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">Available Routes</h2>
          {!user?.isPremium && (
            <button
              onClick={() => setShowPremiumModal(true)}
              className="px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors text-sm"
            >
              Go Premium
            </button>
          )}
        </div>

        {routes.length === 0 ? (
          <div className="text-center py-12">
            <BusIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Routes Available</h3>
            <p className="text-gray-600">Check back later for available bus routes.</p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {routes.map((route) => (
              <div
                key={route.id}
                onClick={() => handleRouteClick(route)}
                className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow cursor-pointer border border-gray-200 overflow-hidden"
              >
                {/* Route Header */}
                <div className="p-4 bg-gradient-to-r from-green-500 to-blue-500 text-white">
                  <h3 className="font-bold text-lg mb-1">{route.route_name}</h3>
                  <div className="flex items-center space-x-2 text-green-100">
                    <MapPin className="h-4 w-4" />
                    <span className="text-sm">
                      {route.start_location} → {route.end_location}
                    </span>
                  </div>
                </div>

                {/* Route Info */}
                <div className="p-4">
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="flex items-center space-x-2 text-gray-600">
                      <Clock className="h-4 w-4" />
                      <span className="text-sm">{route.estimated_duration} min</span>
                    </div>
                    <div className="flex items-center space-x-2 text-gray-600">
                      <IndianRupee className="h-4 w-4" />
                      <span className="text-sm">₹{route.fare}</span>
                    </div>
                  </div>

                  {/* Active Buses */}
                  <div className="space-y-2">
                    <h4 className="font-medium text-gray-900 text-sm">Active Buses:</h4>
                    {route.buses.filter(bus => bus.is_active).length === 0 ? (
                      <p className="text-gray-500 text-sm">No active buses</p>
                    ) : (
                      <div className="space-y-2">
                        {route.buses.filter(bus => bus.is_active).map((bus) => (
                          <div
                            key={bus.bus_id}
                            className="flex items-center justify-between bg-gray-50 rounded p-2"
                          >
                            <div>
                              <p className="font-medium text-sm text-gray-900">
                                {bus.bus_number}
                              </p>
                              <p className="text-xs text-gray-600">{bus.driver_name}</p>
                            </div>
                            {bus.passenger_count !== undefined && (
                              <div className="flex items-center space-x-1 text-gray-600">
                                <Users className="h-3 w-3" />
                                <span className="text-xs">
                                  {bus.passenger_count}/{bus.capacity}
                                </span>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Track Button */}
                <div className="px-4 pb-4">
                  <button className="w-full bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded-lg font-medium transition-colors">
                    Track Buses
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <AdModal
        isOpen={showAdModal}
        onClose={() => setShowAdModal(false)}
        onAdComplete={handleAdComplete}
        onUpgradeToPremium={() => {
          setShowAdModal(false);
          setShowPremiumModal(true);
        }}
      />

      <PremiumModal
        isOpen={showPremiumModal}
        onClose={() => setShowPremiumModal(false)}
        onSuccess={handlePremiumSuccess}
      />
    </>
  );
};

export default RouteList;