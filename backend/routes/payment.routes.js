
import express from "express";
import {
  addPayment,
  deletePayment,
  updatePayment,
  getPaymentRecords,
  receiveFarmerAdvance,
  settleWorkDue,
  payFarmerDue,
} from "../controllers/payment.controller.js";

import { protect } from "../middleware/auth.middleware.js";

const router = express.Router();
router.post("/advance", protect, receiveFarmerAdvance);
// Owner aur driver dono baaki maaf (settle) kar sakte hain
router.post("/settle", protect, settleWorkDue);
// Farmer ke saare khet ka due ek saath (waive option ke saath)
router.post("/farmer-due", protect, payFarmerDue);
router.post("/", protect, addPayment);
router.get("/records", protect, getPaymentRecords);
router.patch("/:id", protect, updatePayment);
router.delete("/:id", protect, deletePayment);

export default router;
