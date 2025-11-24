import React from 'react';
import { SimulationInputs } from '../types';

interface ControlsProps {
  inputs: SimulationInputs;
  setInputs: React.Dispatch<React.SetStateAction<SimulationInputs>>;
}

const Controls: React.FC<ControlsProps> = ({ inputs, setInputs }) => {
  const handleChange = (key: keyof SimulationInputs, value: number) => {
    setInputs((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const InputSlider = ({ 
    label, 
    value, 
    min, 
    max, 
    unit, 
    onChange, 
    color 
  }: { 
    label: string, 
    value: number, 
    min: number, 
    max: number, 
    unit: string, 
    onChange: (val: number) => void,
    color: string 
  }) => (
    <div className="mb-6">
      <div className="flex justify-between items-center mb-2">
        <label className="text-sm font-medium text-gray-300">{label}</label>
        <span className={`text-sm font-bold ${color}`}>
          {value} <span className="text-xs text-gray-500">{unit}</span>
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
      />
    </div>
  );

  return (
    <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-lg">
      <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
        </svg>
        控制参数
      </h2>

      <InputSlider
        label="上游来水量"
        value={inputs.upFlow}
        min={0}
        max={1500}
        unit="亿m³"
        onChange={(v) => handleChange('upFlow', v)}
        color="text-blue-400"
      />

      <InputSlider
        label="降雨强度"
        value={inputs.rain}
        min={0}
        max={400}
        unit="mm"
        onChange={(v) => handleChange('rain', v)}
        color="text-cyan-300"
      />

      <InputSlider
        label="水库调度量"
        value={inputs.dispatch}
        min={-200}
        max={300}
        unit="亿m³"
        onChange={(v) => handleChange('dispatch', v)}
        color="text-emerald-400"
      />

      <div className="mt-4 p-4 bg-slate-900/50 rounded-lg border border-slate-700 text-xs text-gray-400">
        <p>
          <strong className="text-gray-300">注意:</strong> 负调度值表示水库蓄水（拦截洪水），正值表示泄洪。
        </p>
      </div>
    </div>
  );
};

export default Controls;