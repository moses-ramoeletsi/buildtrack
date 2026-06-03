import express from 'express';
import { getSiteReports, createSiteReport, updateSiteReport, deleteSiteReport } from '../controllers/siteReportController.js';
import { uploadSitePhoto } from '../config/storage.js';

const router = express.Router();
router.get('/', getSiteReports);
router.post('/', uploadSitePhoto.array('photos', 10), createSiteReport);
router.put('/:id', uploadSitePhoto.array('photos', 10), updateSiteReport);
router.delete('/:id', deleteSiteReport);
export default router;
