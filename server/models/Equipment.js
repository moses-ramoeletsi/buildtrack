import mongoose from 'mongoose';

const equipmentSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  code: { type: String, required: true, unique: true, trim: true },
  category: { type: String, required: true },
  purchaseDate: { type: Date },
  assignedProject: { type: mongoose.Schema.Types.ObjectId, ref: 'Project' },
  condition: {
    type: String,
    enum: ['Excellent', 'Good', 'Fair', 'Poor'],
    default: 'Good',
  },
  status: {
    type: String,
    enum: ['Available', 'In Use', 'Maintenance', 'Damaged'],
    default: 'Available',
  },
  maintenanceDate: { type: Date },
  qrCode: { type: String },
}, { timestamps: true });

export default mongoose.model('Equipment', equipmentSchema);
