import express from "express";
import { generatePackingListWithLangGraph } from '../services/packingListLangGraphService.js';

const router = express.Router();

router.post("/api/packing-list", async (req, res) => {
  const { tripType, climate, weightLimit, destination } = req.body;

  try {
    console.log("Processing enhanced packing list request...");
    
    const result = await generatePackingListWithLangGraph(tripType, climate, weightLimit, destination);
    
    console.log("Enhanced packing list generated successfully");
    console.log(`Decision path: ${result.decisionPath}`);
    
    // Return the packing list in the expected format for backward compatibility
    // but also include analysis data
    res.json({
      ...result.packingList,
      _analysis: result.analysis,
      _decisionPath: result.decisionPath
    });
    
  } catch (error) {
    console.error('Error generating enhanced packing list:', error.message);
    res.status(500).json({ 
      error: 'Failed to generate packing list',
      details: error.message 
    });
  }
});

export default router;