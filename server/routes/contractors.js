import express from 'express';
import { getContractors, createContractor, updateContractor, deleteContractor } from '../controllers/contractorController.js';
const router = express.Router();
router.get('/', getContractors);
router.post('/', createContractor);
router.put('/:id', updateContractor);
router.delete('/:id', deleteContractor);
export default router;
