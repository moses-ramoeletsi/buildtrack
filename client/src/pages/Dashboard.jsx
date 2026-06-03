import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { FolderKanban, Users, HardHat, Wrench, FileText, AlertTriangle, TrendingUp, Clock } from 'lucide-react';
import { dashboardApi } from '../services/api';
import { StatCard, LoadingState, StatusBadge } from '../components/ui';
import { formatDate, formatCurrency } from '../utils/helpers';

const COLORS = ['#F59E0B', '#3B82F6', '#10B981', '#EF4444'];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm">
        <p className="text-slate-300">{label || payload[0].name}</p>
        <p className="text-white font-bold">{payload[0].value}</p>
      </div>
    );
  }
  return null;
};

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardApi.getStats()
      .then(res => setData(res.data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingState />;
  if (!data) return <div className="text-slate-400">Failed to load dashboard</div>;

  const { stats, projectStatusData, recentProjects, recentDocuments } = data;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="page-title">Dashboard</h1>
        <p className="text-slate-500 text-sm mt-1">Construction operations overview</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
        <StatCard label="Total Projects" value={stats.totalProjects} icon={FolderKanban} color="brand" sub={`${stats.activeProjects} active`} />
        <StatCard label="Active Projects" value={stats.activeProjects} icon={TrendingUp} color="blue" />
        <StatCard label="Completed" value={stats.completedProjects} icon={FolderKanban} color="emerald" />
        <StatCard label="Employees" value={stats.totalEmployees} icon={Users} color="purple" sub={`${stats.activeEmployees} active`} />
        <StatCard label="Contractors" value={stats.totalContractors} icon={HardHat} color="amber" />
        <StatCard label="Equipment" value={stats.totalEquipment} icon={Wrench} color="blue" sub={`${stats.availableEquipment} available`} />
        <StatCard label="Documents" value={stats.totalDocuments} icon={FileText} color="brand" />
        <StatCard label="Incidents" value={stats.totalIncidents} icon={AlertTriangle} color="red" sub={`${stats.criticalIncidents} critical`} />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Project Status Pie */}
        <div className="card p-5">
          <h3 className="font-display text-base font-bold text-white uppercase tracking-wide mb-4">Project Status</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={projectStatusData}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={85}
                paddingAngle={3}
                dataKey="value"
              >
                {projectStatusData.map((entry, index) => (
                  <Cell key={index} fill={COLORS[index % COLORS.length]} stroke="transparent" />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend
                formatter={(value) => <span className="text-slate-400 text-xs">{value}</span>}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Equipment Status Bar */}
        <div className="card p-5">
          <h3 className="font-display text-base font-bold text-white uppercase tracking-wide mb-4">Equipment Status</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={data.equipmentStatusData?.map(d => ({ name: d._id, count: d.count })) || []} barSize={32}>
              <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="count" fill="#f97316" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Recent Projects */}
        <div className="card">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800/50">
            <h3 className="font-display text-base font-bold text-white uppercase tracking-wide">Recent Projects</h3>
            <Link to="/projects" className="text-brand-400 hover:text-brand-300 text-xs font-medium transition-colors">View All →</Link>
          </div>
          <div className="divide-y divide-slate-800/40">
            {recentProjects.length === 0 ? (
              <p className="text-slate-500 text-sm px-5 py-4">No projects yet</p>
            ) : recentProjects.map(p => (
              <div key={p._id} className="px-5 py-3.5 hover:bg-slate-800/20 transition-colors">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-medium text-sm text-slate-200 truncate">{p.name}</div>
                    <div className="text-xs text-slate-500 mt-0.5">{p.clientName} · {p.location}</div>
                  </div>
                  <StatusBadge status={p.status} />
                </div>
                <div className="flex items-center gap-3 mt-1.5">
                  <span className="text-xs text-slate-600 flex items-center gap-1"><Clock size={10} />{formatDate(p.startDate)}</span>
                  <span className="text-xs text-slate-600">{formatCurrency(p.budget)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Documents */}
        <div className="card">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800/50">
            <h3 className="font-display text-base font-bold text-white uppercase tracking-wide">Recent Documents</h3>
            <Link to="/documents" className="text-brand-400 hover:text-brand-300 text-xs font-medium transition-colors">View All →</Link>
          </div>
          <div className="divide-y divide-slate-800/40">
            {recentDocuments.length === 0 ? (
              <p className="text-slate-500 text-sm px-5 py-4">No documents yet</p>
            ) : recentDocuments.map(d => (
              <div key={d._id} className="px-5 py-3.5 hover:bg-slate-800/20 transition-colors flex items-center gap-3">
                <div className="w-8 h-8 bg-slate-800 rounded-lg flex items-center justify-center text-slate-400 flex-shrink-0">
                  <FileText size={14} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-sm text-slate-200 truncate font-medium">{d.title}</div>
                  <div className="text-xs text-slate-500">{d.category} · {d.project?.name || 'No project'}</div>
                </div>
                <span className="text-xs text-slate-600">{formatDate(d.createdAt)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
