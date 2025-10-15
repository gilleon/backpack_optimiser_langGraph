import { IconType } from "react-icons";

export interface DecisionStep {
  id: string;
  name: string;
  status: "pending" | "active" | "completed" | "error";
  description: string;
  icon: IconType;
  result?: any;
}
