import express from "express";
import { generatePackingListWithLangGraph } from '../services/packingListLangGraphService.js';

const router = express.Router();

router.post("/api/packing-list", async (req, res) => {
  const { tripType, climate, weightLimit, destination } = req.body;

  try {
    console.log("Processing packing list request...");
    
    const packingList = await generatePackingListWithLangGraph(tripType, climate, weightLimit, destination);
    
    console.log("Packing list generated successfully");
    res.json(packingList);
    
  } catch (error) {
    console.error('Error generating packing list:', error.message);
    res.status(500).json({ 
      error: 'Failed to generate packing list',
      details: error.message 
    });
  }
});

export default router;