import React, { useState, useEffect } from 'react';
import RiverCanvas from './components/RiverCanvas';
import Controls from './components/Controls';
import StatsPanel from './components/StatsPanel';
import { SimulationInputs, ChartDataPoint } from './types';
import { predictWaterLevel } from './utils/floodModel';

const App: React.FC = () => {
  // Initial Simulation State
  const [inputs, setInputs] = useState<SimulationInputs>({
    upFlow: 290,
    rain: 45,
    dispatch: 45,
  });

  const [waterLevel, setWaterLevel] = useState<number>(10.0);
  const [history, setHistory] = useState<ChartDataPoint[]>([]);

  // Calculate prediction whenever inputs change
  useEffect(() => {
    // Debounce slightly to smooth out rapid slider movements
    const timer = setTimeout(() => {
        const prediction = predictWaterLevel(inputs);
        setWaterLevel(prediction);

        // Update History
        setHistory(prev => {
            const now = new Date();
            const timeStr = `${now.getHours()}:${now.getMinutes()}:${now.getSeconds()}`;
            const newPoint: ChartDataPoint = {
                time: timeStr,
                waterLevel: prediction,
                flow: inputs.upFlow,
                rain: inputs.rain
            };
            // Keep last 20 points
            const newHistory = [...prev, newPoint];
            if (newHistory.length > 20) newHistory.shift();
            return newHistory;
        });

    }, 50);

    return () => clearTimeout(timer);
  }, [inputs]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-slate-800 pb-6">
            <div>
                <h1 className="text-3xl md:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-300">
                    长江洪水模拟预测系统
                </h1>
                <p className="text-slate-400 mt-2 text-sm md:text-base">
                    基于深度学习的实时水文分析与预测建模系统
                </p>
            </div>
            <div className="mt-4 md:mt-0 flex items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-blue-900/50 border border-blue-800 text-blue-300 text-xs font-mono">
                    模型: 梯度提升-V2
                </span>
                <span className="px-3 py-1 rounded-full bg-slate-800 border border-slate-700 text-slate-400 text-xs font-mono">
                    实时连接
                </span>
            </div>
        </header>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
            {/* Left Col: Controls */}
            <div className="xl:col-span-3">
                <Controls inputs={inputs} setInputs={setInputs} />
                
                {/* Information Card */}
                <div className="mt-6 bg-slate-800/50 p-6 rounded-xl border border-slate-700/50 text-sm text-slate-400">
                    <h4 className="font-semibold text-slate-200 mb-2">关于系统</h4>
                    <p className="mb-2">
                        本系统使用基于2020-2025年长江流域历史数据训练的回归模型。
                    </p>
                    <ul className="list-disc ml-4 space-y-1">
                        <li>左岸: 大通镇 (海拔 14米)</li>
                        <li>右岸: 平江县 (海拔 16米)</li>
                        <li>警戒水位: 14.4米</li>
                    </ul>
                </div>
            </div>

            {/* Right Col: Visuals & Stats */}
            <div className="xl:col-span-9">
                {/* The Big Visualizer */}
                <RiverCanvas waterLevel={waterLevel} rainIntensity={inputs.rain} />
                
                {/* Stats & Charts */}
                <StatsPanel history={history} currentLevel={waterLevel} />
            </div>
        </div>
      </div>
    </div>
  );
};

export default App;