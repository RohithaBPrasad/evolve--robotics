import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Module } from '@/lib/mockData';
interface ModuleCompletionChartProps {
  modules: Module[];
}
const studyHours: Record<string, number> = {
  'mod-pa-01': 18,
  'mod-pa-02': 14,
  'mod-pa-03': 9,
  'mod-pa-04': 0,
  'mod-pa-05': 0,
  'mod-pa-06': 0,
  'mod-pa-07': 0,
};
interface TooltipPayloadItem {
  value: number;
}
const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: TooltipPayloadItem[]; label?: string }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-border rounded-xl shadow-card p-3">
        <p className="text-xs font-semibold text-foreground mb-1">{label}</p>
        <p className="text-xs text-muted-foreground">
          Study hours: <span className="font-bold text-primary font-tabular">{payload[0].value}h</span>
        </p>
      </div>
    );
  }
  return null;
};
export default function ModuleCompletionChart({ modules }: ModuleCompletionChartProps) {
  const data = modules.map(mod => ({
    name: `M${String(mod.number).padStart(2, '0')}`,
    hours: studyHours[mod.id] || 0,
    status: mod.status,
  }));
  return (
    <ResponsiveContainer width="100%" height={160}>
      <BarChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }} barSize={24}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
        <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }} axisLine={false} tickLine={false} />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: 'var(--muted)', radius: 4 }} />
        <Bar dataKey="hours" radius={[6, 6, 0, 0]}>
          {data.map((entry, index) => (
            <Cell
              key={`bar-cell-${entry.name}`}
              fill={
                entry.status === 'completed' ? 'var(--primary)' :
                entry.status === 'in-progress' ? 'var(--primary-light)' :
                'var(--border)'
              }
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
