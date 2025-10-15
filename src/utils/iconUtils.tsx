import React from 'react';
import { IconType } from 'react-icons';
import {
  FaExclamationTriangle,
  FaStar,
  FaGem,
  FaBox,
} from "react-icons/fa";
import {
  BiWater,
  BiShield,
  BiCloset,
  BiRun,
  BiFirstAid,
  BiCompass,
  BiHeart,
  BiMusic,
  BiRestaurant,
  BiCoffee,
  BiBed,
  BiHome
} from "react-icons/bi";

interface IconProps {
  component: IconType;
  [key: string]: any;
}

export const Icon = ({ component, ...props }: IconProps) => {
  const Component = component as React.ComponentType<any>;
  return <Component {...props} />;
};

export const getCategoryIcon = (category: string) => {
  const iconProps = { className: "w-3 h-3" };
  
  switch (category) {
    case "hydration": return <Icon component={BiWater} {...iconProps} />;
    case "gear": return <Icon component={FaBox} {...iconProps} />;
    case "navigation": return <Icon component={BiCompass} {...iconProps} />;
    case "clothing": return <Icon component={BiCloset} {...iconProps} />;
    case "footwear": return <Icon component={BiRun} {...iconProps} />;
    case "safety": return <Icon component={BiFirstAid} {...iconProps} />;
    case "protection": return <Icon component={BiShield} {...iconProps} />;
    case "comfort": return <Icon component={BiHeart} {...iconProps} />;
    case "entertainment": return <Icon component={BiMusic} {...iconProps} />;
    case "nutrition": return <Icon component={BiRestaurant} {...iconProps} />;
    case "cooking": return <Icon component={BiCoffee} {...iconProps} />;
    case "sleep": return <Icon component={BiBed} {...iconProps} />;
    case "shelter": return <Icon component={BiHome} {...iconProps} />;
    default: return <Icon component={FaBox} {...iconProps} />;
  }
};

export const getGroupIcon = (group: string) => {
  switch (group) {
    case "essential": 
      return <Icon component={FaExclamationTriangle} className="w-5 h-5 text-red-600" />;
    case "optional": 
      return <Icon component={FaStar} className="w-5 h-5 text-yellow-600" />;
    case "luxury": 
      return <Icon component={FaGem} className="w-5 h-5 text-green-600" />;
    default: 
      return <Icon component={FaBox} className="w-5 h-5" />;
  }
};

export const getCategoryColor = (category: string): string => {
  const colors: { [key: string]: string } = {
    hydration: "bg-blue-100 text-blue-800",
    gear: "bg-gray-100 text-gray-800",
    navigation: "bg-purple-100 text-purple-800",
    clothing: "bg-green-100 text-green-800",
    footwear: "bg-yellow-100 text-yellow-800",
    safety: "bg-red-100 text-red-800",
    protection: "bg-orange-100 text-orange-800",
    comfort: "bg-indigo-100 text-indigo-800",
    entertainment: "bg-pink-100 text-pink-800",
    nutrition: "bg-emerald-100 text-emerald-800",
    cooking: "bg-amber-100 text-amber-800",
    sleep: "bg-violet-100 text-violet-800",
    shelter: "bg-cyan-100 text-cyan-800"
  };
  return colors[category] || "bg-gray-100 text-gray-800";
};

export const getGroupColor = (group: string): string => {
  const colors: { [key: string]: string } = {
    essential: "border-red-200 bg-red-50",
    optional: "border-yellow-200 bg-yellow-50",
    luxury: "border-green-200 bg-green-50"
  };
  return colors[group] || "border-gray-200 bg-gray-50";
};