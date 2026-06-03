import React, { useState, useEffect, useRef } from 'react';
import { Upload, Trash2, FileText, Download, Eye, Search, Filter } from 'lucide-react';
import toast from 'react-hot-toast';
import { documentsApi, projectsApi, fileUrl } from '../services/api';
import { Modal, ConfirmDialog, LoadingState, EmptyState, FormField, Pagination } from '../components/ui';
import { formatDate, formatFileSize } from '../utils/helpers';

const CATEGORIES = ['Contracts', 'Site Plans', 'Drawings', 'Permits', 'Invoices', 'Inspection Reports', 'Other'];
const CATEGORY_ICONS = { Contracts: '📋', 'Site Plans': '🗺️', Drawings: '📐', Permits: '🔖', Invoices: '💰', 'Inspection Reports': '🔍', Other: '📁' };

export default function Documents() {
  const [documents, setDocuments] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [uploadOpen, setUploadOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [form, setForm] = useState({ title: '', project: '', category: 'Other', description: '' });
  const [uploading, setUploading] = useState(false);
  const [page, setPage] = useState(1);
  const fileInputRef = useRef();
  const PER_PAGE = 10;

  const fetch = async () => {
    setLoading(true);
    try {
      const [docsRes, prRes] = await Promise.all([documentsApi.getAll({ search, category: categoryFilter }), projectsApi.getAll()]);
      setDocuments(docsRes.data.data);
      setProjects(prRes.data.data);
    } catch (e) { toast.error(e.message); } finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, [search, categoryFilter]);

  const handleDrop = (e) => {
    e.preventDefault(); setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) { setSelectedFile(file); setUploadOpen(true); }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!selectedFile) return toast.error('Please select a file');
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', selectedFile);
      Object.entries(form).forEach(([k, v]) => { if (v) fd.append(k, v); });
      if (!form.title) fd.set('title', selectedFile.name.replace(/\.[^/.]+$/, ''));
      await documentsApi.upload(fd);
      toast.success('Document uploaded');
      setUploadOpen(false);
      setSelectedFile(null);
      setForm({ title: '', project: '', category: 'Other', description: '' });
      fetch();
    } catch (err) { toast.error(err.message); } finally { setUploading(false); }
  };

  const handleDelete = async () => {
    try { await documentsApi.delete(deleting._id); toast.success('Document deleted'); setConfirmOpen(false); fetch(); }
    catch (e) { toast.error(e.message); }
  };

  const getFileIcon = (fileType) => {
    if (!fileType) return '📄';
    if (fileType.includes('pdf')) return '📕';
    if (fileType.includes('image')) return '🖼️';
    if (fileType.includes('word')) return '📝';
    if (fileType.includes('excel') || fileType.includes('sheet')) return '📊';
    return '📄';
  };

  const paged = documents.slice((page-1)*PER_PAGE, page*PER_PAGE);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Documents</h1>
          <p className="text-slate-500 text-sm mt-1">{documents.length} documents stored</p>
        </div>
        <button onClick={() => setUploadOpen(true)} className="btn-primary"><Upload size={16} />Upload Document</button>
      </div>

      {/* Drop Zone */}
      <div
        className={`drop-zone ${dragging ? 'dragging' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        <input ref={fileInputRef} type="file" className="hidden" onChange={e => { if(e.target.files[0]) { setSelectedFile(e.target.files[0]); setUploadOpen(true); }}} />
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 bg-slate-800 rounded-2xl flex items-center justify-center">
            <Upload size={22} className="text-slate-500" />
          </div>
          <div>
            <p className="text-slate-300 font-medium text-sm">Drag & drop files here</p>
            <p className="text-slate-600 text-xs mt-0.5">or click to browse — PDF, Images, DOC, XLS supported</p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-xs">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search documents..." className="input-field pl-9" />
        </div>
        <div className="flex gap-2 flex-wrap">
          {['All', ...CATEGORIES].map(c => (
            <button key={c} onClick={() => setCategoryFilter(c)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${categoryFilter === c ? 'bg-brand-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}>
              {CATEGORY_ICONS[c] || ''} {c}
            </button>
          ))}
        </div>
      </div>

      {/* Documents Grid / Table */}
      <div className="card overflow-hidden">
        {loading ? <LoadingState /> : paged.length === 0 ? (
          <EmptyState icon={FileText} title="No Documents Found" description="Upload your first document" action={<button onClick={() => setUploadOpen(true)} className="btn-primary"><Upload size={16}/>Upload</button>} />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b border-slate-800/60 bg-slate-900/50">
                  <tr>{['File', 'Category', 'Project', 'Size', 'Uploaded', 'Actions'].map(h => <th key={h} className="table-header">{h}</th>)}</tr>
                </thead>
                <tbody>
                  {paged.map(doc => (
                    <tr key={doc._id} className="table-row">
                      <td className="table-cell">
                        <div className="flex items-center gap-3">
                          <div className="text-xl">{getFileIcon(doc.fileType)}</div>
                          <div>
                            <div className="font-medium text-sm text-slate-200">{doc.title}</div>
                            {doc.description && <div className="text-xs text-slate-600 truncate max-w-xs">{doc.description}</div>}
                          </div>
                        </div>
                      </td>
                      <td className="table-cell">
                        <span className="bg-slate-800 text-slate-400 text-xs px-2 py-0.5 rounded">
                          {CATEGORY_ICONS[doc.category]} {doc.category}
                        </span>
                      </td>
                      <td className="table-cell text-slate-400 text-xs">{doc.project?.name || '—'}</td>
                      <td className="table-cell text-slate-500 text-xs font-mono">{formatFileSize(doc.fileSize)}</td>
                      <td className="table-cell text-slate-500 text-xs">{formatDate(doc.uploadDate)}</td>
                      <td className="table-cell">
                        <div className="flex gap-1">
                          <a href={fileUrl(doc.fileUrl)} target="_blank" rel="noreferrer" className="p-1.5 text-slate-500 hover:text-blue-400 hover:bg-blue-400/10 rounded transition-colors" title="View"><Eye size={14} /></a>
                          <a href={fileUrl(doc.fileUrl)} download className="p-1.5 text-slate-500 hover:text-emerald-400 hover:bg-emerald-400/10 rounded transition-colors" title="Download"><Download size={14} /></a>
                          <button onClick={() => { setDeleting(doc); setConfirmOpen(true); }} className="p-1.5 text-slate-500 hover:text-red-400 hover:bg-red-400/10 rounded transition-colors"><Trash2 size={14} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination page={page} total={documents.length} perPage={PER_PAGE} onPage={setPage} />
          </>
        )}
      </div>

      {/* Upload Modal */}
      <Modal isOpen={uploadOpen} onClose={() => { setUploadOpen(false); setSelectedFile(null); }} title="Upload Document">
        <form onSubmit={handleUpload} className="space-y-4">
          {selectedFile ? (
            <div className="flex items-center gap-3 bg-slate-800/50 rounded-xl p-3 border border-slate-700/50">
              <div className="text-2xl">{getFileIcon(selectedFile.type)}</div>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-medium text-slate-200 truncate">{selectedFile.name}</div>
                <div className="text-xs text-slate-500">{formatFileSize(selectedFile.size)}</div>
              </div>
              <button type="button" onClick={() => setSelectedFile(null)} className="text-slate-500 hover:text-slate-300 text-xs">Remove</button>
            </div>
          ) : (
            <div className="drop-zone py-6" onClick={() => fileInputRef.current?.click()}>
              <Upload size={20} className="text-slate-500 mx-auto mb-2" />
              <p className="text-slate-400 text-sm text-center">Click to select a file</p>
              <input type="file" className="hidden" ref={fileInputRef} onChange={e => setSelectedFile(e.target.files[0])} />
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Document Title">
              <input className="input-field" value={form.title} placeholder={selectedFile?.name || 'Enter title'} onChange={e => setForm({...form, title: e.target.value})} />
            </FormField>
            <FormField label="Category">
              <select className="select-field" value={form.category} onChange={e => setForm({...form, category: e.target.value})}>
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </FormField>
          </div>
          <FormField label="Project">
            <select className="select-field" value={form.project} onChange={e => setForm({...form, project: e.target.value})}>
              <option value="">No Project</option>
              {projects.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
            </select>
          </FormField>
          <FormField label="Description">
            <textarea className="input-field" rows={2} value={form.description} onChange={e => setForm({...form, description: e.target.value})} />
          </FormField>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setUploadOpen(false)} className="btn-secondary flex-1 justify-center">Cancel</button>
            <button type="submit" disabled={uploading || !selectedFile} className="btn-primary flex-1 justify-center">
              {uploading ? 'Uploading...' : 'Upload Document'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog isOpen={confirmOpen} onClose={() => setConfirmOpen(false)} onConfirm={handleDelete}
        message={`Delete document "${deleting?.title}"?`} />
    </div>
  );
}
