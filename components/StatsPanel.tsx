import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { ChartDataPoint, CONSTANTS } from '../types';
import { getRiskLevel } from '../utils/floodModel';

interface StatsPanelProps {
  history: ChartDataPoint[];
  currentLevel: number;
}

const StatsPanel: React.FC<StatsPanelProps> = ({ history, currentLevel }) => {
  const risk = getRiskLevel(currentLevel);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
      {/* Current Status Card */}
      <div className="lg:col-span-1 bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-lg flex flex-col justify-center">
        <h3 className="text-gray-400 text-sm font-medium uppercase tracking-wider mb-2">实时水位监测</h3>
        <div className="flex items-end gap-3 mb-4">
            <span className="text-6xl font-extrabold text-white tracking-tighter">
                {currentLevel.toFixed(2)}
            </span>
            <span className="text-xl text-gray-500 mb-2">米</span>
        </div>
        
        <div className={`flex items-center gap-2 px-4 py-3 rounded-lg bg-slate-900 border ${currentLevel >= CONSTANTS.WARNING_LEVEL ? 'border-red-900' : 'border-slate-600'}`}>
            <div className={`w-3 h-3 rounded-full ${risk.color.replace('text-', 'bg-')}`}></div>
            <span className={`font-bold ${risk.color}`}>{risk.label} 状态</span>
        </div>

        <div className="mt-6 space-y-2">
            <div className="flex justify-between text-sm">
                <span className="text-gray-400">警戒水位阈值</span>
                <span className="text-orange-400 font-mono">{CONSTANTS.WARNING_LEVEL.toFixed(1)}米</span>
            </div>
            <div className="flex justify-between text-sm">
                <span className="text-gray-400">危险水位阈值</span>
                <span className="text-red-500 font-mono">{CONSTANTS.DANGER_LEVEL.toFixed(1)}米</span>
            </div>
        </div>
      </div>

      {/* Charts */}
      <div className="lg:col-span-2 bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-lg h-[300px]">
        <h3 className="text-gray-400 text-sm font-medium uppercase tracking-wider mb-4">水位变化历史</h3>
        <ResponsiveContainer width="100%" height="85%">
          <AreaChart data={history}>
            <defs>
              <linearGradient id="colorLevel" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="time" stroke="#94a3b8" fontSize={12} tick={false} />
            <YAxis 
                domain={[CONSTANTS.BASE_LEVEL - 2, CONSTANTS.MAX_RENDER_HEIGHT]} 
                stroke="#94a3b8" 
                fontSize={12} 
            />
            <Tooltip 
                contentStyle={{ backgroundColor: '#1e293b', borderColor: '#475569', color: '#f1f5f9' }}
                itemStyle={{ color: '#bae6fd' }}
                labelStyle={{ color: '#94a3b8' }}
                formatter={(value: number) => [`${value.toFixed(2)} 米`, '水位']}
                labelFormatter={(label) => `时间: ${label}`}
            />
            <Area 
                type="monotone" 
                dataKey="waterLevel" 
                stroke="#3b82f6" 
                fillOpacity={1} 
                fill="url(#colorLevel)" 
                animationDuration={500}
            />
            {/* Reference Line for Warning */}
            <line x1="0" y1={CONSTANTS.WARNING_LEVEL} x2="100%" y2={CONSTANTS.WARNING_LEVEL} stroke="red" strokeDasharray="3 3"/>
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default StatsPanel;