import { FaHiking } from 'react-icons/fa';
import { MdError } from 'react-icons/md';
import { PackingListGroup } from './PackingListGroup';
import { Icon } from '../utils/iconUtils';
import { DifficultyResult, CompatibilityResult, FinalRecommendations } from '../types/decision';

interface PackingListItem {
  item: string;
  weight: number;
  category: string;
}

interface PackingListData {
  essential?: PackingListItem[];
  optional?: PackingListItem[];
  luxury?: PackingListItem[];
}

interface PackingListResponse extends PackingListData {
  error?: string;
}

interface PackingListDisplayProps {
  packingList: PackingListResponse | null;
  owned: { [key: string]: boolean };
  onToggleOwned: (item: string) => void;
  totalWeight: number;
  ownedWeight: number;
  analysis?: {
    difficulty?: DifficultyResult;
    compatibility?: CompatibilityResult;
    finalRecommendations?: FinalRecommendations;
  };
}

export const PackingListDisplay = ({
  packingList,
  owned,
  onToggleOwned,
  totalWeight,
  ownedWeight,
  analysis,
}: PackingListDisplayProps) => {
  if (packingList?.error) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="text-center py-8">
          <Icon component={MdError} className="text-red-500 text-6xl mb-4 mx-auto" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Error</h3>
          <p className="text-red-600">{packingList.error}</p>
        </div>
      </div>
    );
  }

  if (!packingList) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="text-center py-12">
          <Icon component={FaHiking} className="text-gray-300 text-6xl mb-4 mx-auto" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Ready to Pack?
          </h3>
          <p className="text-gray-600">
            Fill out your trip details and get personalized recommendations!
          </p>
        </div>
      </div>
    );
  }

  const getGroupItems = (group: string): PackingListItem[] => {
    const groupKey = group as keyof PackingListData;
    return packingList[groupKey] || [];
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-900">
          Your Packing List
        </h2>
        <div className="text-sm text-gray-500">
          Need to pack:{" "}
          <span className="font-semibold">
            {(totalWeight - ownedWeight).toFixed(1)}kg
          </span>
        </div>
      </div>

      {/* Analysis Insights */}
      {analysis && (
        <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <h4 className="font-medium text-blue-900 mb-2">AI Insights</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            {analysis.difficulty && (
              <div>
                <span className="font-medium text-blue-800">Difficulty: </span>
                <span className="text-blue-700">{analysis.difficulty.difficulty_level}</span>
              </div>
            )}
            {analysis.compatibility && (
              <div>
                <span className="font-medium text-blue-800">Compatibility: </span>
                <span className="text-blue-700">{analysis.compatibility.compatibility_level}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {["essential", "optional", "luxury"].map((group) => (
        <PackingListGroup
          key={group}
          group={group}
          items={getGroupItems(group)}
          owned={owned}
          onToggleOwned={onToggleOwned}
        />
      ))}
    </div>
  );
};