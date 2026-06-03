import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Wrench, QrCode, Calendar, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { equipmentApi, projectsApi } from '../services/api';
import { Modal, ConfirmDialog, StatusBadge, LoadingState, EmptyState, SearchBar, FormField, Pagination } from '../components/ui';
import { formatDate } from '../utils/helpers';

const CATEGORIES = ['Earthmoving', 'Lifting', 'Concrete', 'Transport', 'Power Tools', 'Surveying', 'Safety', 'Other'];
const CONDITIONS = ['Excellent', 'Good', 'Fair', 'Poor'];
const STATUSES = ['Available', 'In Use', 'Maintenance', 'Damaged'];
const EMPTY_FORM = { name: '', code: '', category: '', purchaseDate: '', assignedProject: '', condition: 'Good', status: 'Available', maintenanceDate: '' };

export default function Equipment() {
  const [equipment, setEquipment] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [qrModal, setQrModal] = useState(null);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [page, setPage] = useState(1);
  const PER_PAGE = 10;

  const fetch = async () => {
    setLoading(true);
    try {
      const [eqRes, prRes] = await Promise.all([equipmentApi.getAll({ search, status: statusFilter }), projectsApi.getAll()]);
      setEquipment(eqRes.data.data);
      setProjects(prRes.data.data);
    } catch (e) { toast.error(e.message); } finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, [search, statusFilter]);

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      if (editing) { await equipmentApi.update(editing._id, form); toast.success('Equipment updated'); }
      else { await equipmentApi.create(form); toast.success('Equipment added'); }
      setModalOpen(false); fetch();
    } catch (err) { toast.error(err.message); } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    try { await equipmentApi.delete(deleting._id); toast.success('Equipment deleted'); setConfirmOpen(false); fetch(); }
    catch (e) { toast.error(e.message); }
  };

  // Check maintenance reminders
  const maintenanceDue = equipment.filter(eq => {
    if (!eq.maintenanceDate) return false;
    const days = (new Date(eq.maintenanceDate) - new Date()) / (1000*60*60*24);
    return days <= 7 && days >= 0;
  });

  const paged = equipment.slice((page-1)*PER_PAGE, page*PER_PAGE);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Equipment</h1>
          <p className="text-slate-500 text-sm mt-1">{equipment.length} equipment items</p>
        </div>
        <button onClick={() => { setEditing(null); setForm(EMPTY_FORM); setModalOpen(true); }} className="btn-primary"><Plus size={16} />Add Equipment</button>
      </div>

      {/* Maintenance Alert */}
      {maintenanceDue.length > 0 && (
        <div className="flex items-center gap-3 bg-amber-500/10 border border-amber-500/30 rounded-xl px-4 py-3">
          <AlertCircle size={16} className="text-amber-400 flex-shrink-0" />
          <p className="text-amber-300 text-sm"><span className="font-semibold">{maintenanceDue.length} item(s)</span> have maintenance due within 7 days: {maintenanceDue.map(e => e.name).join(', ')}</p>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3">
        <SearchBar value={search} onChange={setSearch} placeholder="Search equipment..." />
        <div className="flex gap-2 flex-wrap">
          {['All', ...STATUSES].map(s => (
            <button key={s} onClick={() => setStatusFilter(s)}
              className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors ${statusFilter === s ? 'bg-brand-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}>{s}</button>
          ))}
        </div>
      </div>

      <div className="card overflow-hidden">
        {loading ? <LoadingState /> : paged.length === 0 ? (
          <EmptyState icon={Wrench} title="No Equipment Found" />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b border-slate-800/60 bg-slate-900/50">
                  <tr>{['Equipment', 'Code', 'Category', 'Condition', 'Assigned Project', 'Maintenance', 'Status', 'Actions'].map(h => <th key={h} className="table-header">{h}</th>)}</tr>
                </thead>
                <tbody>
                  {paged.map(eq => (
                    <tr key={eq._id} className="table-row">
                      <td className="table-cell">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 bg-slate-800 rounded-lg flex items-center justify-center">
                            <Wrench size={14} className="text-slate-500" />
                          </div>
                          <span className="font-medium text-slate-200">{eq.name}</span>
                        </div>
                      </td>
                      <td className="table-cell text-slate-500 font-mono text-xs">{eq.code}</td>
                      <td className="table-cell text-slate-400 text-xs">{eq.category}</td>
                      <td className="table-cell text-slate-400 text-xs">{eq.condition}</td>
                      <td className="table-cell text-slate-400 text-xs">{eq.assignedProject?.name || '—'}</td>
                      <td className="table-cell">
                        {eq.maintenanceDate ? (
                          <div className="flex items-center gap-1 text-xs text-slate-400">
                            <Calendar size={11} />
                            {formatDate(eq.maintenanceDate)}
                          </div>
                        ) : '—'}
                      </td>
                      <td className="table-cell"><StatusBadge status={eq.status} /></td>
                      <td className="table-cell">
                        <div className="flex gap-1">
                          {eq.qrCode && (
                            <button onClick={() => setQrModal(eq)} className="p-1.5 text-slate-500 hover:text-purple-400 hover:bg-purple-400/10 rounded transition-colors" title="View QR Code"><QrCode size={14} /></button>
                          )}
                          <button onClick={() => { setEditing(eq); setForm({...eq, purchaseDate: eq.purchaseDate?.slice(0,10)||'', maintenanceDate: eq.maintenanceDate?.slice(0,10)||'', assignedProject: eq.assignedProject?._id||''}); setModalOpen(true); }} className="p-1.5 text-slate-500 hover:text-blue-400 hover:bg-blue-400/10 rounded transition-colors"><Edit2 size={14} /></button>
                          <button onClick={() => { setDeleting(eq); setConfirmOpen(true); }} className="p-1.5 text-slate-500 hover:text-red-400 hover:bg-red-400/10 rounded transition-colors"><Trash2 size={14} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination page={page} total={equipment.length} perPage={PER_PAGE} onPage={setPage} />
          </>
        )}
      </div>

      {/* QR Code Modal */}
      {qrModal && (
        <div className="modal-overlay" onClick={() => setQrModal(null)}>
          <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 text-center max-w-xs w-full animate-fade-in">
            <h3 className="font-display text-lg font-bold text-white uppercase mb-4">{qrModal.name}</h3>
            <div className="bg-white p-3 rounded-xl inline-block mb-4">
              <img src={qrModal.qrCode} alt="QR Code" className="w-40 h-40" />
            </div>
            <div className="text-slate-500 text-xs font-mono mb-4">{qrModal.code}</div>
            <button onClick={() => setQrModal(null)} className="btn-secondary w-full justify-center">Close</button>
          </div>
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Equipment' : 'Add Equipment'}>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Equipment Name" required>
              <input className="input-field" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
            </FormField>
            <FormField label="Equipment Code" required>
              <input className="input-field font-mono" value={form.code} onChange={e => setForm({...form, code: e.target.value})} required />
            </FormField>
            <FormField label="Category" required>
              <select className="select-field" value={form.category} onChange={e => setForm({...form, category: e.target.value})} required>
                <option value="">Select Category</option>
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </FormField>
            <FormField label="Status">
              <select className="select-field" value={form.status} onChange={e => setForm({...form, status: e.target.value})}>
                {STATUSES.map(s => <option key={s}>{s}</option>)}
              </select>
            </FormField>
            <FormField label="Condition">
              <select className="select-field" value={form.condition} onChange={e => setForm({...form, condition: e.target.value})}>
                {CONDITIONS.map(c => <option key={c}>{c}</option>)}
              </select>
            </FormField>
            <FormField label="Assigned Project">
              <select className="select-field" value={form.assignedProject} onChange={e => setForm({...form, assignedProject: e.target.value})}>
                <option value="">No Project</option>
                {projects.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
              </select>
            </FormField>
            <FormField label="Purchase Date">
              <input type="date" className="input-field" value={form.purchaseDate} onChange={e => setForm({...form, purchaseDate: e.target.value})} />
            </FormField>
            <FormField label="Next Maintenance Date">
              <input type="date" className="input-field" value={form.maintenanceDate} onChange={e => setForm({...form, maintenanceDate: e.target.value})} />
            </FormField>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary flex-1 justify-center">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1 justify-center">{saving ? 'Saving...' : editing ? 'Update' : 'Add Equipment'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog isOpen={confirmOpen} onClose={() => setConfirmOpen(false)} onConfirm={handleDelete}
        message={`Delete "${deleting?.name}"?`} />
    </div>
  );
}
