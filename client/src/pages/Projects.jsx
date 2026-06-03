import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, FolderKanban, Calendar, MapPin, DollarSign } from 'lucide-react';
import toast from 'react-hot-toast';
import { projectsApi } from '../services/api';
import { Modal, ConfirmDialog, StatusBadge, LoadingState, EmptyState, SearchBar, FormField, Pagination } from '../components/ui';
import { formatDate, formatCurrency } from '../utils/helpers';

const STATUS_OPTIONS = ['Planning', 'In Progress', 'Completed', 'Suspended'];
const EMPTY_FORM = { name: '', clientName: '', location: '', startDate: '', endDate: '', budget: '', status: 'Planning', description: '' };

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [page, setPage] = useState(1);
  const PER_PAGE = 10;

  const fetch = async () => {
    setLoading(true);
    try {
      const res = await projectsApi.getAll({ search, status: statusFilter });
      setProjects(res.data.data);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetch(); }, [search, statusFilter]);

  const openAdd = () => { setEditing(null); setForm(EMPTY_FORM); setModalOpen(true); };
  const openEdit = (p) => { setEditing(p); setForm({ ...p, startDate: p.startDate?.slice(0,10), endDate: p.endDate?.slice(0,10) || '' }); setModalOpen(true); };
  const openDelete = (p) => { setDeleting(p); setConfirmOpen(true); };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await projectsApi.update(editing._id, form);
        toast.success('Project updated');
      } else {
        await projectsApi.create(form);
        toast.success('Project created');
      }
      setModalOpen(false);
      fetch();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await projectsApi.delete(deleting._id);
      toast.success('Project deleted');
      setConfirmOpen(false);
      fetch();
    } catch (e) {
      toast.error(e.message);
    }
  };

  const paged = projects.slice((page-1)*PER_PAGE, page*PER_PAGE);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Projects</h1>
          <p className="text-slate-500 text-sm mt-1">{projects.length} total projects</p>
        </div>
        <button onClick={openAdd} className="btn-primary"><Plus size={16} />New Project</button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <SearchBar value={search} onChange={setSearch} placeholder="Search projects..." />
        <div className="flex gap-2 flex-wrap">
          {['All', ...STATUS_OPTIONS].map(s => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors ${statusFilter === s ? 'bg-brand-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-slate-200'}`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        {loading ? <LoadingState /> : paged.length === 0 ? (
          <EmptyState icon={FolderKanban} title="No Projects Found" description="Add your first project to get started" action={<button onClick={openAdd} className="btn-primary"><Plus size={16}/>New Project</button>} />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b border-slate-800/60 bg-slate-900/50">
                  <tr>
                    {['Project', 'Client', 'Location', 'Start Date', 'Budget', 'Status', 'Actions'].map(h => (
                      <th key={h} className="table-header">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {paged.map(p => (
                    <tr key={p._id} className="table-row">
                      <td className="table-cell">
                        <div className="font-medium text-slate-200">{p.name}</div>
                        {p.description && <div className="text-xs text-slate-600 truncate max-w-xs">{p.description}</div>}
                      </td>
                      <td className="table-cell">{p.clientName}</td>
                      <td className="table-cell">
                        <div className="flex items-center gap-1 text-slate-400"><MapPin size={12} />{p.location}</div>
                      </td>
                      <td className="table-cell">
                        <div className="flex items-center gap-1 text-slate-400"><Calendar size={12} />{formatDate(p.startDate)}</div>
                      </td>
                      <td className="table-cell">
                        <div className="flex items-center gap-1 text-slate-300 font-mono text-xs"><DollarSign size={12} />{formatCurrency(p.budget)}</div>
                      </td>
                      <td className="table-cell"><StatusBadge status={p.status} /></td>
                      <td className="table-cell">
                        <div className="flex items-center gap-2">
                          <button onClick={() => openEdit(p)} className="p-1.5 text-slate-500 hover:text-blue-400 hover:bg-blue-400/10 rounded transition-colors"><Edit2 size={14} /></button>
                          <button onClick={() => openDelete(p)} className="p-1.5 text-slate-500 hover:text-red-400 hover:bg-red-400/10 rounded transition-colors"><Trash2 size={14} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination page={page} total={projects.length} perPage={PER_PAGE} onPage={setPage} />
          </>
        )}
      </div>

      {/* Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Project' : 'New Project'}>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Project Name" required>
              <input className="input-field" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
            </FormField>
            <FormField label="Client Name" required>
              <input className="input-field" value={form.clientName} onChange={e => setForm({...form, clientName: e.target.value})} required />
            </FormField>
            <FormField label="Location" required>
              <input className="input-field" value={form.location} onChange={e => setForm({...form, location: e.target.value})} required />
            </FormField>
            <FormField label="Status">
              <select className="select-field" value={form.status} onChange={e => setForm({...form, status: e.target.value})}>
                {STATUS_OPTIONS.map(s => <option key={s}>{s}</option>)}
              </select>
            </FormField>
            <FormField label="Start Date" required>
              <input type="date" className="input-field" value={form.startDate} onChange={e => setForm({...form, startDate: e.target.value})} required />
            </FormField>
            <FormField label="End Date">
              <input type="date" className="input-field" value={form.endDate} onChange={e => setForm({...form, endDate: e.target.value})} />
            </FormField>
            <FormField label="Budget (LSL)">
              <input type="number" className="input-field" value={form.budget} onChange={e => setForm({...form, budget: e.target.value})} min="0" />
            </FormField>
          </div>
          <FormField label="Description">
            <textarea className="input-field" rows={3} value={form.description} onChange={e => setForm({...form, description: e.target.value})} />
          </FormField>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary flex-1 justify-center">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1 justify-center">
              {saving ? 'Saving...' : editing ? 'Update Project' : 'Create Project'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog isOpen={confirmOpen} onClose={() => setConfirmOpen(false)} onConfirm={handleDelete}
        message={`Delete project "${deleting?.name}"? This action cannot be undone.`} />
    </div>
  );
}
