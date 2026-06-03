import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Project from '../models/Project.js';
import Employee from '../models/Employee.js';
import Contractor from '../models/Contractor.js';
import Equipment from '../models/Equipment.js';
import Incident from '../models/Incident.js';

dotenv.config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/buildtrack');
    console.log('Connected to MongoDB');

    await Promise.all([
      Project.deleteMany(),
      Employee.deleteMany(),
      Contractor.deleteMany(),
      Equipment.deleteMany(),
      Incident.deleteMany(),
    ]);

    const projects = await Project.insertMany([
      { name: 'Maseru City Tower', clientName: 'Lesotho Dev Corp', location: 'Maseru CBD', startDate: new Date('2024-01-15'), endDate: new Date('2025-06-30'), budget: 5200000, status: 'In Progress', description: 'Multi-story commercial tower in the CBD' },
      { name: 'Highland Water Bridge', clientName: 'LHDA', location: 'Katse', startDate: new Date('2024-03-01'), endDate: new Date('2025-12-31'), budget: 12800000, status: 'In Progress', description: 'Bridge construction over Katse reservoir' },
      { name: 'National Stadium Renovation', clientName: 'Lesotho Sports Council', location: 'Maseru', startDate: new Date('2023-08-01'), endDate: new Date('2024-12-31'), budget: 3100000, status: 'Completed', description: 'Renovation of the national stadium' },
      { name: 'Solar Plant Phase 1', clientName: 'Lesotho Energy Corp', location: 'Mohale\'s Hoek', startDate: new Date('2024-06-01'), endDate: new Date('2026-01-01'), budget: 8700000, status: 'Planning', description: 'Utility-scale solar plant installation' },
      { name: 'Road Expansion A1', clientName: 'Ministry of Roads', location: 'Leribe', startDate: new Date('2024-02-01'), endDate: new Date('2024-11-30'), budget: 2400000, status: 'Suspended', description: 'A1 highway expansion project' },
    ]);

    await Employee.insertMany([
      { employeeId: 'EMP001', fullName: 'Thabo Mokoena', nationalId: 'L980001', phone: '+26622100001', email: 'thabo@buildtrack.co.ls', position: 'Site Manager', department: 'Operations', dateHired: new Date('2020-01-10'), contractType: 'Permanent', status: 'Active' },
      { employeeId: 'EMP002', fullName: 'Palesa Ntšekhe', nationalId: 'L950002', phone: '+26622100002', email: 'palesa@buildtrack.co.ls', position: 'Civil Engineer', department: 'Engineering', dateHired: new Date('2019-06-01'), contractType: 'Permanent', status: 'Active' },
      { employeeId: 'EMP003', fullName: 'Mpho Letsie', nationalId: 'L870003', phone: '+26622100003', email: 'mpho@buildtrack.co.ls', position: 'Safety Officer', department: 'HSE', dateHired: new Date('2021-03-15'), contractType: 'Permanent', status: 'Active' },
      { employeeId: 'EMP004', fullName: 'Lerato Mohapi', nationalId: 'L920004', phone: '+26622100004', email: 'lerato@buildtrack.co.ls', position: 'Quantity Surveyor', department: 'Finance', dateHired: new Date('2022-07-01'), contractType: 'Contract', status: 'Active' },
      { employeeId: 'EMP005', fullName: 'Sello Khotle', nationalId: 'L750005', phone: '+26622100005', email: 'sello@buildtrack.co.ls', position: 'Foreman', department: 'Operations', dateHired: new Date('2018-11-01'), contractType: 'Permanent', status: 'Inactive' },
    ]);

    await Contractor.insertMany([
      { companyName: 'Basotho Builders Ltd', registrationNumber: 'BB/2018/001', contactPerson: 'Retšelisitsoe Tau', phone: '+26622200001', email: 'info@basothobuilders.co.ls', specialization: 'Civil Works' },
      { companyName: 'Highlands Construction Co', registrationNumber: 'HC/2019/002', contactPerson: 'Neo Ramokoena', phone: '+26622200002', email: 'neo@highlands.co.ls', specialization: 'Steel Structures' },
      { companyName: 'Maseru Electrical Services', registrationNumber: 'MES/2020/003', contactPerson: 'Tšepo Nthabi', phone: '+26622200003', email: 'info@maseruelec.co.ls', specialization: 'Electrical Installation' },
    ]);

    await Equipment.insertMany([
      { name: 'Caterpillar Excavator 320', code: 'EQP001', category: 'Earthmoving', purchaseDate: new Date('2022-03-01'), assignedProject: projects[0]._id, condition: 'Good', status: 'In Use', maintenanceDate: new Date('2024-09-01') },
      { name: 'Liebherr Tower Crane', code: 'EQP002', category: 'Lifting', purchaseDate: new Date('2021-07-15'), assignedProject: projects[0]._id, condition: 'Good', status: 'In Use', maintenanceDate: new Date('2024-08-01') },
      { name: 'Concrete Mixer 3m³', code: 'EQP003', category: 'Concrete', purchaseDate: new Date('2020-05-20'), condition: 'Fair', status: 'Available', maintenanceDate: new Date('2024-10-01') },
      { name: 'Bobcat Skid Steer', code: 'EQP004', category: 'Earthmoving', purchaseDate: new Date('2023-01-10'), condition: 'Excellent', status: 'Maintenance', maintenanceDate: new Date('2024-07-15') },
      { name: 'Volvo Dump Truck', code: 'EQP005', category: 'Transport', purchaseDate: new Date('2021-11-01'), condition: 'Good', status: 'Available' },
    ]);

    await Incident.insertMany([
      { incidentId: 'INC2024001', project: projects[0]._id, date: new Date('2024-05-10'), location: 'Level 3 scaffolding', description: 'Worker slipped on wet scaffold, minor bruising', severity: 'Low', actionTaken: 'First aid given, anti-slip mats installed', reportedBy: 'Mpho Letsie' },
      { incidentId: 'INC2024002', project: projects[1]._id, date: new Date('2024-06-02'), location: 'Bridge pier 4', description: 'Equipment failure caused near miss on pier 4 during concrete pour', severity: 'High', actionTaken: 'Works halted, equipment inspected, procedure reviewed', reportedBy: 'Thabo Mokoena' },
      { incidentId: 'INC2024003', project: projects[0]._id, date: new Date('2024-06-15'), location: 'Ground floor', description: 'Minor electrical spark from temporary panel', severity: 'Medium', actionTaken: 'Panel replaced, electrical contractor notified', reportedBy: 'Sello Khotle' },
    ]);

    console.log('✅ Seed data inserted successfully');
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seedData();
