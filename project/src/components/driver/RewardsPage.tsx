import React, { useState, useEffect } from 'react';
import { Award, TrendingUp, Calendar, IndianRupee, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import axios from 'axios';
import LoadingSpinner from '../common/LoadingSpinner';

interface Reward {
  id: string;
  amount: number;
  status: 'pending' | 'paid' | 'failed';
  created_at: string;
  paid_at?: string;
  start_time: string;
  end_time?: string;
  route_name: string;
  bus_number: string;
}

interface RewardSummary {
  total_earned: number;
  total_paid: number;
  total_pending: number;
}

const RewardsPage: React.FC = () => {
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [summary, setSummary] = useState<RewardSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRewards();
  }, []);

  const loadRewards = async () => {
    try {
      const response = await axios.get('/api/rewards/my-rewards');
      setRewards(response.data.rewards);
      setSummary(response.data.summary);
    } catch (error) {
      console.error('Error loading rewards:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'paid':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'pending':
        return <Clock className="h-4 w-4 text-yellow-500" />;
      case 'failed':
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      default:
        return null;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'failed':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-yellow-500 to-orange-500 text-white rounded-lg p-6">
        <div className="flex items-center space-x-3">
          <Award className="h-8 w-8" />
          <div>
            <h1 className="text-2xl font-bold">My Rewards</h1>
            <p className="text-yellow-100">Track your earnings and payment history</p>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      {summary && (
        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-green-100 rounded-full">
                <TrendingUp className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Earned</p>
                <p className="text-2xl font-bold text-gray-900">₹{summary.total_earned}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-blue-100 rounded-full">
                <CheckCircle className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Paid</p>
                <p className="text-2xl font-bold text-gray-900">₹{summary.total_paid}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-yellow-100 rounded-full">
                <Clock className="h-6 w-6 text-yellow-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Pending</p>
                <p className="text-2xl font-bold text-gray-900">₹{summary.total_pending}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Rewards List */}
      <div className="bg-white rounded-lg shadow-md">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-900">Reward History</h2>
        </div>

        {rewards.length === 0 ? (
          <div className="p-8 text-center">
            <Award className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Rewards Yet</h3>
            <p className="text-gray-600">Complete journeys to start earning rewards!</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {rewards.map((reward) => (
              <div key={reward.id} className="p-6 hover:bg-gray-50 transition-colors">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">{reward.route_name}</h3>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium flex items-center space-x-1 ${getStatusColor(reward.status)}`}>
                        {getStatusIcon(reward.status)}
                        <span>{reward.status.charAt(0).toUpperCase() + reward.status.slice(1)}</span>
                      </span>
                    </div>
                    
                    <div className="grid md:grid-cols-3 gap-4 text-sm text-gray-600">
                      <div className="flex items-center space-x-2">
                        <Calendar className="h-4 w-4" />
                        <span>{new Date(reward.start_time).toLocaleString()}</span>
                      </div>
                      
                      <div>
                        <span className="font-medium">Bus:</span> {reward.bus_number}
                      </div>
                      
                      {reward.paid_at && (
                        <div>
                          <span className="font-medium">Paid:</span> {new Date(reward.paid_at).toLocaleDateString()}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="flex items-center space-x-1 text-xl font-bold text-green-600">
                      <IndianRupee className="h-5 w-5" />
                      <span>{reward.amount}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Payment Note */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start space-x-2">
          <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5" />
          <div>
            <h4 className="font-medium text-blue-900">Payment Information</h4>
            <p className="text-sm text-blue-700 mt-1">
              Rewards are automatically credited upon journey completion. In this demo, payments are processed instantly. 
              In production, this would integrate with real payment systems.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RewardsPage;