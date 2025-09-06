import React, { useState } from 'react';
import { X, Crown, Check, CreditCard } from 'lucide-react';
import axios from 'axios';
import LoadingSpinner from '../common/LoadingSpinner';

interface PremiumModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const PremiumModal: React.FC<PremiumModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubscribe = async () => {
    setLoading(true);
    setError('');

    try {
      // In a real app, this would integrate with a payment gateway
      const paymentReference = `PAY_${Date.now()}_${Math.random().toString(36).substring(7)}`;
      
      const response = await axios.post('/api/subscriptions/premium', {
        planType: 'basic',
        paymentReference
      });

      if (response.data.message) {
        onSuccess();
        onClose();
      }
    } catch (err: any) {
      setError(err.response?.data?.error || 'Payment failed');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center space-x-2">
            <Crown className="h-6 w-6 text-yellow-500" />
            <h3 className="text-xl font-bold text-gray-900">Upgrade to Premium</h3>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Pricing */}
          <div className="text-center mb-6">
            <div className="inline-flex items-baseline space-x-1">
              <span className="text-3xl font-bold text-gray-900">₹50</span>
              <span className="text-gray-500">/month</span>
            </div>
            <p className="text-gray-600 mt-1">No advertisements, ever!</p>
          </div>

          {/* Features */}
          <div className="space-y-3 mb-6">
            <div className="flex items-center space-x-3">
              <Check className="h-5 w-5 text-green-500" />
              <span className="text-gray-700">Ad-free bus tracking</span>
            </div>
            <div className="flex items-center space-x-3">
              <Check className="h-5 w-5 text-green-500" />
              <span className="text-gray-700">Instant access to all routes</span>
            </div>
            <div className="flex items-center space-x-3">
              <Check className="h-5 w-5 text-green-500" />
              <span className="text-gray-700">Priority customer support</span>
            </div>
            <div className="flex items-center space-x-3">
              <Check className="h-5 w-5 text-green-500" />
              <span className="text-gray-700">Early access to new features</span>
            </div>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          )}

          {/* Subscribe Button */}
          <button
            onClick={handleSubscribe}
            disabled={loading}
            className="w-full flex items-center justify-center space-x-2 bg-yellow-500 hover:bg-yellow-600 text-white px-6 py-3 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <LoadingSpinner size="sm" color="white" />
            ) : (
              <>
                <CreditCard className="h-4 w-4" />
                <span>Subscribe Now</span>
              </>
            )}
          </button>

          {/* Note */}
          <p className="text-xs text-gray-500 text-center mt-4">
            * This is a demo. In production, this would integrate with a real payment gateway.
          </p>
        </div>
      </div>
    </div>
  );
};

export default PremiumModal;