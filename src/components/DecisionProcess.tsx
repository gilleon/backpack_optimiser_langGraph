import {
  FaCheckCircle,
  FaClock,
  FaExclamationCircle,
  FaSpinner,
} from "react-icons/fa";
import { Icon } from "../utils/iconUtils";
import { DecisionStep } from "../types/decision";

interface DecisionProcessProps {
  steps: DecisionStep[];
  currentStep: string | null;
  loading: boolean;
}

export const DecisionProcess = ({
  steps,
  currentStep,
  loading,
}: DecisionProcessProps) => {
  const getStepIcon = (step: DecisionStep) => {
    if (step.status === "completed") {
      return <Icon component={FaCheckCircle} className="text-green-500" />;
    }
    if (step.status === "active" || (loading && currentStep === step.id)) {
      return (
        <Icon component={FaSpinner} className="text-blue-500 animate-spin" />
      );
    }
    if (step.status === "error") {
      return <Icon component={FaExclamationCircle} className="text-red-500" />;
    }
    return <Icon component={FaClock} className="text-gray-400" />;
  };

  const getStepColor = (step: DecisionStep) => {
    if (step.status === "completed") return "border-green-200 bg-green-50";
    if (step.status === "active") return "border-blue-200 bg-blue-50";
    if (step.status === "error") return "border-red-200 bg-red-50";
    return "border-gray-200 bg-gray-50";
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
        <span className="mr-2">🤖</span>
        AI Decision Process
      </h3>

      <div className="space-y-4">
        {steps.map((step, index) => (
          <div
            key={step.id}
            className={`p-4 rounded-lg border-2 transition-all duration-300 ${getStepColor(
              step
            )}`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="text-2xl">
                  <Icon component={step.icon} className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-medium text-gray-900">{step.name}</h4>
                  <p className="text-sm text-gray-600">{step.description}</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                {getStepIcon(step)}
                {step.status === "completed" && step.result && (
                  <span className="text-xs text-green-600 font-medium">
                    ✓ Complete
                  </span>
                )}
              </div>
            </div>

            {/* Show step results */}
            {step.status === "completed" && step.result && (
              <div className="mt-3 p-3 bg-white rounded border">
                {step.id === "difficulty" && step.result && 'difficulty_level' in step.result && (
                  <div className="text-sm">
                    <span className="font-medium">Difficulty: </span>
                    <span
                      className={`px-2 py-1 rounded text-xs ${
                        step.result.difficulty_level === "Easy"
                          ? "bg-green-100 text-green-800"
                          : step.result.difficulty_level === "Moderate"
                          ? "bg-yellow-100 text-yellow-800"
                          : step.result.difficulty_level === "Difficult"
                          ? "bg-orange-100 text-orange-800"
                          : "bg-red-100 text-red-800"
                      }`}
                    >
                      {step.result.difficulty_level}
                    </span>
                    <span className="ml-2 text-gray-600">
                      (Score: {step.result.difficulty_score}/15)
                    </span>
                  </div>
                )}


                {step.id === "compatibility" &&
                  step.result && 'compatibility_score' in step.result && (
                    <div className="text-sm">
                      <span className="font-medium">Compatibility: </span>
                      <span
                        className={`px-2 py-1 rounded text-xs ${
                          step.result.compatibility_score >= 90
                            ? "bg-green-100 text-green-800"
                            : step.result.compatibility_score >= 70
                            ? "bg-yellow-100 text-yellow-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {step.result.compatibility_level} (
                        {step.result.compatibility_score}%)
                      </span>
                    </div>
                  )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
