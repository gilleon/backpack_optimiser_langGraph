import { useState } from "react";
import {
  FaMountain,
  FaBox,
  FaSearch,
  FaBullseye,
} from "react-icons/fa";
import { DecisionStep, DifficultyResult, CompatibilityResult, FinalRecommendations } from "../types/decision";

interface PackingListItem {
  item: string;
  weight: number;
  category: string;
}

interface PackingListResponse {
  essential?: PackingListItem[];
  optional?: PackingListItem[];
  luxury?: PackingListItem[];
  error?: string;
  _analysis?: {
    difficulty?: DifficultyResult;
    compatibility?: CompatibilityResult;
    finalRecommendations?: FinalRecommendations;
  };
  _decisionPath?: string;
}

export const usePackingList = () => {
  const [packingList, setPackingList] = useState<PackingListResponse | null>(
    null
  );
  const [loading, setLoading] = useState(false);
  const [owned, setOwned] = useState<{ [key: string]: boolean }>({});
  const [decisionSteps, setDecisionSteps] = useState<DecisionStep[]>([]);
  const [currentStep, setCurrentStep] = useState<string | null>(null);

  const generatePackingList = async (
    tripType: string,
    climate: string,
    weightLimit: number,
    destination: string
  ) => {
    setLoading(true);
    setPackingList(null);
    setOwned({});

    // Initialize decision steps with React icons
    const steps: DecisionStep[] = [
      {
        id: "difficulty",
        name: "Difficulty Assessment",
        status: "pending" as const,
        description: "Analyzing hiking difficulty and terrain requirements",
        icon: FaMountain,
      },
      {
        id: "generation",
        name: "Gear Generation",
        status: "pending" as const,
        description: "Creating initial packing list based on trip parameters",
        icon: FaBox,
      },
      {
        id: "compatibility",
        name: "Compatibility Check",
        status: "pending" as const,
        description: "Validating gear compatibility and requirements",
        icon: FaSearch,
      },
      {
        id: "optimization",
        name: "Final Optimization",
        status: "pending" as const,
        description: "Compiling final recommendations and analysis",
        icon: FaBullseye,
      },
    ];

    setDecisionSteps(steps);
    setCurrentStep("difficulty");

    try {
      const requestBody = { tripType, climate, weightLimit, destination };

      const res = await fetch("http://localhost:4000/api/packing-list", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
      });
      const data = await res.json();

      // Update steps based on analysis data
      const updatedSteps: DecisionStep[] = steps.map((step) => {
        if (data._analysis) {
          switch (step.id) {
            case "difficulty":
              return {
                ...step,
                status: "completed" as const,
                result: data._analysis.difficulty,
              };
            case "compatibility":
              return {
                ...step,
                status: "completed" as const,
                result: data._analysis.compatibility,
              };
            case "optimization":
              return {
                ...step,
                status: "completed" as const,
                result: data._analysis.finalRecommendations,
              };
            default:
              return { ...step, status: "completed" as const };
          }
        }
        return step;
      });

      setDecisionSteps(updatedSteps);
      setCurrentStep(null);
      setPackingList(data);
    } catch (err) {
      setPackingList({ error: "Failed to fetch packing list." });
      setCurrentStep(null);
    }
    setLoading(false);
  };

  const toggleOwned = (item: string) => {
    setOwned((prev) => ({ ...prev, [item]: !prev[item] }));
  };

  return {
    packingList,
    loading,
    owned,
    decisionSteps,
    currentStep,
    generatePackingList,
    toggleOwned,
  };
};
