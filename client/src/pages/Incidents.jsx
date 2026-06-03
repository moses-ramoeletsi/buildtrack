import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, AlertTriangle, MapPin, Calendar } from 'lucide-react';
import toast from 'react-hot-toast';
import { incidentsApi, projectsApi } from '../services/api';
import { Modal, ConfirmDialog, StatusBadge, LoadingState, EmptyState, SearchBar, FormField, Pagination } from '../components/ui';
import { formatDate, generateId } from '../utils/helpers';

const SEVERITIES = ['Low', 'Medium', 'High', 'Critical'];
const EMPTY_FORM = { incidentId: '', project: '', date: '', location: '', description: '', severity: 'Low', actionTaken: '', reportedBy: '' };

const SEVERITY_BG = {
  Low: 'border-l-emerald-500',
  Medium: 'border-l-amber-500',
  High: 'border-l-orange-500',
  Critical: 'border-l-red-500',
};

export default function Incidents() {
  const [incidents, setIncidents] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [severityFilter, setSeverityFilter] = useState('All');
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
      const [iRes, pRes] = await Promise.all([
        incidentsApi.getAll({ search, severity: severityFilter }),
        projectsApi.getAll(),
      ]);
      setIncidents(iRes.data.data);
      setProjects(pRes.data.data);
    } catch (e) { toast.error(e.message); } finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, [search, severityFilter]);

  const openAdd = () => {
    setEditing(null);
    setForm({ ...EMPTY_FORM, incidentId: generateId('INC'), date: new Date().toISOString().slice(0, 10) });
    setModalOpen(true);
  };

  const openEdit = (inc) => {
    setEditing(inc);
    setForm({ ...inc, project: inc.project?._id || '', date: inc.date?.slice(0, 10) || '' });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      if (editing) { await incidentsApi.update(editing._id, form); toast.success('Incident updated'); }
      else { await incidentsApi.create(form); toast.success('Incident recorded'); }
      setModalOpen(false); fetch();
    } catch (err) { toast.error(err.message); } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    try { await incidentsApi.delete(deleting._id); toast.success('Incident deleted'); setConfirmOpen(false); fetch(); }
    catch (e) { toast.error(e.message); }
  };

  // Stats
  const stats = SEVERITIES.reduce((acc, s) => ({ ...acc, [s]: incidents.filter(i => i.severity === s).length }), {});

  const paged = incidents.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Incidents</h1>
          <p className="text-slate-500 text-sm mt-1">{incidents.length} total incidents recorded</p>
        </div>
        <button onClick={openAdd} className="btn-primary"><Plus size={16} />Record Incident</button>
      </div>

      {/* Severity Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {SEVERITIES.map(s => {
          const colors = { Low: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400', Medium: 'bg-amber-500/10 border-amber-500/30 text-amber-400', High: 'bg-orange-500/10 border-orange-500/30 text-orange-400', Critical: 'bg-red-500/10 border-red-500/30 text-red-400' };
          return (
            <div key={s} className={`border rounded-xl p-4 ${colors[s]}`}>
              <div className="font-display text-2xl font-bold">{stats[s] || 0}</div>
              <div className="text-xs mt-0.5 opacity-80">{s} Severity</div>
            </div>
          );
        })}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <SearchBar value={search} onChange={setSearch} placeholder="Search incidents..." />
        <div className="flex gap-2 flex-wrap">
          {['All', ...SEVERITIES].map(s => (
            <button key={s} onClick={() => setSeverityFilter(s)}
              className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors ${severityFilter === s ? 'bg-brand-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}>{s}</button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        {loading ? <LoadingState /> : paged.length === 0 ? (
          <EmptyState icon={AlertTriangle} title="No Incidents Found" description="Record your first incident" action={<button onClick={openAdd} className="btn-primary"><Plus size={16} />Record</button>} />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b border-slate-800/60 bg-slate-900/50">
                  <tr>{['Incident ID', 'Project', 'Date', 'Location', 'Description', 'Severity', 'Action Taken', 'Actions'].map(h => <th key={h} className="table-header">{h}</th>)}</tr>
                </thead>
                <tbody>
                  {paged.map(inc => (
                    <tr key={inc._id} className={`table-row border-l-2 ${SEVERITY_BG[inc.severity]}`}>
                      <td className="table-cell">
                        <span className="font-mono text-xs text-slate-400">{inc.incidentId}</span>
                      </td>
                      <td className="table-cell text-slate-300 text-sm">{inc.project?.name || '—'}</td>
                      <td className="table-cell">
                        <div className="flex items-center gap-1 text-xs text-slate-400"><Calendar size={11} />{formatDate(inc.date)}</div>
                      </td>
                      <td className="table-cell">
                        <div className="flex items-center gap-1 text-xs text-slate-400"><MapPin size={11} />{inc.location}</div>
                      </td>
                      <td className="table-cell">
                        <div className="text-sm text-slate-300 max-w-xs truncate">{inc.description}</div>
                      </td>
                      <td className="table-cell"><StatusBadge status={inc.severity} /></td>
                      <td className="table-cell">
                        <div className="text-xs text-slate-500 max-w-xs truncate">{inc.actionTaken || '—'}</div>
                      </td>
                      <td className="table-cell">
                        <div className="flex gap-2">
                          <button onClick={() => openEdit(inc)} className="p-1.5 text-slate-500 hover:text-blue-400 hover:bg-blue-400/10 rounded transition-colors"><Edit2 size={14} /></button>
                          <button onClick={() => { setDeleting(inc); setConfirmOpen(true); }} className="p-1.5 text-slate-500 hover:text-red-400 hover:bg-red-400/10 rounded transition-colors"><Trash2 size={14} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination page={page} total={incidents.length} perPage={PER_PAGE} onPage={setPage} />
          </>
        )}
      </div>

      {/* Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Incident' : 'Record Incident'} size="lg">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Incident ID" required>
              <input className="input-field font-mono" value={form.incidentId} onChange={e => setForm({ ...form, incidentId: e.target.value })} required />
            </FormField>
            <FormField label="Project" required>
              <select className="select-field" value={form.project} onChange={e => setForm({ ...form, project: e.target.value })} required>
                <option value="">Select Project</option>
                {projects.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
              </select>
            </FormField>
            <FormField label="Date" required>
              <input type="date" className="input-field" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} required />
            </FormField>
            <FormField label="Severity" required>
              <select className="select-field" value={form.severity} onChange={e => setForm({ ...form, severity: e.target.value })}>
                {SEVERITIES.map(s => <option key={s}>{s}</option>)}
              </select>
            </FormField>
            <FormField label="Location" required>
              <input className="input-field" value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} required />
            </FormField>
            <FormField label="Reported By">
              <input className="input-field" value={form.reportedBy} onChange={e => setForm({ ...form, reportedBy: e.target.value })} />
            </FormField>
          </div>
          <FormField label="Description" required>
            <textarea className="input-field" rows={3} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} required placeholder="Describe what happened..." />
          </FormField>
          <FormField label="Action Taken">
            <textarea className="input-field" rows={2} value={form.actionTaken} onChange={e => setForm({ ...form, actionTaken: e.target.value })} placeholder="Steps taken to address the incident..." />
          </FormField>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary flex-1 justify-center">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1 justify-center">{saving ? 'Saving...' : editing ? 'Update' : 'Record Incident'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog isOpen={confirmOpen} onClose={() => setConfirmOpen(false)} onConfirm={handleDelete}
        message={`Delete incident "${deleting?.incidentId}"?`} />
    </div>
  );
}
