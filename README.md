# Backpack Optimizer 🎒

A React-based web application that generates personalized packing lists for hiking and outdoor adventures using AI recommendations with advanced tool calling capabilities for gear optimization, hiking difficulty assessment, and weather analysis.

![Backpack Optimizer Demo](./public/bcktrip.gif)

## Overview

The Backpack Optimizer helps outdoor enthusiasts pack efficiently by providing AI-generated packing recommendations based on trip type, climate conditions, destination, and weight constraints. Users can track which items they already own and see real-time weight calculations.

## Features

### Core Features
- **Smart Recommendations**: AI-powered packing suggestions based on trip parameters
- **Weight Tracking**: Real-time calculation of total and owned item weights with accurate gear database
- **Interactive Checklist**: Mark items you already own with visual feedback
- **Categorized Items**: Items grouped by Essential, Optional, and Luxury categories
- **Responsive Design**: Works seamlessly on desktop and mobile devices

### Advanced AI Tools
- **🏔️ Hiking Difficulty Analysis**: Calculates difficulty scores based on distance, elevation gain, and terrain type
- **⚖️ Accurate Gear Weights**: Database lookup for precise gear weights to optimize pack weight
- **📊 Comprehensive Trip Summary**: Displays difficulty level, weather considerations, and gear recommendations

## Tech Stack

### Frontend
- **React 18** with TypeScript
- **Tailwind CSS** for styling
- **React Icons** for UI elements
- **React Hooks** for state management

### Backend
- **Node.js** with Express
- **Ollama LLM** (gpt-oss:120b model) for AI recommendations
- **Tool Calling Architecture** for specialized functions

## AI Tool System

The application uses three specialized tools for enhanced recommendations:

### 1. Gear Weight Lookup
- Provides accurate weights for outdoor gear items
- Supports exact and partial matching with suggestions
- Essential for precise weight planning

### 2. Hiking Difficulty Calculator
- Analyzes distance, elevation gain, and terrain type
- Returns difficulty score (1-15+) and level (Easy/Moderate/Difficult/Expert)
- Provides gear recommendations based on difficulty
- Includes safety considerations and trip factors

## API Endpoints

| Method | Endpoint | Description | Request Body |
|--------|----------|-------------|--------------|
| `POST` | `/api/packing-list` | Generate personalized packing list with AI analysis | `{ tripType, climate, weightLimit, destination }` |


## Installation & Setup

### Prerequisites
- Node.js 16+ and npm
- Ollama with gpt-oss:120b model

### Backend Setup
1. **Clone the repository**
   ```bash
   git clone https://github.com/sd6400/f25-llm-upgrades-gilleon.git
   cd smart-backpack-optimizer
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm start
   ```

4. **Open in browser**
   Navigate to `http://localhost:3000`

