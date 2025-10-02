# Backpack Optimizer 🎒

A React-based web application that generates personalized packing lists for hiking and outdoor adventures using AI recommendations with LangGraph-based stateful agent architecture for advanced gear optimization and hiking assessment.

![Backpack Optimizer Demo](./public/bcktrip.gif)

## Overview

The Backpack Optimizer helps outdoor enthusiasts pack efficiently by providing AI-generated packing recommendations through a sophisticated graph-based agent system. The application processes trip parameters through multiple specialized nodes to deliver comprehensive packing suggestions.

## Features

### Core Features
- **Stateful Agent Architecture**: LangGraph-powered workflow for intelligent decision making
- **Graph-Based Processing**: Multi-node system for specialized task handling
- **Smart Recommendations**: AI-powered packing suggestions based on trip parameters
- **Weight Tracking**: Real-time calculation of total and owned item weights
- **Interactive Checklist**: Mark items you already own with visual feedback

### Advanced AI Architecture
- **🔄 State Management**: Robust state handling across processing nodes
- **📊 Workflow Graphs**: Defined processing paths with START and END nodes
- **🛠️ Structured Tools**: Schema-validated tool definitions for reliability
- **🔗 Connected Processing**: Seamless data flow between agent components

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

## Agent Architecture

The application uses a LangGraph-based agent system with multiple processing nodes:

### Graph Nodes
- **Difficulty Assessment Node**: Analyzes trip parameters
- **Gear Optimization Node**: Processes weight and item selection
- **State Management**: Maintains context across processing steps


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
   git clone https://github.com/sd6400/f25-llm-upgrades-gilleon.git
   cd smart-backpack-optimizer
   ```

2. **Install dependencies**
   ```bash
   npm install @langchain/langgraph @langchain/ollama zod
   ```

3. **Start the development server**
   ```bash
   npm start
   ```

4. **Open in browser**
   Navigate to `http://localhost:3000`