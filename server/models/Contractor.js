import mongoose from 'mongoose';

const contractorSchema = new mongoose.Schema({
  companyName: { type: String, required: true, trim: true },
  registrationNumber: { type: String, trim: true },
  contactPerson: { type: String, required: true, trim: true },
  phone: { type: String, trim: true },
  email: { type: String, trim: true, lowercase: true },
  address: { type: String },
  specialization: { type: String },
}, { timestamps: true });

export default mongoose.model('Contractor', contractorSchema);
