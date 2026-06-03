import SiteReport from '../models/SiteReport.js';
import { deleteFile } from '../config/storage.js';

export const getSiteReports = async (req, res) => {
  try {
    const { project } = req.query;
    let query = {};
    if (project) query.project = project;
    const reports = await SiteReport.find(query).populate('project', 'name').sort({ date: -1 });
    res.json({ success: true, data: reports });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createSiteReport = async (req, res) => {
  try {
    const data = { ...req.body };
    if (req.files && req.files.length > 0) {
      data.photos = req.files.map(f => ({
        url: `/uploads/site-photos/${f.filename}`,
        publicId: f.filename,
      }));
    }
    const report = await SiteReport.create(data);
    await report.populate('project', 'name');
    res.status(201).json({ success: true, data: report });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const updateSiteReport = async (req, res) => {
  try {
    const data = { ...req.body };
    if (req.files && req.files.length > 0) {
      const newPhotos = req.files.map(f => ({
        url: `/uploads/site-photos/${f.filename}`,
        publicId: f.filename,
      }));
      const existing = await SiteReport.findById(req.params.id);
      // Append new photos to existing ones
      data.photos = [...(existing?.photos || []), ...newPhotos];
    }
    const report = await SiteReport.findByIdAndUpdate(
      req.params.id, data, { new: true, runValidators: true }
    ).populate('project', 'name');
    if (!report) return res.status(404).json({ success: false, message: 'Report not found' });
    res.json({ success: true, data: report });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const deleteSiteReport = async (req, res) => {
  try {
    const report = await SiteReport.findById(req.params.id);
    if (!report) return res.status(404).json({ success: false, message: 'Report not found' });

    // Delete every photo from disk
    for (const photo of report.photos || []) {
      if (photo.url) deleteFile(photo.url);
    }

    await report.deleteOne();
    res.json({ success: true, message: 'Site report deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
