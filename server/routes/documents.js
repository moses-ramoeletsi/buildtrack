import express from 'express';
import { getDocuments, uploadDocument, deleteDocument } from '../controllers/documentController.js';
import { uploadDocument as multerUpload } from '../config/storage.js';

const router = express.Router();
router.get('/', getDocuments);
router.post('/', multerUpload.single('file'), uploadDocument);
router.delete('/:id', deleteDocument);
export default router;
