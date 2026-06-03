import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Users, User, Phone, Mail } from 'lucide-react';
import toast from 'react-hot-toast';
import { employeesApi, fileUrl } from '../services/api';
import { Modal, ConfirmDialog, StatusBadge, LoadingState, EmptyState, SearchBar, FormField, Pagination } from '../components/ui';
import { formatDate, generateId } from '../utils/helpers';

const CONTRACT_TYPES = ['Permanent', 'Contract', 'Part-Time', 'Casual'];
const DEPARTMENTS = ['Operations', 'Engineering', 'HSE', 'Finance', 'Administration', 'IT', 'HR'];
const EMPTY_FORM = { employeeId: '', fullName: '', nationalId: '', phone: '', email: '', address: '', position: '', department: '', dateHired: '', contractType: 'Permanent', status: 'Active' };

export default function Employees() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [profileFile, setProfileFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [page, setPage] = useState(1);
  const PER_PAGE = 10;

  const fetch = async () => {
    setLoading(true);
    try {
      const res = await employeesApi.getAll({ search, status: statusFilter });
      setEmployees(res.data.data);
    } catch (e) { toast.error(e.message); } finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, [search, statusFilter]);

  const openAdd = () => { setEditing(null); setForm({...EMPTY_FORM, employeeId: generateId('EMP')}); setProfileFile(null); setModalOpen(true); };
  const openEdit = (emp) => { setEditing(emp); setForm({...emp, dateHired: emp.dateHired?.slice(0,10) || ''}); setProfileFile(null); setModalOpen(true); };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => { if (v !== undefined && v !== null) fd.append(k, v); });
      if (profileFile) fd.append('profilePicture', profileFile);
      if (editing) { await employeesApi.update(editing._id, fd); toast.success('Employee updated'); }
      else { await employeesApi.create(fd); toast.success('Employee added'); }
      setModalOpen(false); fetch();
    } catch (err) { toast.error(err.message); } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    try { await employeesApi.delete(deleting._id); toast.success('Employee deleted'); setConfirmOpen(false); fetch(); }
    catch (e) { toast.error(e.message); }
  };

  const paged = employees.slice((page-1)*PER_PAGE, page*PER_PAGE);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Employees</h1>
          <p className="text-slate-500 text-sm mt-1">{employees.length} employees</p>
        </div>
        <button onClick={openAdd} className="btn-primary"><Plus size={16} />Add Employee</button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <SearchBar value={search} onChange={setSearch} placeholder="Search employees..." />
        {['All', 'Active', 'Inactive'].map(s => (
          <button key={s} onClick={() => setStatusFilter(s)}
            className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors ${statusFilter === s ? 'bg-brand-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}>{s}</button>
        ))}
      </div>

      <div className="card overflow-hidden">
        {loading ? <LoadingState /> : paged.length === 0 ? (
          <EmptyState icon={Users} title="No Employees Found" action={<button onClick={openAdd} className="btn-primary"><Plus size={16}/>Add Employee</button>} />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b border-slate-800/60 bg-slate-900/50">
                  <tr>{['Employee', 'Position', 'Department', 'Contact', 'Contract', 'Date Hired', 'Status', 'Actions'].map(h => <th key={h} className="table-header">{h}</th>)}</tr>
                </thead>
                <tbody>
                  {paged.map(emp => (
                    <tr key={emp._id} className="table-row">
                      <td className="table-cell">
                        <div className="flex items-center gap-3">
                          {emp.profilePicture ? (
                            <img src={fileUrl(emp.profilePicture)} alt={emp.fullName} className="w-9 h-9 rounded-lg object-cover" />
                          ) : (
                            <div className="w-9 h-9 bg-slate-700 rounded-lg flex items-center justify-center">
                              <User size={16} className="text-slate-500" />
                            </div>
                          )}
                          <div>
                            <div className="font-medium text-slate-200 text-sm">{emp.fullName}</div>
                            <div className="text-xs text-slate-500 font-mono">{emp.employeeId}</div>
                          </div>
                        </div>
                      </td>
                      <td className="table-cell text-slate-300">{emp.position}</td>
                      <td className="table-cell text-slate-400">{emp.department}</td>
                      <td className="table-cell">
                        <div className="space-y-0.5">
                          {emp.phone && <div className="flex items-center gap-1 text-xs text-slate-400"><Phone size={10} />{emp.phone}</div>}
                          {emp.email && <div className="flex items-center gap-1 text-xs text-slate-500"><Mail size={10} />{emp.email}</div>}
                        </div>
                      </td>
                      <td className="table-cell text-slate-400 text-xs">{emp.contractType}</td>
                      <td className="table-cell text-slate-500 text-xs">{formatDate(emp.dateHired)}</td>
                      <td className="table-cell"><StatusBadge status={emp.status} /></td>
                      <td className="table-cell">
                        <div className="flex gap-2">
                          <button onClick={() => openEdit(emp)} className="p-1.5 text-slate-500 hover:text-blue-400 hover:bg-blue-400/10 rounded transition-colors"><Edit2 size={14} /></button>
                          <button onClick={() => { setDeleting(emp); setConfirmOpen(true); }} className="p-1.5 text-slate-500 hover:text-red-400 hover:bg-red-400/10 rounded transition-colors"><Trash2 size={14} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination page={page} total={employees.length} perPage={PER_PAGE} onPage={setPage} />
          </>
        )}
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Employee' : 'Add Employee'}>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Employee ID" required>
              <input className="input-field font-mono" value={form.employeeId} onChange={e => setForm({...form, employeeId: e.target.value})} required />
            </FormField>
            <FormField label="Full Name" required>
              <input className="input-field" value={form.fullName} onChange={e => setForm({...form, fullName: e.target.value})} required />
            </FormField>
            <FormField label="National ID">
              <input className="input-field" value={form.nationalId} onChange={e => setForm({...form, nationalId: e.target.value})} />
            </FormField>
            <FormField label="Phone">
              <input className="input-field" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} />
            </FormField>
            <FormField label="Email">
              <input type="email" className="input-field" value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
            </FormField>
            <FormField label="Position" required>
              <input className="input-field" value={form.position} onChange={e => setForm({...form, position: e.target.value})} required />
            </FormField>
            <FormField label="Department">
              <select className="select-field" value={form.department} onChange={e => setForm({...form, department: e.target.value})}>
                <option value="">Select Department</option>
                {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
              </select>
            </FormField>
            <FormField label="Date Hired">
              <input type="date" className="input-field" value={form.dateHired} onChange={e => setForm({...form, dateHired: e.target.value})} />
            </FormField>
            <FormField label="Contract Type">
              <select className="select-field" value={form.contractType} onChange={e => setForm({...form, contractType: e.target.value})}>
                {CONTRACT_TYPES.map(c => <option key={c}>{c}</option>)}
              </select>
            </FormField>
            <FormField label="Status">
              <select className="select-field" value={form.status} onChange={e => setForm({...form, status: e.target.value})}>
                <option>Active</option><option>Inactive</option>
              </select>
            </FormField>
          </div>
          <FormField label="Address">
            <input className="input-field" value={form.address} onChange={e => setForm({...form, address: e.target.value})} />
          </FormField>
          <FormField label="Profile Picture">
            <input type="file" accept="image/*" onChange={e => setProfileFile(e.target.files[0])} className="input-field file:mr-3 file:py-1 file:px-3 file:rounded file:border-0 file:bg-slate-700 file:text-slate-300 file:text-xs cursor-pointer" />
          </FormField>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary flex-1 justify-center">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1 justify-center">{saving ? 'Saving...' : editing ? 'Update' : 'Add Employee'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog isOpen={confirmOpen} onClose={() => setConfirmOpen(false)} onConfirm={handleDelete}
        message={`Delete employee "${deleting?.fullName}"?`} />
    </div>
  );
}
