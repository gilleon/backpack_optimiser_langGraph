import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import packingListRoutes from './routes/packingList.js';
import { PORT } from './config/constants.js';

const app = express();

app.use(cors());
app.use(bodyParser.json());
app.use(packingListRoutes);

app.listen(PORT, () => {
  console.log(`Backpack Optimizer API running on port ${PORT}`);
});