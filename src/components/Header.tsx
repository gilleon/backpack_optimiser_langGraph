import { FaHiking } from 'react-icons/fa';
import { Icon } from '../utils/iconUtils';

export const Header = () => {
  return (
    <div className="bg-white shadow-sm border-b">
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center">
          <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-blue-500 rounded-lg flex items-center justify-center mr-3">
            <Icon component={FaHiking} className="text-white text-xl" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Backpack Optimizer
            </h1>
            <p className="text-sm text-gray-600">
              Get personalized packing recommendations based on your trip
              type, climate, and weight preferences. Never forget essential
              gear again!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};