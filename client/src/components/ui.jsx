import React from 'react';
import { X, AlertTriangle, Loader2 } from 'lucide-react';
import { STATUS_COLORS } from '../utils/helpers';

// Status Badge
export function StatusBadge({ status }) {
  const cls = STATUS_COLORS[status] || 'bg-slate-500/20 text-slate-400 border border-slate-500/30';
  return (
    <span className={`status-badge ${cls}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-80"></span>
      {status}
    </span>
  );
}

// Modal
export function Modal({ isOpen, onClose, title, children, size = 'md' }) {
  if (!isOpen) return null;
  const sizeClass = { sm: 'max-w-md', md: 'max-w-2xl', lg: 'max-w-4xl' }[size];
  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`modal-box w-full ${sizeClass} animate-fade-in`}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800/60">
          <h2 className="font-display text-xl font-bold text-white uppercase tracking-wide">{title}</h2>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-300 hover:bg-slate-800 rounded-lg p-1.5 transition-colors">
            <X size={18} />
          </button>
        </div>
        <div className="px-6 py-5">{children}</div>
      </div>
    </div>
  );
}

// Confirm Dialog
export function ConfirmDialog({ isOpen, onClose, onConfirm, title = 'Confirm Delete', message }) {
  if (!isOpen) return null;
  return (
    <div className="modal-overlay">
      <div className="bg-slate-900 border border-red-900/40 rounded-2xl shadow-2xl w-full max-w-sm p-6 animate-fade-in">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-red-900/30 rounded-lg flex items-center justify-center">
            <AlertTriangle size={20} className="text-red-400" />
          </div>
          <h3 className="font-display text-lg font-bold text-white uppercase">{title}</h3>
        </div>
        <p className="text-slate-400 text-sm mb-6">{message || 'Are you sure you want to delete this item? This action cannot be undone.'}</p>
        <div className="flex gap-3">
          <button onClick={onClose} className="btn-secondary flex-1 justify-center">Cancel</button>
          <button onClick={onConfirm} className="flex-1 bg-red-700 hover:bg-red-600 text-white font-medium px-4 py-2 rounded-lg transition-colors text-sm justify-center flex items-center gap-2">
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

// Loading Spinner
export function Spinner({ size = 'md' }) {
  const s = { sm: 16, md: 24, lg: 40 }[size];
  return <Loader2 size={s} className="animate-spin text-brand-500" />;
}

// Loading State
export function LoadingState() {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-4">
      <Spinner size="lg" />
      <p className="text-slate-500 text-sm animate-pulse">Loading data...</p>
    </div>
  );
}

// Empty State
export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-4">
      {Icon && (
        <div className="w-16 h-16 bg-slate-800/60 rounded-2xl flex items-center justify-center">
          <Icon size={28} className="text-slate-600" />
        </div>
      )}
      <div className="text-center">
        <p className="font-display text-lg font-bold text-slate-400 uppercase">{title}</p>
        {description && <p className="text-slate-600 text-sm mt-1">{description}</p>}
      </div>
      {action}
    </div>
  );
}

// Search Bar
export function SearchBar({ value, onChange, placeholder }) {
  return (
    <div className="relative">
      <svg className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
      </svg>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder || 'Search...'}
        className="input-field pl-9 w-64"
      />
    </div>
  );
}

// Stat Card
export function StatCard({ label, value, icon: Icon, color = 'brand', sub }) {
  const colors = {
    brand: 'bg-brand-600/20 text-brand-400 border-brand-600/30',
    blue: 'bg-blue-600/20 text-blue-400 border-blue-600/30',
    emerald: 'bg-emerald-600/20 text-emerald-400 border-emerald-600/30',
    amber: 'bg-amber-600/20 text-amber-400 border-amber-600/30',
    red: 'bg-red-600/20 text-red-400 border-red-600/30',
    purple: 'bg-purple-600/20 text-purple-400 border-purple-600/30',
  };
  return (
    <div className="card p-5 hover:border-slate-700/80 transition-all duration-200">
      <div className="flex items-start justify-between">
        <div className={`w-10 h-10 rounded-lg border flex items-center justify-center ${colors[color]}`}>
          <Icon size={18} />
        </div>
      </div>
      <div className="mt-3">
        <div className="font-display text-3xl font-bold text-white">{value ?? 0}</div>
        <div className="text-slate-400 text-sm mt-0.5">{label}</div>
        {sub && <div className="text-xs text-slate-600 mt-1">{sub}</div>}
      </div>
    </div>
  );
}

// Form Field wrapper
export function FormField({ label, children, required }) {
  return (
    <div>
      <label className="label">{label}{required && <span className="text-brand-500 ml-0.5">*</span>}</label>
      {children}
    </div>
  );
}

// Pagination
export function Pagination({ page, total, perPage, onPage }) {
  const totalPages = Math.ceil(total / perPage);
  if (totalPages <= 1) return null;
  return (
    <div className="flex items-center justify-between px-4 py-3 border-t border-slate-800/50">
      <span className="text-xs text-slate-500">{((page-1)*perPage)+1}–{Math.min(page*perPage,total)} of {total}</span>
      <div className="flex items-center gap-1">
        {Array.from({length: Math.min(totalPages, 5)}, (_, i) => i + 1).map(p => (
          <button
            key={p}
            onClick={() => onPage(p)}
            className={`w-8 h-8 rounded-lg text-xs font-medium transition-colors ${p === page ? 'bg-brand-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'}`}
          >
            {p}
          </button>
        ))}
      </div>
    </div>
  );
}
