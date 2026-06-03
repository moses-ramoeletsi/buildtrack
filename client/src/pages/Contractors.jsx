import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, HardHat, Phone, Mail, Building } from 'lucide-react';
import toast from 'react-hot-toast';
import { contractorsApi } from '../services/api';
import { Modal, ConfirmDialog, LoadingState, EmptyState, SearchBar, FormField, Pagination } from '../components/ui';

const EMPTY_FORM = { companyName: '', registrationNumber: '', contactPerson: '', phone: '', email: '', address: '', specialization: '' };

export default function Contractors() {
  const [contractors, setContractors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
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
    try { const res = await contractorsApi.getAll({ search }); setContractors(res.data.data); }
    catch (e) { toast.error(e.message); } finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, [search]);

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      if (editing) { await contractorsApi.update(editing._id, form); toast.success('Contractor updated'); }
      else { await contractorsApi.create(form); toast.success('Contractor added'); }
      setModalOpen(false); fetch();
    } catch (err) { toast.error(err.message); } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    try { await contractorsApi.delete(deleting._id); toast.success('Contractor deleted'); setConfirmOpen(false); fetch(); }
    catch (e) { toast.error(e.message); }
  };

  const paged = contractors.slice((page-1)*PER_PAGE, page*PER_PAGE);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Contractors</h1>
          <p className="text-slate-500 text-sm mt-1">{contractors.length} registered contractors</p>
        </div>
        <button onClick={() => { setEditing(null); setForm(EMPTY_FORM); setModalOpen(true); }} className="btn-primary"><Plus size={16} />Add Contractor</button>
      </div>

      <SearchBar value={search} onChange={setSearch} placeholder="Search contractors..." />

      <div className="card overflow-hidden">
        {loading ? <LoadingState /> : paged.length === 0 ? (
          <EmptyState icon={HardHat} title="No Contractors Found" />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b border-slate-800/60 bg-slate-900/50">
                  <tr>{['Company', 'Registration', 'Contact Person', 'Contact', 'Specialization', 'Actions'].map(h => <th key={h} className="table-header">{h}</th>)}</tr>
                </thead>
                <tbody>
                  {paged.map(c => (
                    <tr key={c._id} className="table-row">
                      <td className="table-cell">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 bg-slate-800 rounded-lg flex items-center justify-center">
                            <Building size={14} className="text-slate-500" />
                          </div>
                          <div className="font-medium text-slate-200">{c.companyName}</div>
                        </div>
                      </td>
                      <td className="table-cell text-slate-500 font-mono text-xs">{c.registrationNumber || '—'}</td>
                      <td className="table-cell text-slate-300">{c.contactPerson}</td>
                      <td className="table-cell">
                        <div className="space-y-0.5">
                          {c.phone && <div className="flex items-center gap-1 text-xs text-slate-400"><Phone size={10} />{c.phone}</div>}
                          {c.email && <div className="flex items-center gap-1 text-xs text-slate-500"><Mail size={10} />{c.email}</div>}
                        </div>
                      </td>
                      <td className="table-cell">
                        {c.specialization && (
                          <span className="bg-purple-500/20 text-purple-400 border border-purple-500/30 text-xs px-2 py-0.5 rounded-full">{c.specialization}</span>
                        )}
                      </td>
                      <td className="table-cell">
                        <div className="flex gap-2">
                          <button onClick={() => { setEditing(c); setForm(c); setModalOpen(true); }} className="p-1.5 text-slate-500 hover:text-blue-400 hover:bg-blue-400/10 rounded transition-colors"><Edit2 size={14} /></button>
                          <button onClick={() => { setDeleting(c); setConfirmOpen(true); }} className="p-1.5 text-slate-500 hover:text-red-400 hover:bg-red-400/10 rounded transition-colors"><Trash2 size={14} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination page={page} total={contractors.length} perPage={PER_PAGE} onPage={setPage} />
          </>
        )}
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Contractor' : 'Add Contractor'}>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Company Name" required>
              <input className="input-field" value={form.companyName} onChange={e => setForm({...form, companyName: e.target.value})} required />
            </FormField>
            <FormField label="Registration Number">
              <input className="input-field" value={form.registrationNumber} onChange={e => setForm({...form, registrationNumber: e.target.value})} />
            </FormField>
            <FormField label="Contact Person" required>
              <input className="input-field" value={form.contactPerson} onChange={e => setForm({...form, contactPerson: e.target.value})} required />
            </FormField>
            <FormField label="Specialization">
              <input className="input-field" value={form.specialization} onChange={e => setForm({...form, specialization: e.target.value})} />
            </FormField>
            <FormField label="Phone">
              <input className="input-field" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} />
            </FormField>
            <FormField label="Email">
              <input type="email" className="input-field" value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
            </FormField>
          </div>
          <FormField label="Physical Address">
            <input className="input-field" value={form.address} onChange={e => setForm({...form, address: e.target.value})} />
          </FormField>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary flex-1 justify-center">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1 justify-center">{saving ? 'Saving...' : editing ? 'Update' : 'Add Contractor'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog isOpen={confirmOpen} onClose={() => setConfirmOpen(false)} onConfirm={handleDelete}
        message={`Delete contractor "${deleting?.companyName}"?`} />
    </div>
  );
}
