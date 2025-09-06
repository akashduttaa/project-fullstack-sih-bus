import React from 'react';
import { LogOut, User, Bus, MapPin, Award } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

const Navbar: React.FC = () => {
  const { user, logout } = useAuth();

  return (
    <nav className="bg-white shadow-lg border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center space-x-2">
            <Bus className="h-8 w-8 text-green-600" />
            <span className="text-xl font-bold text-gray-900">BusTracker</span>
          </div>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center space-x-6">
            <a href="#" className="flex items-center space-x-1 text-gray-700 hover:text-green-600 transition-colors">
              <MapPin className="h-4 w-4" />
              <span>Track Buses</span>
            </a>
            
            {user?.userType === 'driver' && (
              <a href="#" className="flex items-center space-x-1 text-gray-700 hover:text-green-600 transition-colors">
                <Award className="h-4 w-4" />
                <span>My Rewards</span>
              </a>
            )}
          </div>

          {/* User Menu */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <User className="h-5 w-5 text-gray-600" />
              <span className="text-sm text-gray-700">{user?.name}</span>
              {user?.isPremium && (
                <span className="px-2 py-1 text-xs bg-yellow-100 text-yellow-800 rounded-full">
                  Premium
                </span>
              )}
            </div>
            
            <button
              onClick={logout}
              className="flex items-center space-x-1 text-gray-600 hover:text-red-600 transition-colors"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;