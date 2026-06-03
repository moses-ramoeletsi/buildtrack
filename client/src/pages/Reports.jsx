import React, { useState, useEffect } from 'react';
import { BarChart3, Download, Printer, FileSpreadsheet, Users, FolderKanban, Wrench, AlertTriangle, Filter } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import toast from 'react-hot-toast';
import { projectsApi, employeesApi, equipmentApi, incidentsApi } from '../services/api';
import { LoadingState, StatusBadge } from '../components/ui';
import { formatDate, formatCurrency, exportToCSV } from '../utils/helpers';

const REPORT_TYPES = [
  { id: 'projects', label: 'Project Report', icon: FolderKanban, color: 'blue' },
  { id: 'employees', label: 'Employee Report', icon: Users, color: 'purple' },
  { id: 'equipment', label: 'Equipment Report', icon: Wrench, color: 'amber' },
  { id: 'incidents', label: 'Incident Report', icon: AlertTriangle, color: 'red' },
];

const COLORS = ['#F59E0B', '#3B82F6', '#10B981', '#EF4444', '#8B5CF6'];

const CustomTooltip = ({ active, payload }) => {
  if (active && payload?.length) {
    return (
      <div className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm">
        <p className="text-white font-bold">{payload[0].value}</p>
      </div>
    );
  }
  return null;
};

