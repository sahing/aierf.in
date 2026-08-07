'use client';

import React, { useState, useMemo } from 'react';
import { StudentQuery } from '../lib/data';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend 
} from 'recharts';
import { 
  TrendingUp, 
  BarChart2, 
  Layers, 
  Calendar, 
  Sparkles, 
  CheckCircle2, 
  ShieldCheck, 
  Users 
} from 'lucide-react';

interface QueryVolumeChartProps {
  queries: StudentQuery[];
}

export default function QueryVolumeChart({ queries }: QueryVolumeChartProps) {
  const [chartType, setChartType] = useState<'area' | 'bar' | 'stacked'>('area');
  const [timeRange, setTimeRange] = useState<30 | 14 | 7>(30);

  // Generate 30-day aggregated data from queries
  const chartData = useMemo(() => {
    const dataMap: { [key: string]: { 
      date: string; 
      fullDate: string; 
      Total: number; 
      New: number; 
      Approved: number; 
      Loans: number; 
      Contacted: number;
    } } = {};

    const today = new Date();
    // Build array of last N days
    for (let i = timeRange - 1; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const isoDate = d.toISOString().split('T')[0]; // YYYY-MM-DD
      const shortLabel = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      
      dataMap[isoDate] = {
        date: shortLabel,
        fullDate: isoDate,
        Total: 0,
        New: 0,
        Approved: 0,
        Loans: 0,
        Contacted: 0
      };
    }

    // Populate counts from actual student queries
    queries.forEach((q) => {
      if (!q.createdAt) return;
      const qDateStr = q.createdAt.split('T')[0];
      
      if (dataMap[qDateStr]) {
        dataMap[qDateStr].Total += 1;
        if (q.status === 'New') dataMap[qDateStr].New += 1;
        if (q.status === 'Approved') dataMap[qDateStr].Approved += 1;
        if (q.status === 'Contacted') dataMap[qDateStr].Contacted += 1;
        if (q.serviceNeeded === 'Education Loan' || q.serviceNeeded === 'Student Credit Card') {
          dataMap[qDateStr].Loans += 1;
        }
      }
    });

    return Object.values(dataMap);
  }, [queries, timeRange]);

  // Key stats calculated over the selected window
  const stats = useMemo(() => {
    const totalInPeriod = chartData.reduce((acc, curr) => acc + curr.Total, 0);
    const newInPeriod = chartData.reduce((acc, curr) => acc + curr.New, 0);
    const approvedInPeriod = chartData.reduce((acc, curr) => acc + curr.Approved, 0);
    const loansInPeriod = chartData.reduce((acc, curr) => acc + curr.Loans, 0);

    const peakDay = chartData.reduce((max, curr) => (curr.Total > max.Total ? curr : max), chartData[0] || { date: 'N/A', Total: 0 });
    const avgDaily = (totalInPeriod / timeRange).toFixed(1);

    return {
      totalInPeriod,
      newInPeriod,
      approvedInPeriod,
      loansInPeriod,
      peakDay: peakDay ? `${peakDay.date} (${peakDay.Total} leads)` : 'N/A',
      avgDaily
    };
  }, [chartData, timeRange]);

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-5">
      {/* Chart Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-blue-100 text-blue-800 text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider">
              INQUIRY TREND ANALYTICS
            </span>
            <span className="text-xs text-slate-400 font-medium flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-slate-500" />
              Last {timeRange} Days
            </span>
          </div>
          <h3 className="text-base font-black text-slate-900 mt-1 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-blue-700" />
            Student Inquiries Volume & Status Trend
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Daily distribution of counselling, admission support, and loan requests.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Time range selector */}
          <div className="bg-slate-100 p-1 rounded-xl flex items-center text-xs font-bold text-slate-600">
            <button
              onClick={() => setTimeRange(7)}
              className={`px-2.5 py-1 rounded-lg transition-all ${timeRange === 7 ? 'bg-white text-slate-900 shadow-xs' : 'hover:text-slate-900'}`}
            >
              7D
            </button>
            <button
              onClick={() => setTimeRange(14)}
              className={`px-2.5 py-1 rounded-lg transition-all ${timeRange === 14 ? 'bg-white text-slate-900 shadow-xs' : 'hover:text-slate-900'}`}
            >
              14D
            </button>
            <button
              onClick={() => setTimeRange(30)}
              className={`px-2.5 py-1 rounded-lg transition-all ${timeRange === 30 ? 'bg-white text-slate-900 shadow-xs' : 'hover:text-slate-900'}`}
            >
              30D
            </button>
          </div>

          {/* Chart Type Toggle */}
          <div className="bg-slate-100 p-1 rounded-xl flex items-center text-xs font-bold text-slate-600">
            <button
              onClick={() => setChartType('area')}
              className={`px-2.5 py-1 rounded-lg flex items-center gap-1 transition-all ${chartType === 'area' ? 'bg-blue-700 text-white shadow-xs' : 'hover:text-slate-900'}`}
              title="Area Trend View"
            >
              <TrendingUp className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Area</span>
            </button>
            <button
              onClick={() => setChartType('bar')}
              className={`px-2.5 py-1 rounded-lg flex items-center gap-1 transition-all ${chartType === 'bar' ? 'bg-blue-700 text-white shadow-xs' : 'hover:text-slate-900'}`}
              title="Bar Chart View"
            >
              <BarChart2 className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Bar</span>
            </button>
            <button
              onClick={() => setChartType('stacked')}
              className={`px-2.5 py-1 rounded-lg flex items-center gap-1 transition-all ${chartType === 'stacked' ? 'bg-blue-700 text-white shadow-xs' : 'hover:text-slate-900'}`}
              title="Status Breakdown View"
            >
              <Layers className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Status</span>
            </button>
          </div>
        </div>
      </div>

      {/* Quick Metrics Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200/80">
        <div className="space-y-0.5">
          <span className="text-[10px] font-bold uppercase tracking-wide text-slate-500 block">
            {timeRange}-Day Volume
          </span>
          <div className="flex items-baseline gap-1.5">
            <span className="text-lg font-black text-slate-900">{stats.totalInPeriod}</span>
            <span className="text-[11px] text-slate-500 font-semibold">inquiries</span>
          </div>
        </div>

        <div className="space-y-0.5">
          <span className="text-[10px] font-bold uppercase tracking-wide text-slate-500 block">
            Daily Average
          </span>
          <div className="flex items-baseline gap-1.5">
            <span className="text-lg font-black text-blue-700">{stats.avgDaily}</span>
            <span className="text-[11px] text-slate-500 font-semibold">leads / day</span>
          </div>
        </div>

        <div className="space-y-0.5">
          <span className="text-[10px] font-bold uppercase tracking-wide text-slate-500 block">
            Peak Day
          </span>
          <div className="text-sm font-extrabold text-slate-800 truncate" title={stats.peakDay}>
            {stats.peakDay}
          </div>
        </div>

        <div className="space-y-0.5">
          <span className="text-[10px] font-bold uppercase tracking-wide text-slate-500 block">
            Approved & Enrolled
          </span>
          <div className="flex items-baseline gap-1.5">
            <span className="text-lg font-black text-emerald-600">{stats.approvedInPeriod}</span>
            <span className="text-[11px] text-slate-500 font-semibold">students</span>
          </div>
        </div>
      </div>

      {/* Chart Canvas */}
      <div className="w-full h-[280px] pt-2">
        <ResponsiveContainer width="100%" height="100%">
          {chartType === 'area' ? (
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="totalColor" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563eb" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#2563eb" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="approvedColor" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis 
                dataKey="date" 
                tick={{ fontSize: 11, fill: '#64748b' }} 
                tickLine={false} 
                axisLine={{ stroke: '#e2e8f0' }} 
              />
              <YAxis 
                allowDecimals={false} 
                tick={{ fontSize: 11, fill: '#64748b' }} 
                tickLine={false} 
                axisLine={false} 
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#0f172a', 
                  borderColor: '#1e293b', 
                  borderRadius: '0.75rem', 
                  color: '#f8fafc',
                  fontSize: '12px',
                  boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.3)'
                }}
                labelStyle={{ fontWeight: 'bold', color: '#93c5fd', marginBottom: '4px' }}
              />
              <Legend wrapperStyle={{ paddingTop: '10px', fontSize: '12px' }} />
              <Area 
                type="monotone" 
                dataKey="Total" 
                name="Total Queries" 
                stroke="#2563eb" 
                strokeWidth={2.5} 
                fillOpacity={1} 
                fill="url(#totalColor)" 
              />
              <Area 
                type="monotone" 
                dataKey="Approved" 
                name="Approved Admissions" 
                stroke="#10b981" 
                strokeWidth={2} 
                fillOpacity={1} 
                fill="url(#approvedColor)" 
              />
            </AreaChart>
          ) : chartType === 'bar' ? (
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis 
                dataKey="date" 
                tick={{ fontSize: 11, fill: '#64748b' }} 
                tickLine={false} 
                axisLine={{ stroke: '#e2e8f0' }} 
              />
              <YAxis 
                allowDecimals={false} 
                tick={{ fontSize: 11, fill: '#64748b' }} 
                tickLine={false} 
                axisLine={false} 
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#0f172a', 
                  borderColor: '#1e293b', 
                  borderRadius: '0.75rem', 
                  color: '#f8fafc',
                  fontSize: '12px'
                }}
                labelStyle={{ fontWeight: 'bold', color: '#93c5fd' }}
              />
              <Legend wrapperStyle={{ paddingTop: '10px', fontSize: '12px' }} />
              <Bar dataKey="Total" name="Total Inquiries" fill="#2563eb" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Loans" name="Loan/Credit Card Requests" fill="#f59e0b" radius={[4, 4, 0, 0]} />
            </BarChart>
          ) : (
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis 
                dataKey="date" 
                tick={{ fontSize: 11, fill: '#64748b' }} 
                tickLine={false} 
                axisLine={{ stroke: '#e2e8f0' }} 
              />
              <YAxis 
                allowDecimals={false} 
                tick={{ fontSize: 11, fill: '#64748b' }} 
                tickLine={false} 
                axisLine={false} 
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#0f172a', 
                  borderColor: '#1e293b', 
                  borderRadius: '0.75rem', 
                  color: '#f8fafc',
                  fontSize: '12px'
                }}
                labelStyle={{ fontWeight: 'bold', color: '#93c5fd' }}
              />
              <Legend wrapperStyle={{ paddingTop: '10px', fontSize: '12px' }} />
              <Bar dataKey="New" name="New Unprocessed" stackId="a" fill="#ef4444" radius={[0, 0, 0, 0]} />
              <Bar dataKey="Contacted" name="Contacted / In Review" stackId="a" fill="#3b82f6" radius={[0, 0, 0, 0]} />
              <Bar dataKey="Approved" name="Approved" stackId="a" fill="#10b981" radius={[4, 4, 0, 0]} />
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>

      {/* Footer Legend summary */}
      <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-100 flex-wrap gap-2">
        <span className="flex items-center gap-1.5 font-medium">
          <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
          Real-time query submission tracking updated automatically from MongoDB & local cache.
        </span>
        <span className="font-semibold text-slate-700">
          Total Leads Logged: <strong className="text-slate-900 font-extrabold">{queries.length}</strong>
        </span>
      </div>
    </div>
  );
}
