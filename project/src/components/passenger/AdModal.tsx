import React, { useState, useEffect } from 'react';
import { X, ExternalLink, Crown } from 'lucide-react';
import axios from 'axios';
import LoadingSpinner from '../common/LoadingSpinner';

interface Ad {
  id: string;
  title: string;
  description: string;
  image_url: string;
  target_url: string;
  duration: number;
}

interface AdModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdComplete: () => void;
  onUpgradeToPremium: () => void;
}

const AdModal: React.FC<AdModalProps> = ({ 
  isOpen, 
  onClose, 
  onAdComplete, 
  onUpgradeToPremium 
}) => {
  const [ad, setAd] = useState<Ad | null>(null);
  const [timeLeft, setTimeLeft] = useState(30);
  const [loading, setLoading] = useState(false);
  const [showSkipOption, setShowSkipOption] = useState(false);

  useEffect(() => {
    if (isOpen) {
      loadAd();
    }
  }, [isOpen]);

  useEffect(() => {
    if (ad && timeLeft > 0) {
      const timer = setTimeout(() => {
        setTimeLeft(timeLeft - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0) {
      onAdComplete();
    }
  }, [timeLeft, ad, onAdComplete]);

  useEffect(() => {
    if (timeLeft <= 25) {
      setShowSkipOption(true);
    }
  }, [timeLeft]);

  const loadAd = async () => {
    setLoading(true);
    try {
      const response = await axios.get('/api/ads/random');
      if (response.data.message) {
        // Premium user or no ads
        onAdComplete();
      } else {
        setAd(response.data);
        setTimeLeft(response.data.duration || 30);
      }
    } catch (error) {
      console.error('Error loading ad:', error);
      onAdComplete();
    } finally {
      setLoading(false);
    }
  };

  const handleAdClick = async () => {
    if (ad) {
      try {
        await axios.post(`/api/ads/click/${ad.id}`);
        window.open(ad.target_url, '_blank');
      } catch (error) {
        console.error('Error recording ad click:', error);
      }
    }
  };

  const handleSkip = () => {
    onAdComplete();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full max-h-[90vh] overflow-auto">
        {loading ? (
          <div className="p-8 text-center">
            <LoadingSpinner size="lg" />
            <p className="mt-4 text-gray-600">Loading advertisement...</p>
          </div>
        ) : ad ? (
          <>
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b">
              <h3 className="text-lg font-semibold text-gray-900">Advertisement</h3>
              <div className="flex items-center space-x-2">
                <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                  {timeLeft}s
                </span>
                <button
                  onClick={onClose}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Ad Content */}
            <div className="p-6">
              {ad.image_url && (
                <div className="mb-4 rounded-lg overflow-hidden">
                  <img
                    src={ad.image_url}
                    alt={ad.title}
                    className="w-full h-48 object-cover cursor-pointer hover:opacity-90 transition-opacity"
                    onClick={handleAdClick}
                  />
                </div>
              )}
              
              <h4 className="text-xl font-bold text-gray-900 mb-2">{ad.title}</h4>
              {ad.description && (
                <p className="text-gray-600 mb-4">{ad.description}</p>
              )}
              
              <button
                onClick={handleAdClick}
                className="w-full flex items-center justify-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
              >
                <ExternalLink className="h-4 w-4" />
                <span>Learn More</span>
              </button>
            </div>

            {/* Footer */}
            <div className="px-6 pb-6">
              {showSkipOption && (
                <div className="space-y-3">
                  <button
                    onClick={handleSkip}
                    className="w-full text-center text-gray-500 hover:text-gray-700 text-sm transition-colors"
                  >
                    Skip Ad ({timeLeft}s)
                  </button>
                  
                  <div className="border-t pt-3">
                    <button
                      onClick={onUpgradeToPremium}
                      className="w-full flex items-center justify-center space-x-2 bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                    >
                      <Crown className="h-4 w-4" />
                      <span>Upgrade to Premium - No Ads!</span>
                    </button>
                    <p className="text-center text-xs text-gray-500 mt-1">
                      Just ₹50/month
                    </p>
                  </div>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="p-8 text-center">
            <p className="text-gray-600">No advertisements available</p>
            <button
              onClick={onAdComplete}
              className="mt-4 px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              Continue
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdModal;