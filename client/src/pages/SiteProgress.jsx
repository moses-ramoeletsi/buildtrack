import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, ClipboardList, Users, Camera, ChevronDown, ChevronUp } from 'lucide-react';
import toast from 'react-hot-toast';
import { siteReportsApi, projectsApi, fileUrl } from '../services/api';
import { Modal, ConfirmDialog, LoadingState, EmptyState, FormField, Pagination } from '../components/ui';
import { formatDate } from '../utils/helpers';

const EMPTY_FORM = { project: '', date: '', activitiesCompleted: '', workersPresent: '', challenges: '', nextActivities: '', reportedBy: '' };

export default function SiteProgress() {
  const [reports, setReports] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [photos, setPhotos] = useState([]);
  const [saving, setSaving] = useState(false);
  const [expanded, setExpanded] = useState({});
  const [projectFilter, setProjectFilter] = useState('');
  const [page, setPage] = useState(1);
  const PER_PAGE = 8;

  const fetch = async () => {
    setLoading(true);
    try {
      const [rRes, pRes] = await Promise.all([
        siteReportsApi.getAll(projectFilter ? { project: projectFilter } : {}),
        projectsApi.getAll(),
      ]);
      setReports(rRes.data.data);
      setProjects(pRes.data.data);
    } catch (e) { toast.error(e.message); } finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, [projectFilter]);

  const openAdd = () => {
    setEditing(null);
    setForm({ ...EMPTY_FORM, date: new Date().toISOString().slice(0, 10) });
    setPhotos([]);
    setModalOpen(true);
  };

  const openEdit = (r) => {
    setEditing(r);
    setForm({ ...r, project: r.project?._id || '', date: r.date?.slice(0, 10) || '' });
    setPhotos([]);
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => { if (v !== undefined && v !== null && v !== '') fd.append(k, v); });
      photos.forEach(f => fd.append('photos', f));
      if (editing) { await siteReportsApi.update(editing._id, fd); toast.success('Report updated'); }
      else { await siteReportsApi.create(fd); toast.success('Report created'); }
      setModalOpen(false); fetch();
    } catch (err) { toast.error(err.message); } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    try { await siteReportsApi.delete(deleting._id); toast.success('Report deleted'); setConfirmOpen(false); fetch(); }
    catch (e) { toast.error(e.message); }
  };

  const toggleExpand = (id) => setExpanded(prev => ({ ...prev, [id]: !prev[id] }));

  const paged = reports.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Site Progress</h1>
          <p className="text-slate-500 text-sm mt-1">{reports.length} daily reports</p>
        </div>
        <button onClick={openAdd} className="btn-primary"><Plus size={16} />New Report</button>
      </div>

      {/* Project Filter */}
      <div className="flex items-center gap-3">
        <label className="label mb-0">Filter by Project:</label>
        <select className="select-field max-w-xs" value={projectFilter} onChange={e => setProjectFilter(e.target.value)}>
          <option value="">All Projects</option>
          {projects.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
        </select>
      </div>

      {/* Reports List */}
      {loading ? <LoadingState /> : paged.length === 0 ? (
        <div className="card">
          <EmptyState icon={ClipboardList} title="No Site Reports Found" description="Start logging daily progress reports" action={<button onClick={openAdd} className="btn-primary"><Plus size={16} />New Report</button>} />
        </div>
      ) : (
        <div className="space-y-3">
          {paged.map(report => (
            <div key={report._id} className="card overflow-hidden">
              {/* Header */}
              <div className="flex items-center gap-4 px-5 py-4 cursor-pointer hover:bg-slate-800/20 transition-colors" onClick={() => toggleExpand(report._id)}>
                <div className="w-10 h-10 bg-brand-600/20 border border-brand-600/30 rounded-xl flex items-center justify-center flex-shrink-0">
                  <ClipboardList size={16} className="text-brand-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="font-display font-bold text-white text-sm uppercase tracking-wide">{formatDate(report.date)}</span>
                    <span className="text-slate-500 text-xs">·</span>
                    <span className="text-slate-300 text-sm">{report.project?.name || 'Unknown Project'}</span>
                  </div>
                  <div className="flex items-center gap-4 mt-1">
                    <span className="flex items-center gap-1 text-xs text-slate-500"><Users size={11} />{report.workersPresent || 0} workers</span>
                    {report.photos?.length > 0 && <span className="flex items-center gap-1 text-xs text-slate-500"><Camera size={11} />{report.photos.length} photos</span>}
                    {report.reportedBy && <span className="text-xs text-slate-600">By: {report.reportedBy}</span>}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={(e) => { e.stopPropagation(); openEdit(report); }} className="p-1.5 text-slate-500 hover:text-blue-400 hover:bg-blue-400/10 rounded transition-colors"><Edit2 size={14} /></button>
                  <button onClick={(e) => { e.stopPropagation(); setDeleting(report); setConfirmOpen(true); }} className="p-1.5 text-slate-500 hover:text-red-400 hover:bg-red-400/10 rounded transition-colors"><Trash2 size={14} /></button>
                  {expanded[report._id] ? <ChevronUp size={16} className="text-slate-500" /> : <ChevronDown size={16} className="text-slate-500" />}
                </div>
              </div>

              {/* Expanded Content */}
              {expanded[report._id] && (
                <div className="px-5 pb-5 border-t border-slate-800/50 pt-4 space-y-4 animate-fade-in">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {report.activitiesCompleted && (
                      <div>
                        <div className="label mb-1">Activities Completed</div>
                        <p className="text-slate-300 text-sm bg-slate-800/40 rounded-lg p-3 leading-relaxed">{report.activitiesCompleted}</p>
                      </div>
                    )}
                    {report.nextActivities && (
                      <div>
                        <div className="label mb-1">Next Activities</div>
                        <p className="text-slate-300 text-sm bg-slate-800/40 rounded-lg p-3 leading-relaxed">{report.nextActivities}</p>
                      </div>
                    )}
                    {report.challenges && (
                      <div className="md:col-span-2">
                        <div className="label mb-1">Challenges</div>
                        <p className="text-amber-300/80 text-sm bg-amber-500/5 border border-amber-500/20 rounded-lg p-3 leading-relaxed">{report.challenges}</p>
                      </div>
                    )}
                  </div>

                  {/* Photos */}
                  {report.photos?.length > 0 && (
                    <div>
                      <div className="label mb-2">Progress Photos</div>
                      <div className="flex flex-wrap gap-2">
                        {report.photos.map((photo, i) => (
                          <a key={i} href={fileUrl(photo.url)} target="_blank" rel="noreferrer">
                            <img src={fileUrl(photo.url)} alt={`Photo ${i + 1}`} className="w-24 h-24 object-cover rounded-lg border border-slate-700/50 hover:border-brand-500/50 transition-colors" />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {reports.length > PER_PAGE && (
        <div className="flex justify-center gap-2 pt-2">
          {Array.from({ length: Math.ceil(reports.length / PER_PAGE) }, (_, i) => i + 1).map(p => (
            <button key={p} onClick={() => setPage(p)}
              className={`w-8 h-8 rounded-lg text-xs font-medium transition-colors ${p === page ? 'bg-brand-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}>{p}</button>
          ))}
        </div>
      )}

      {/* Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Report' : 'New Daily Report'} size="lg">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Project" required>
              <select className="select-field" value={form.project} onChange={e => setForm({ ...form, project: e.target.value })} required>
                <option value="">Select Project</option>
                {projects.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
              </select>
            </FormField>
            <FormField label="Date" required>
              <input type="date" className="input-field" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} required />
            </FormField>
            <FormField label="Workers Present">
              <input type="number" className="input-field" value={form.workersPresent} onChange={e => setForm({ ...form, workersPresent: e.target.value })} min="0" />
            </FormField>
            <FormField label="Reported By">
              <input className="input-field" value={form.reportedBy} onChange={e => setForm({ ...form, reportedBy: e.target.value })} />
            </FormField>
          </div>
          <FormField label="Activities Completed">
            <textarea className="input-field" rows={3} value={form.activitiesCompleted} onChange={e => setForm({ ...form, activitiesCompleted: e.target.value })} placeholder="Describe work completed today..." />
          </FormField>
          <FormField label="Challenges Encountered">
            <textarea className="input-field" rows={2} value={form.challenges} onChange={e => setForm({ ...form, challenges: e.target.value })} placeholder="Any issues or delays..." />
          </FormField>
          <FormField label="Next Activities Planned">
            <textarea className="input-field" rows={2} value={form.nextActivities} onChange={e => setForm({ ...form, nextActivities: e.target.value })} placeholder="Work planned for tomorrow..." />
          </FormField>
          <FormField label="Progress Photos">
            <input type="file" multiple accept="image/*" onChange={e => setPhotos(Array.from(e.target.files))}
              className="input-field file:mr-3 file:py-1 file:px-3 file:rounded file:border-0 file:bg-slate-700 file:text-slate-300 file:text-xs cursor-pointer" />
            {photos.length > 0 && <p className="text-xs text-slate-500 mt-1">{photos.length} photo(s) selected</p>}
          </FormField>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary flex-1 justify-center">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1 justify-center">{saving ? 'Saving...' : editing ? 'Update Report' : 'Submit Report'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog isOpen={confirmOpen} onClose={() => setConfirmOpen(false)} onConfirm={handleDelete}
        message={`Delete site report for ${formatDate(deleting?.date)}?`} />
    </div>
  );
}
