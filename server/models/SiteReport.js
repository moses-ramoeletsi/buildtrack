import mongoose from 'mongoose';

const siteReportSchema = new mongoose.Schema({
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  date: { type: Date, required: true },
  activitiesCompleted: { type: String },
  workersPresent: { type: Number, default: 0 },
  challenges: { type: String },
  nextActivities: { type: String },
  photos: [{ url: String, publicId: String }],
  reportedBy: { type: String },
}, { timestamps: true });

export default mongoose.model('SiteReport', siteReportSchema);
