import React, { useState, useEffect } from 'react';
import { Play, Square, MapPin, Award, Clock, Users, Navigation } from 'lucide-react';
import axios from 'axios';
import LoadingSpinner from '../common/LoadingSpinner';
import { useSocket } from '../../contexts/SocketContext';
import { useAuth } from '../../contexts/AuthContext';

interface Journey {
  id: string;
  bus_id: string;
  route_id: string;
  status: 'active' | 'completed' | 'cancelled';
  start_time: string;
  end_time?: string;
  current_location?: {
    lat: number;
    lng: number;
  };
  passenger_count: number;
  reward_amount: number;
  bus_number: string;
  bus_name: string;
  route_name: string;
  start_location: string;
  end_location: string;
  fare: number;
}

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
  }>;
}

const DriverDashboard: React.FC = () => {
  const [activeJourney, setActiveJourney] = useState<Journey | null>(null);
  const [routes, setRoutes] = useState<Route[]>([]);
  const [recentJourneys, setRecentJourneys] = useState<Journey[]>([]);
  const [loading, setLoading] = useState(true);
  const [startingJourney, setStartingJourney] = useState(false);
  const [selectedRoute, setSelectedRoute] = useState<string>('');
  const [selectedBus, setSelectedBus] = useState<string>('');
  const [currentLocation, setCurrentLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [locationWatch, setLocationWatch] = useState<number | null>(null);
  const [passengerCount, setPassengerCount] = useState(0);

  const { sendLocationUpdate } = useSocket();
  const { user } = useAuth();

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (activeJourney && currentLocation) {
      // Send location update via socket
      sendLocationUpdate({
        journeyId: activeJourney.id,
        location: currentLocation,
        passengerCount,
        timestamp: new Date().toISOString()
      });

      // Also update via API
      updateJourneyLocation();
    }
  }, [currentLocation, passengerCount]);

  const loadData = async () => {
    try {
      const [routesRes, journeysRes] = await Promise.all([
        axios.get('/api/routes'),
        axios.get('/api/journeys/my-journeys')
      ]);

      setRoutes(routesRes.data);
      
      const journeys = journeysRes.data;
      const active = journeys.find((j: Journey) => j.status === 'active');
      setActiveJourney(active || null);
      setRecentJourneys(journeys.slice(0, 5));

      if (active) {
        setPassengerCount(active.passenger_count);
        if (active.current_location) {
          setCurrentLocation(active.current_location);
        }
        startLocationTracking();
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const startLocationTracking = () => {
    if (navigator.geolocation) {
      const watchId = navigator.geolocation.watchPosition(
        (position) => {
          setCurrentLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        (error) => {
          console.error('Error getting location:', error);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 60000
        }
      );
      setLocationWatch(watchId);
    }
  };

  const stopLocationTracking = () => {
    if (locationWatch) {
      navigator.geolocation.clearWatch(locationWatch);
      setLocationWatch(null);
    }
  };

  const updateJourneyLocation = async () => {
    if (!activeJourney || !currentLocation) return;

    try {
      await axios.put('/api/journeys/update-location', {
        journeyId: activeJourney.id,
        location: currentLocation,
        passengerCount
      });
    } catch (error) {
      console.error('Error updating location:', error);
    }
  };

  const startJourney = async () => {
    if (!selectedRoute || !selectedBus || !currentLocation) return;

    setStartingJourney(true);
    try {
      const response = await axios.post('/api/journeys/start', {
        busId: selectedBus,
        routeId: selectedRoute,
        location: currentLocation
      });

      setActiveJourney(response.data.journey);
      setSelectedRoute('');
      setSelectedBus('');
      setPassengerCount(0);
      startLocationTracking();
      
      await loadData();
    } catch (error: any) {
      console.error('Error starting journey:', error);
      alert(error.response?.data?.error || 'Failed to start journey');
    } finally {
      setStartingJourney(false);
    }
  };

  const endJourney = async () => {
    if (!activeJourney) return;

    try {
      const response = await axios.put(`/api/journeys/end/${activeJourney.id}`);
      
      setActiveJourney(null);
      setCurrentLocation(null);
      setPassengerCount(0);
      stopLocationTracking();
      
      alert(response.data.message);
      await loadData();
    } catch (error: any) {
      console.error('Error ending journey:', error);
      alert(error.response?.data?.error || 'Failed to end journey');
    }
  };

  const getCurrentLocationForStart = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setCurrentLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        (error) => {
          console.error('Error getting location:', error);
          alert('Please enable location services to start a journey');
        }
      );
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const selectedRouteData = routes.find(r => r.id === selectedRoute);

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="bg-gradient-to-r from-green-500 to-blue-500 text-white rounded-lg p-6">
        <h1 className="text-2xl font-bold mb-2">Welcome back, {user?.name}!</h1>
        <p className="text-green-100">
          {activeJourney ? 'You have an active journey running' : 'Ready to start your next journey?'}
        </p>
      </div>

      {/* Active Journey */}
      {activeJourney ? (
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900">Active Journey</h2>
            <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
              Live
            </span>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold text-gray-900">{activeJourney.route_name}</h3>
                <p className="text-gray-600 flex items-center space-x-1">
                  <MapPin className="h-4 w-4" />
                  <span>{activeJourney.start_location} → {activeJourney.end_location}</span>
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-600">Bus</p>
                <p className="font-medium text-gray-900">{activeJourney.bus_number}</p>
              </div>

              <div>
                <p className="text-sm text-gray-600">Started</p>
                <p className="font-medium text-gray-900 flex items-center space-x-1">
                  <Clock className="h-4 w-4" />
                  <span>{new Date(activeJourney.start_time).toLocaleTimeString()}</span>
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label htmlFor="passengerCount" className="block text-sm font-medium text-gray-700 mb-2">
                  Passenger Count
                </label>
                <div className="flex items-center space-x-2">
                  <Users className="h-5 w-5 text-gray-400" />
                  <input
                    type="number"
                    id="passengerCount"
                    min="0"
                    max="100"
                    value={passengerCount}
                    onChange={(e) => setPassengerCount(parseInt(e.target.value) || 0)}
                    className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>
              </div>

              {currentLocation && (
                <div>
                  <p className="text-sm text-gray-600">Current Location</p>
                  <p className="text-sm font-mono text-gray-700 flex items-center space-x-1">
                    <Navigation className="h-4 w-4" />
                    <span>{currentLocation.lat.toFixed(6)}, {currentLocation.lng.toFixed(6)}</span>
                  </p>
                </div>
              )}

              <div>
                <p className="text-sm text-gray-600">Expected Reward</p>
                <p className="font-bold text-green-600 flex items-center space-x-1">
                  <Award className="h-4 w-4" />
                  <span>₹{activeJourney.reward_amount}</span>
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6">
            <button
              onClick={endJourney}
              className="w-full flex items-center justify-center space-x-2 bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
            >
              <Square className="h-4 w-4" />
              <span>End Journey</span>
            </button>
          </div>
        </div>
      ) : (
        /* Start New Journey */
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Start New Journey</h2>

          <div className="space-y-4">
            {/* Route Selection */}
            <div>
              <label htmlFor="route" className="block text-sm font-medium text-gray-700 mb-2">
                Select Route
              </label>
              <select
                id="route"
                value={selectedRoute}
                onChange={(e) => setSelectedRoute(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500 focus:border-transparent"
              >
                <option value="">Choose a route</option>
                {routes.map((route) => (
                  <option key={route.id} value={route.id}>
                    {route.route_name}
                  </option>
                ))}
              </select>
            </div>

            {/* Bus Selection */}
            {selectedRouteData && (
              <div>
                <label htmlFor="bus" className="block text-sm font-medium text-gray-700 mb-2">
                  Select Bus
                </label>
                <select
                  id="bus"
                  value={selectedBus}
                  onChange={(e) => setSelectedBus(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500 focus:border-transparent"
                >
                  <option value="">Choose a bus</option>
                  {selectedRouteData.buses.map((bus) => (
                    <option key={bus.bus_id} value={bus.bus_id}>
                      {bus.bus_number} - {bus.bus_name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Location Status */}
            <div>
              <p className="text-sm font-medium text-gray-700 mb-2">GPS Location</p>
              {currentLocation ? (
                <div className="flex items-center space-x-2 text-green-600">
                  <Navigation className="h-4 w-4" />
                  <span className="text-sm">Location enabled</span>
                </div>
              ) : (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500">Location required</span>
                  <button
                    onClick={getCurrentLocationForStart}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                  >
                    Enable GPS
                  </button>
                </div>
              )}
            </div>

            {/* Start Button */}
            <button
              onClick={startJourney}
              disabled={!selectedRoute || !selectedBus || !currentLocation || startingJourney}
              className="w-full flex items-center justify-center space-x-2 bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {startingJourney ? (
                <LoadingSpinner size="sm" color="white" />
              ) : (
                <>
                  <Play className="h-4 w-4" />
                  <span>Start Journey</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Recent Journeys */}
      {recentJourneys.length > 0 && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Recent Journeys</h2>
          <div className="space-y-4">
            {recentJourneys.map((journey) => (
              <div key={journey.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex-1">
                  <h3 className="font-medium text-gray-900">{journey.route_name}</h3>
                  <p className="text-sm text-gray-600">
                    {new Date(journey.start_time).toLocaleDateString()} - {journey.bus_number}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-green-600">₹{journey.reward_amount}</p>
                  <p className={`text-sm ${
                    journey.status === 'completed' ? 'text-green-600' : 
                    journey.status === 'active' ? 'text-blue-600' : 'text-gray-600'
                  }`}>
                    {journey.status.charAt(0).toUpperCase() + journey.status.slice(1)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default DriverDashboard;