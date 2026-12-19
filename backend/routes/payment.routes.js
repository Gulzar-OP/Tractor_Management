
import express from "express";
import {
  addPayment,
  deletePayment,
  updatePayment,
  getPaymentRecords,
  receiveFarmerAdvance,
  settleWorkDue,
} from "../controllers/payment.controller.js";

import { protect, isOwner } from "../middleware/auth.middleware.js";

const router = express.Router();
router.post("/advance", protect, receiveFarmerAdvance);
// Owner hi baaki maaf (waive) kar sakta hai
router.post("/settle", protect, settleWorkDue);
router.post("/", protect, addPayment);
router.get("/records", protect, getPaymentRecords);
router.patch("/:id", protect, updatePayment);
router.delete("/:id", protect, deletePayment);

export default router;
