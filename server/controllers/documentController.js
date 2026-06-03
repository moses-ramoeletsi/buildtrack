import Document from '../models/Document.js';
import { deleteFile } from '../config/storage.js';

export const getDocuments = async (req, res) => {
  try {
    const { category, project, search } = req.query;
    let query = {};
    if (category && category !== 'All') query.category = category;
    if (project) query.project = project;
    if (search) query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
    ];
    const documents = await Document.find(query).populate('project', 'name').sort({ createdAt: -1 });
    res.json({ success: true, data: documents });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const uploadDocument = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });

    // Build a public URL path the frontend can use directly
    const fileUrl = `/uploads/documents/${req.file.filename}`;

    const docData = {
      ...req.body,
      fileUrl,
      filePublicId: req.file.filename,   // store filename so we can delete it later
      fileType: req.file.mimetype,
      fileSize: req.file.size,
    };

    const document = await Document.create(docData);
    await document.populate('project', 'name');
    res.status(201).json({ success: true, data: document });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const deleteDocument = async (req, res) => {
  try {
    const document = await Document.findById(req.params.id);
    if (!document) return res.status(404).json({ success: false, message: 'Document not found' });

    // Remove the physical file from disk
    deleteFile(document.fileUrl);

    await document.deleteOne();
    res.json({ success: true, message: 'Document deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
