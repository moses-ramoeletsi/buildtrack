import Project from '../models/Project.js';
import Employee from '../models/Employee.js';
import Contractor from '../models/Contractor.js';
import Equipment from '../models/Equipment.js';
import Document from '../models/Document.js';
import Incident from '../models/Incident.js';
import SiteReport from '../models/SiteReport.js';

export const getDashboardStats = async (req, res) => {
  try {
    const [
      totalProjects,
      activeProjects,
      completedProjects,
      planningProjects,
      suspendedProjects,
      totalEmployees,
      activeEmployees,
      totalContractors,
      totalEquipment,
      availableEquipment,
      totalDocuments,
      totalIncidents,
      criticalIncidents,
      recentProjects,
      recentDocuments,
    ] = await Promise.all([
      Project.countDocuments(),
      Project.countDocuments({ status: 'In Progress' }),
      Project.countDocuments({ status: 'Completed' }),
      Project.countDocuments({ status: 'Planning' }),
      Project.countDocuments({ status: 'Suspended' }),
      Employee.countDocuments(),
      Employee.countDocuments({ status: 'Active' }),
      Contractor.countDocuments(),
      Equipment.countDocuments(),
      Equipment.countDocuments({ status: 'Available' }),
      Document.countDocuments(),
      Incident.countDocuments(),
      Incident.countDocuments({ severity: 'Critical' }),
      Project.find().sort({ createdAt: -1 }).limit(5),
      Document.find().populate('project', 'name').sort({ createdAt: -1 }).limit(5),
    ]);

    const projectStatusData = [
      { name: 'Planning', value: planningProjects, color: '#F59E0B' },
      { name: 'In Progress', value: activeProjects, color: '#3B82F6' },
      { name: 'Completed', value: completedProjects, color: '#10B981' },
      { name: 'Suspended', value: suspendedProjects, color: '#EF4444' },
    ];

    const equipmentStatusData = await Equipment.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    res.json({
      success: true,
      data: {
        stats: {
          totalProjects,
          activeProjects,
          completedProjects,
          totalEmployees,
          activeEmployees,
          totalContractors,
          totalEquipment,
          availableEquipment,
          totalDocuments,
          totalIncidents,
          criticalIncidents,
        },
        projectStatusData,
        equipmentStatusData,
        recentProjects,
        recentDocuments,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
