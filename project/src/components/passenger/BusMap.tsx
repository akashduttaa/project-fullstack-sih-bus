import React, { useEffect, useState, useCallback } from 'react';
import { ArrowLeft, MapPin, Users, Clock, RefreshCw } from 'lucide-react';
import { useSocket } from '../../contexts/SocketContext';
import LoadingSpinner from '../common/LoadingSpinner';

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

interface BusMapProps {
  route: Route;
  onBack: () => void;
}

const BusMap: React.FC<BusMapProps> = ({ route, onBack }) => {
  const [busLocations, setBusLocations] = useState<Map<string, any>>(new Map());
  const [loading, setLoading] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());
  const { joinJourney, leaveJourney, onLocationUpdate } = useSocket();

  const updateBusLocation = useCallback((data: any) => {
    setBusLocations(prev => {
      const newMap = new Map(prev);
      newMap.set(data.journeyId, {
        ...data,
        timestamp: new Date(data.timestamp)
      });
      return newMap;
    });
    setLastUpdate(new Date());
  }, []);

  useEffect(() => {
    // Join all active journey rooms for this route
    route.buses.forEach(bus => {
      if (bus.is_active && bus.journey_id) {
        joinJourney(bus.journey_id);
      }
    });

    // Set up location update listener
    onLocationUpdate(updateBusLocation);

    // Initialize with current locations
    route.buses.forEach(bus => {
      if (bus.is_active && bus.current_location && bus.journey_id) {
        setBusLocations(prev => {
          const newMap = new Map(prev);
          newMap.set(bus.journey_id!, {
            journeyId: bus.journey_id,
            location: bus.current_location,
            passengerCount: bus.passenger_count,
            timestamp: new Date()
          });
          return newMap;
        });
      }
    });

    return () => {
      // Leave all journey rooms
      route.buses.forEach(bus => {
        if (bus.is_active && bus.journey_id) {
          leaveJourney(bus.journey_id);
        }
      });
    };
  }, [route, joinJourney, leaveJourney, onLocationUpdate, updateBusLocation]);

  const refresh = () => {
    setLoading(true);
    setTimeout(() => setLoading(false), 1000);
  };

  const activeBuses = route.buses.filter(bus => bus.is_active);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={onBack}
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
            <span>Back to Routes</span>
          </button>
          
          <button
            onClick={refresh}
            disabled={loading}
            className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>

        <h1 className="text-2xl font-bold text-gray-900 mb-2">{route.route_name}</h1>
        <div className="flex items-center space-x-4 text-gray-600">
          <div className="flex items-center space-x-1">
            <MapPin className="h-4 w-4" />
            <span className="text-sm">{route.start_location} → {route.end_location}</span>
          </div>
          <div className="flex items-center space-x-1">
            <Clock className="h-4 w-4" />
            <span className="text-sm">{route.estimated_duration} min</span>
          </div>
        </div>
      </div>

      {/* Map Placeholder */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="h-96 bg-gradient-to-br from-green-100 to-blue-100 flex items-center justify-center relative">
          {/* Simulated Map Background */}
          <div className="absolute inset-0 opacity-20">
            <div className="grid grid-cols-8 grid-rows-6 h-full w-full">
              {Array.from({ length: 48 }).map((_, i) => (
                <div
                  key={i}
                  className={`border border-gray-300 ${
                    Math.random() > 0.7 ? 'bg-green-200' : ''
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Map Content */}
          <div className="relative z-10 text-center">
            <div className="mb-4">
              <MapPin className="h-16 w-16 text-green-600 mx-auto" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Live Bus Tracking</h3>
            <p className="text-gray-600 mb-4">
              Google Maps integration will display real-time bus locations
            </p>
            
            {/* Simulated Bus Markers */}
            {activeBuses.map((bus, index) => {
              const location = busLocations.get(bus.journey_id || '');
              return (
                <div
                  key={bus.bus_id}
                  className="absolute bg-green-600 text-white px-3 py-1 rounded-full text-sm font-medium shadow-lg"
                  style={{
                    left: `${20 + index * 25}%`,
                    top: `${30 + index * 15}%`
                  }}
                >
                  {bus.bus_number}
                  {location && (
                    <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 w-2 h-2 bg-green-600 rotate-45"></div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bus Status Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        {activeBuses.length === 0 ? (
          <div className="col-span-2 text-center py-12 bg-white rounded-lg shadow-md">
            <MapPin className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Active Buses</h3>
            <p className="text-gray-600">No buses are currently running on this route.</p>
          </div>
        ) : (
          activeBuses.map((bus) => {
            const location = busLocations.get(bus.journey_id || '');
            return (
              <div key={bus.bus_id} className="bg-white rounded-lg shadow-md p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-gray-900">{bus.bus_number}</h3>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    location ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'
                  }`}>
                    {location ? 'Live' : 'Offline'}
                  </span>
                </div>

                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-gray-600">Driver</p>
                    <p className="font-medium text-gray-900">{bus.driver_name}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">Capacity</p>
                      <div className="flex items-center space-x-2">
                        <Users className="h-4 w-4 text-gray-500" />
                        <span className="font-medium text-gray-900">
                          {location?.passengerCount || bus.passenger_count || 0}/{bus.capacity}
                        </span>
                      </div>
                    </div>

                    <div>
                      <p className="text-sm text-gray-600">Last Update</p>
                      <p className="text-sm text-gray-900">
                        {location ? 
                          location.timestamp.toLocaleTimeString() : 
                          'No updates'
                        }
                      </p>
                    </div>
                  </div>

                  {location && (
                    <div className="pt-3 border-t">
                      <p className="text-sm text-gray-600 mb-1">Current Location</p>
                      <p className="text-sm font-mono text-gray-700">
                        {location.location.lat.toFixed(6)}, {location.location.lng.toFixed(6)}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Last Update Info */}
      <div className="text-center text-sm text-gray-500">
        Last updated: {lastUpdate.toLocaleTimeString()}
      </div>
    </div>
  );
};

export default BusMap;