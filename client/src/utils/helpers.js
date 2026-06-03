import { format, formatDistanceToNow } from 'date-fns';

export const formatDate = (date) => {
  if (!date) return '—';
  return format(new Date(date), 'dd MMM yyyy');
};

export const formatCurrency = (amount) => {
  if (amount === null || amount === undefined) return '—';
  return new Intl.NumberFormat('en-LS', { style: 'currency', currency: 'LSL', minimumFractionDigits: 0 }).format(amount);
};

export const formatFileSize = (bytes) => {
  if (!bytes) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

export const timeAgo = (date) => {
  if (!date) return '—';
  return formatDistanceToNow(new Date(date), { addSuffix: true });
};

export const STATUS_COLORS = {
  // Projects
  'Planning': 'bg-amber-500/20 text-amber-400 border border-amber-500/30',
  'In Progress': 'bg-blue-500/20 text-blue-400 border border-blue-500/30',
  'Completed': 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30',
  'Suspended': 'bg-red-500/20 text-red-400 border border-red-500/30',
  // Employees
  'Active': 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30',
  'Inactive': 'bg-slate-500/20 text-slate-400 border border-slate-500/30',
  // Equipment
  'Available': 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30',
  'In Use': 'bg-blue-500/20 text-blue-400 border border-blue-500/30',
  'Maintenance': 'bg-amber-500/20 text-amber-400 border border-amber-500/30',
  'Damaged': 'bg-red-500/20 text-red-400 border border-red-500/30',
  // Incidents
  'Low': 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30',
  'Medium': 'bg-amber-500/20 text-amber-400 border border-amber-500/30',
  'High': 'bg-orange-500/20 text-orange-400 border border-orange-500/30',
  'Critical': 'bg-red-500/20 text-red-400 border border-red-500/30',
};

export const generateId = (prefix) => {
  const timestamp = Date.now().toString().slice(-6);
  return `${prefix}${timestamp}`;
};

export const exportToCSV = (data, filename, headers) => {
  const csvRows = [
    headers.join(','),
    ...data.map(row => headers.map(h => {
      const key = h.toLowerCase().replace(/ /g, '');
      const val = row[key] ?? '';
      return `"${String(val).replace(/"/g, '""')}"`;
    }).join(','))
  ];
  const blob = new Blob([csvRows.join('\n')], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${filename}.csv`;
  a.click();
  URL.revokeObjectURL(url);
};
