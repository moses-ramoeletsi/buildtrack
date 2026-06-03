import express from 'express';
import { getEmployees, getEmployee, createEmployee, updateEmployee, deleteEmployee } from '../controllers/employeeController.js';
import { uploadProfile } from '../config/storage.js';

const router = express.Router();
router.get('/', getEmployees);
router.get('/:id', getEmployee);
router.post('/', uploadProfile.single('profilePicture'), createEmployee);
router.put('/:id', uploadProfile.single('profilePicture'), updateEmployee);
router.delete('/:id', deleteEmployee);
export default router;
