import Contractor from '../models/Contractor.js';

export const getContractors = async (req, res) => {
  try {
    const { search } = req.query;
    let query = {};
    if (search) query.$or = [
      { companyName: { $regex: search, $options: 'i' } },
      { contactPerson: { $regex: search, $options: 'i' } },
      { specialization: { $regex: search, $options: 'i' } },
    ];
    const contractors = await Contractor.find(query).sort({ createdAt: -1 });
    res.json({ success: true, data: contractors });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createContractor = async (req, res) => {
  try {
    const contractor = await Contractor.create(req.body);
    res.status(201).json({ success: true, data: contractor });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const updateContractor = async (req, res) => {
  try {
    const contractor = await Contractor.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!contractor) return res.status(404).json({ success: false, message: 'Contractor not found' });
    res.json({ success: true, data: contractor });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const deleteContractor = async (req, res) => {
  try {
    const contractor = await Contractor.findByIdAndDelete(req.params.id);
    if (!contractor) return res.status(404).json({ success: false, message: 'Contractor not found' });
    res.json({ success: true, message: 'Contractor deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
