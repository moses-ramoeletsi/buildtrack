import mongoose from 'mongoose';

const employeeSchema = new mongoose.Schema({
  employeeId: { type: String, required: true, unique: true, trim: true },
  fullName: { type: String, required: true, trim: true },
  nationalId: { type: String, trim: true },
  phone: { type: String, trim: true },
  email: { type: String, trim: true, lowercase: true },
  address: { type: String },
  position: { type: String, required: true },
  department: { type: String },
  dateHired: { type: Date },
  contractType: {
    type: String,
    enum: ['Permanent', 'Contract', 'Part-Time', 'Casual'],
    default: 'Permanent',
  },
  status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' },
  profilePicture: { type: String },
  profilePicturePublicId: { type: String },
}, { timestamps: true });

export default mongoose.model('Employee', employeeSchema);
