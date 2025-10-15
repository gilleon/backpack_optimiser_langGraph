import { IconType } from "react-icons";

export interface DifficultyResult {
  difficulty_level: string;
  difficulty_score: number;
  terrain_analysis: string;
  recommendations: string[];
}

export interface CompatibilityResult {
  compatibility_score: number;
  compatibility_level: string;
  total_weight: number;
  issues: string[];
  missing_essentials: string[];
  recommendations: string[];
  gear_count: {
    essential: number;
    optional: number;
    luxury: number;
    total: number;
  };
}

export interface FinalRecommendations {
  difficulty_based: DifficultyResult;
  compatibility_check: CompatibilityResult;
  optimized_packing_list: any;
  summary: {
    total_weight: number;
    compatibility_score: number;
    difficulty_level: string;
  };
}

export interface DecisionStep {
  id: string;
  name: string;
  status: "pending" | "active" | "completed" | "error";
  description: string;
  icon: IconType;
  result?: DifficultyResult | CompatibilityResult | FinalRecommendations;
}
