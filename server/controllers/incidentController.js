import Incident from '../models/Incident.js';

export const getIncidents = async (req, res) => {
  try {
    const { severity, project, search } = req.query;
    let query = {};
    if (severity && severity !== 'All') query.severity = severity;
    if (project) query.project = project;
    if (search) query.$or = [
      { incidentId: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
      { location: { $regex: search, $options: 'i' } },
    ];
    const incidents = await Incident.find(query).populate('project', 'name').sort({ date: -1 });
    res.json({ success: true, data: incidents });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createIncident = async (req, res) => {
  try {
    const incident = await Incident.create(req.body);
    await incident.populate('project', 'name');
    res.status(201).json({ success: true, data: incident });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const updateIncident = async (req, res) => {
  try {
    const incident = await Incident.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }).populate('project', 'name');
    if (!incident) return res.status(404).json({ success: false, message: 'Incident not found' });
    res.json({ success: true, data: incident });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const deleteIncident = async (req, res) => {
  try {
    const incident = await Incident.findByIdAndDelete(req.params.id);
    if (!incident) return res.status(404).json({ success: false, message: 'Incident not found' });
    res.json({ success: true, message: 'Incident deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