export default function Reports() {
  const [activeReport, setActiveReport] = useState('projects');
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      let res;
      if (activeReport === 'projects') res = await projectsApi.getAll();
      else if (activeReport === 'employees') res = await employeesApi.getAll();
      else if (activeReport === 'equipment') res = await equipmentApi.getAll();
      else if (activeReport === 'incidents') res = await incidentsApi.getAll();
      let items = res.data.data;
      if (dateFrom) items = items.filter(i => new Date(i.createdAt || i.date || i.startDate) >= new Date(dateFrom));
      if (dateTo) items = items.filter(i => new Date(i.createdAt || i.date || i.startDate) <= new Date(dateTo + 'T23:59:59'));
      setData(items);
    } catch (e) { toast.error(e.message); } finally { setLoading(false); }
  };

  useEffect(() => { loadData(); }, [activeReport, dateFrom, dateTo]);

  const handleCSVExport = () => {
    const configs = {
      projects: { filename: 'projects_report', headers: ['Name', 'Client', 'Location', 'Status', 'Budget', 'Start Date'] },
      employees: { filename: 'employees_report', headers: ['Employee ID', 'Full Name', 'Position', 'Department', 'Status', 'Contract Type'] },
      equipment: { filename: 'equipment_report', headers: ['Name', 'Code', 'Category', 'Status', 'Condition'] },
      incidents: { filename: 'incidents_report', headers: ['Incident ID', 'Location', 'Severity', 'Description', 'Date'] },
    };
    const { filename, headers } = configs[activeReport];

    const normalized = data.map(item => {
      if (activeReport === 'projects') return { name: item.name, client: item.clientName, location: item.location, status: item.status, budget: item.budget, 'start date': formatDate(item.startDate) };
      if (activeReport === 'employees') return { 'employee id': item.employeeId, 'full name': item.fullName, position: item.position, department: item.department, status: item.status, 'contract type': item.contractType };
      if (activeReport === 'equipment') return { name: item.name, code: item.code, category: item.category, status: item.status, condition: item.condition };
      if (activeReport === 'incidents') return { 'incident id': item.incidentId, location: item.location, severity: item.severity, description: item.description, date: formatDate(item.date) };
      return item;
    });

    exportToCSV(normalized, filename, headers);
    toast.success('CSV exported successfully');
  };

  const handlePrint = () => window.print();

  // Chart data
  const getChartData = () => {
    if (activeReport === 'projects') {
      const statusCount = data.reduce((acc, p) => { acc[p.status] = (acc[p.status] || 0) + 1; return acc; }, {});
      return Object.entries(statusCount).map(([name, value]) => ({ name, value }));
    }
    if (activeReport === 'employees') {
      const deptCount = data.reduce((acc, e) => { if (e.department) acc[e.department] = (acc[e.department] || 0) + 1; return acc; }, {});
      return Object.entries(deptCount).map(([name, value]) => ({ name, value }));
    }
    if (activeReport === 'equipment') {
      const statusCount = data.reduce((acc, e) => { acc[e.status] = (acc[e.status] || 0) + 1; return acc; }, {});
      return Object.entries(statusCount).map(([name, value]) => ({ name, value }));
    }
    if (activeReport === 'incidents') {
      const sevCount = data.reduce((acc, i) => { acc[i.severity] = (acc[i.severity] || 0) + 1; return acc; }, {});
      return Object.entries(sevCount).map(([name, value]) => ({ name, value }));
    }
    return [];
  };

  const chartData = getChartData();

  const renderTable = () => {
    if (activeReport === 'projects') return (
      <table className="w-full">
        <thead className="border-b border-slate-800/60 bg-slate-900/50">
          <tr>{['Project Name', 'Client', 'Location', 'Budget', 'Start Date', 'End Date', 'Status'].map(h => <th key={h} className="table-header">{h}</th>)}</tr>
        </thead>
        <tbody>
          {data.map(p => (
            <tr key={p._id} className="table-row">
              <td className="table-cell font-medium text-slate-200">{p.name}</td>
              <td className="table-cell text-slate-400">{p.clientName}</td>
              <td className="table-cell text-slate-400">{p.location}</td>
              <td className="table-cell font-mono text-xs text-slate-300">{formatCurrency(p.budget)}</td>
              <td className="table-cell text-slate-500 text-xs">{formatDate(p.startDate)}</td>
              <td className="table-cell text-slate-500 text-xs">{formatDate(p.endDate)}</td>
              <td className="table-cell"><StatusBadge status={p.status} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    );

    if (activeReport === 'employees') return (
      <table className="w-full">
        <thead className="border-b border-slate-800/60 bg-slate-900/50">
          <tr>{['ID', 'Full Name', 'Position', 'Department', 'Contract', 'Date Hired', 'Status'].map(h => <th key={h} className="table-header">{h}</th>)}</tr>
        </thead>
        <tbody>
          {data.map(e => (
            <tr key={e._id} className="table-row">
              <td className="table-cell font-mono text-xs text-slate-500">{e.employeeId}</td>
              <td className="table-cell font-medium text-slate-200">{e.fullName}</td>
              <td className="table-cell text-slate-400">{e.position}</td>
              <td className="table-cell text-slate-400">{e.department}</td>
              <td className="table-cell text-slate-500 text-xs">{e.contractType}</td>
              <td className="table-cell text-slate-500 text-xs">{formatDate(e.dateHired)}</td>
              <td className="table-cell"><StatusBadge status={e.status} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    );

    if (activeReport === 'equipment') return (
      <table className="w-full">
        <thead className="border-b border-slate-800/60 bg-slate-900/50">
          <tr>{['Name', 'Code', 'Category', 'Condition', 'Assigned Project', 'Maintenance Date', 'Status'].map(h => <th key={h} className="table-header">{h}</th>)}</tr>
        </thead>
        <tbody>
          {data.map(e => (
            <tr key={e._id} className="table-row">
              <td className="table-cell font-medium text-slate-200">{e.name}</td>
              <td className="table-cell font-mono text-xs text-slate-500">{e.code}</td>
              <td className="table-cell text-slate-400">{e.category}</td>
              <td className="table-cell text-slate-400 text-xs">{e.condition}</td>
              <td className="table-cell text-slate-500 text-xs">{e.assignedProject?.name || '—'}</td>
              <td className="table-cell text-slate-500 text-xs">{formatDate(e.maintenanceDate)}</td>
              <td className="table-cell"><StatusBadge status={e.status} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    );

    if (activeReport === 'incidents') return (
      <table className="w-full">
        <thead className="border-b border-slate-800/60 bg-slate-900/50">
          <tr>{['Incident ID', 'Project', 'Date', 'Location', 'Description', 'Action Taken', 'Severity'].map(h => <th key={h} className="table-header">{h}</th>)}</tr>
        </thead>
        <tbody>
          {data.map(i => (
            <tr key={i._id} className="table-row">
              <td className="table-cell font-mono text-xs text-slate-500">{i.incidentId}</td>
              <td className="table-cell text-slate-300 text-sm">{i.project?.name || '—'}</td>
              <td className="table-cell text-slate-500 text-xs">{formatDate(i.date)}</td>
              <td className="table-cell text-slate-400 text-xs">{i.location}</td>
              <td className="table-cell text-slate-300 text-xs max-w-xs truncate">{i.description}</td>
              <td className="table-cell text-slate-500 text-xs max-w-xs truncate">{i.actionTaken || '—'}</td>
              <td className="table-cell"><StatusBadge status={i.severity} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Reports</h1>
          <p className="text-slate-500 text-sm mt-1">Generate and export operational reports</p>
        </div>
        <div className="flex gap-3">
          <button onClick={handleCSVExport} className="btn-secondary"><FileSpreadsheet size={15} />Export CSV</button>
          <button onClick={handlePrint} className="btn-secondary"><Printer size={15} />Print</button>
        </div>
      </div>

      {/* Report Type Selector */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {REPORT_TYPES.map(({ id, label, icon: Icon, color }) => {
          const colorMap = { blue: 'border-blue-500/40 bg-blue-500/10 text-blue-400', purple: 'border-purple-500/40 bg-purple-500/10 text-purple-400', amber: 'border-amber-500/40 bg-amber-500/10 text-amber-400', red: 'border-red-500/40 bg-red-500/10 text-red-400' };
          const activeColor = colorMap[color];
          return (
            <button
              key={id}
              onClick={() => setActiveReport(id)}
              className={`card p-4 text-left transition-all duration-200 hover:border-slate-600 ${activeReport === id ? `border ${activeColor}` : ''}`}
            >
              <Icon size={20} className={activeReport === id ? activeColor.split(' ')[2] : 'text-slate-500'} />
              <div className={`font-display font-bold text-sm uppercase tracking-wide mt-2 ${activeReport === id ? activeColor.split(' ')[2] : 'text-slate-400'}`}>{label}</div>
              <div className="text-xs text-slate-600 mt-0.5">{data.length} records</div>
            </button>
          );
        })}
      </div>

      {/* Date Filter */}
      <div className="card p-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div className="flex items-center gap-2 text-slate-400">
            <Filter size={15} />
            <span className="text-sm font-medium">Filter by Date Range:</span>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <label className="text-xs text-slate-500">From:</label>
              <input type="date" className="input-field py-1.5 text-xs w-36" value={dateFrom} onChange={e => setDateFrom(e.target.value)} />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs text-slate-500">To:</label>
              <input type="date" className="input-field py-1.5 text-xs w-36" value={dateTo} onChange={e => setDateTo(e.target.value)} />
            </div>
            {(dateFrom || dateTo) && (
              <button onClick={() => { setDateFrom(''); setDateTo(''); }} className="text-xs text-brand-400 hover:text-brand-300 transition-colors">Clear</button>
            )}
          </div>
          <div className="ml-auto">
            <span className="text-sm font-bold text-white">{data.length}</span>
            <span className="text-slate-500 text-sm ml-1">records</span>
          </div>
        </div>
      </div>

      {/* Chart */}
      {!loading && chartData.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="card p-5">
            <h3 className="font-display text-sm font-bold text-white uppercase tracking-wide mb-4">Distribution (Bar)</h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={chartData} barSize={32}>
                <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="value" fill="#f97316" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="card p-5">
            <h3 className="font-display text-sm font-bold text-white uppercase tracking-wide mb-4">Distribution (Pie)</h3>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={chartData} cx="50%" cy="50%" innerRadius={45} outerRadius={75} paddingAngle={3} dataKey="value">
                  {chartData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} stroke="transparent" />)}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend formatter={v => <span className="text-slate-400 text-xs">{v}</span>} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Data Table */}
      <div className="card overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800/50">
          <h3 className="font-display text-sm font-bold text-white uppercase tracking-wide">
            {REPORT_TYPES.find(r => r.id === activeReport)?.label} — {data.length} Records
          </h3>
        </div>
        {loading ? <LoadingState /> : data.length === 0 ? (
          <div className="flex items-center justify-center py-12 text-slate-500 text-sm">No data for selected filters</div>
        ) : (
          <div className="overflow-x-auto">{renderTable()}</div>
        )}
      </div>
    </div>
  );
}
