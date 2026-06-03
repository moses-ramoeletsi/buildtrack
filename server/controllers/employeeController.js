import Employee from '../models/Employee.js';
import { deleteFile } from '../config/storage.js';

export const getEmployees = async (req, res) => {
  try {
    const { status, search } = req.query;
    let query = {};
    if (status && status !== 'All') query.status = status;
    if (search) query.$or = [
      { fullName: { $regex: search, $options: 'i' } },
      { employeeId: { $regex: search, $options: 'i' } },
      { position: { $regex: search, $options: 'i' } },
      { department: { $regex: search, $options: 'i' } },
    ];
    const employees = await Employee.find(query).sort({ createdAt: -1 });
    res.json({ success: true, data: employees });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getEmployee = async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id);
    if (!employee) return res.status(404).json({ success: false, message: 'Employee not found' });
    res.json({ success: true, data: employee });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createEmployee = async (req, res) => {
  try {
    const data = { ...req.body };
    if (req.file) {
      data.profilePicture = `/uploads/profiles/${req.file.filename}`;
      data.profilePicturePublicId = req.file.filename;
    }
    const employee = await Employee.create(data);
    res.status(201).json({ success: true, data: employee });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const updateEmployee = async (req, res) => {
  try {
    const data = { ...req.body };
    if (req.file) {
      // Delete the old profile picture if one exists
      const existing = await Employee.findById(req.params.id);
      if (existing?.profilePicture) deleteFile(existing.profilePicture);

      data.profilePicture = `/uploads/profiles/${req.file.filename}`;
      data.profilePicturePublicId = req.file.filename;
    }
    const employee = await Employee.findByIdAndUpdate(
      req.params.id, data, { new: true, runValidators: true }
    );
    if (!employee) return res.status(404).json({ success: false, message: 'Employee not found' });
    res.json({ success: true, data: employee });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const deleteEmployee = async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id);
    if (!employee) return res.status(404).json({ success: false, message: 'Employee not found' });

    // Remove profile picture from disk
    if (employee.profilePicture) deleteFile(employee.profilePicture);

    await employee.deleteOne();
    res.json({ success: true, message: 'Employee deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
