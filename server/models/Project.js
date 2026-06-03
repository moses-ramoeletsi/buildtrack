import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  clientName: { type: String, required: true, trim: true },
  location: { type: String, required: true },
  startDate: { type: Date, required: true },
  endDate: { type: Date },
  budget: { type: Number, default: 0 },
  status: {
    type: String,
    enum: ['Planning', 'In Progress', 'Completed', 'Suspended'],
    default: 'Planning',
  },
  description: { type: String },
}, { timestamps: true });

export default mongoose.model('Project', projectSchema);
