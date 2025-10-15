import React, { useState } from 'react';
import { FaClipboardList, FaWeight } from 'react-icons/fa';
import { MdLocationOn } from 'react-icons/md';
import { tripTypes, climates, destinations } from '../utils/constants';
import { Icon } from '../utils/iconUtils';

interface TripFormProps {
  onSubmit: (tripType: string, climate: string, weightLimit: number, destination: string) => void;
  loading: boolean;
}

export const TripForm = ({ onSubmit, loading }: TripFormProps) => {
  const [tripType, setTripType] = useState(tripTypes[0]);
  const [climate, setClimate] = useState(climates[0]);
  const [weightLimit, setWeightLimit] = useState(10);
  const [destination, setDestination] = useState(destinations[0]);
  const [customDestination, setCustomDestination] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalDestination = destination === "Other/Custom" ? customDestination : destination;
    onSubmit(tripType, climate, weightLimit, finalDestination);
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <div className="flex items-center mb-6">
        <Icon component={FaClipboardList} className="text-2xl mr-3 text-blue-600" />
        <h2 className="text-xl font-semibold text-gray-900">Trip Details</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Trip Type
          </label>
          <select
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            value={tripType}
            onChange={(e) => setTripType(e.target.value)}
          >
            {tripTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Climate Conditions
          </label>
          <select
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            value={climate}
            onChange={(e) => setClimate(e.target.value)}
          >
            {climates.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <Icon component={MdLocationOn} className="inline w-4 h-4 mr-1" />
            Destination
          </label>
          <select
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
          >
            {destinations.map((dest) => (
              <option key={dest} value={dest}>
                {dest}
              </option>
            ))}
          </select>
        </div>

        {destination === "Other/Custom" && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Custom Destination
            </label>
            <input
              type="text"
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              value={customDestination}
              onChange={(e) => setCustomDestination(e.target.value)}
              placeholder="Enter your destination..."
              required
            />
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <Icon component={FaWeight} className="inline w-4 h-4 mr-1" />
            Weight Limit (kg)
          </label>
          <input
            type="number"
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            value={weightLimit}
            min={1}
            max={50}
            onChange={(e) => setWeightLimit(Number(e.target.value))}
          />
        </div>


        <button
          type="submit"
          className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white py-3 px-6 rounded-lg font-medium transition-all duration-200 transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
          disabled={loading}
        >
          {loading ? (
            <div className="flex items-center justify-center">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
              Generating...
            </div>
          ) : (
            "Generate Packing List"
          )}
        </button>
      </form>
    </div>
  );
};