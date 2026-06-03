import mongoose from 'mongoose';

const documentSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project' },
  category: {
    type: String,
    enum: ['Contracts', 'Site Plans', 'Drawings', 'Permits', 'Invoices', 'Inspection Reports', 'Other'],
    default: 'Other',
  },
  description: { type: String },
  fileUrl: { type: String, required: true },
  filePublicId: { type: String },
  fileType: { type: String },
  fileSize: { type: Number },
  uploadDate: { type: Date, default: Date.now },
}, { timestamps: true });

export default mongoose.model('Document', documentSchema);
