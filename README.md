# Backpack Optimizer 🎒

A React-based web application that generates personalized packing lists for hiking and outdoor adventures using AI recommendations with LangGraph-based stateful agent architecture for advanced gear optimization and hiking assessment.

![Backpack Optimizer Demo](./public/bcktrip.gif)

## Overview

The Backpack Optimizer helps outdoor enthusiasts pack efficiently by providing AI-generated packing recommendations through a sophisticated graph-based agent system. The application processes trip parameters through multiple specialized nodes to deliver comprehensive packing suggestions with real-time decision-making visualization.

## Features

### Core Features
- **Stateful Agent Architecture**: LangGraph-powered workflow for intelligent decision making
- **Graph-Based Processing**: Multi-node system for specialized task handling
- **Smart Recommendations**: AI-powered packing suggestions based on trip parameters
- **Weight Tracking**: Real-time calculation of total and owned item weights
- **Interactive Checklist**: Mark items you already own with visual feedback
- **Decision Process Visualization**: Real-time display of AI decision-making steps
- **Gear Compatibility Analysis**: Advanced compatibility scoring and recommendations

### Advanced AI Architecture
- **🔄 State Management**: Robust state handling across processing nodes
- **📊 Workflow Graphs**: Defined processing paths with conditional routing
- **🛠️ Structured Tools**: Schema-validated tool definitions for reliability
- **🔗 Connected Processing**: Seamless data flow between agent components
- **🎯 Decision Making**: Autonomous tool selection and conditional edge routing
- **⚡ Real-time Processing**: Live updates of AI decision steps

### Decision-Making Capabilities
- **Hiking Difficulty Assessment**: Intelligent terrain and difficulty analysis
- **Gear Compatibility Validation**: Cross-validation of gear combinations
- **Final Optimization**: Comprehensive recommendations and analysis
- **Conditional Routing**: Dynamic workflow paths based on analysis results

## Tech Stack

### Frontend
- **React 18** with TypeScript
- **Tailwind CSS** for styling
- **React Icons** for UI elements
- **React Hooks** for state management

### Backend
- **Node.js** with Express
- **LangGraph Framework** for agent architecture
- **Ollama LLM** (gpt-oss:120b model)
- **Zod** for schema validation
- **Structured Tools** for reliable AI interactions

## Agent Architecture

The application uses a LangGraph-based agent system with multiple processing nodes and decision-making capabilities:

### Graph Nodes
- **Assess Trip Node**: Analyzes trip parameters and difficulty
- **Generate List Node**: Creates initial packing recommendations
- **Compatibility Check Node**: Validates gear compatibility
- **Final Optimization Node**: Compiles comprehensive recommendations
- **Decision Router**: Intelligent tool selection and routing

### Decision-Making Flow
1. **Trip Assessment**: Analyzes hiking difficulty and terrain requirements
2. **Gear Generation**: Creates initial packing list based on parameters
3. **Compatibility Check**: Validates gear combinations and requirements
4. **Final Optimization**: Compiles recommendations and analysis
5. **Real-time Visualization**: Shows each step of the decision process

### Tools Available
- **Hiking Difficulty Tool**: Assesses terrain and difficulty levels
- **Gear Lookup Tool**: Provides detailed gear information
- **Compatibility Tool**: Validates gear combinations
- **Weight Optimization**: Ensures weight limits are respected

## API Endpoints

| Method | Endpoint | Description | Request Body |
|--------|----------|-------------|--------------|
| `POST` | `/api/packing-list` | Generate optimized packing list using LangGraph agent | `{ tripType, climate, weightLimit, destination }` |

## Installation & Setup

### Prerequisites
- Node.js 16+ and npm
- Ollama with gpt-oss:120b model
- LangGraph dependencies

### Backend Setup
1. **Clone the repository**
   ```bash
   git clone https://github.com/sd6400/f25-decision-making-gilleon.git
   cd f25-decision-making-gilleon
   ```

2. **Install server dependencies**
   ```bash
   cd server
   npm install
   ```

3. **Start the backend server**
   ```bash
   npm start
   ```

### Frontend Setup
1. **Install frontend dependencies**
   ```bash
   npm install
   ```

2. **Start the development server**
   ```bash
   npm start
   ```

3. **Open in browser**
   Navigate to `http://localhost:3000`

## Usage

1. **Enter Trip Details**: Select trip type, climate, weight limit, and destination
2. **Generate Packing List**: Click "Generate Packing List" to start the AI analysis
3. **View Decision Process**: Watch the real-time AI decision-making steps
4. **Review Recommendations**: Check the generated packing list with compatibility scores
5. **Mark Owned Items**: Check off items you already own to see remaining needs

## Key Improvements

### Recent Updates
- ✅ **Removed Budget Analysis**: Eliminated unrealistic budget optimization for experienced hikers
- ✅ **Enhanced Decision Visualization**: Real-time display of AI decision steps
- ✅ **Improved Type Safety**: Modern TypeScript patterns and proper typing
- ✅ **Gear Compatibility**: Advanced compatibility scoring and validation
- ✅ **Clean Code**: Removed deprecated React patterns and improved maintainability

### Technical Enhancements
- **Conditional Edges**: Dynamic routing based on analysis results
- **Tool Binding**: Multiple tool instances for autonomous decision making
- **State Schema**: Comprehensive state management across nodes
- **Error Handling**: Robust error handling and validation
- **Performance**: Optimized workflow and reduced recursion issues

## License

This project is licensed under the MIT License.