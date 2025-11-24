export interface SimulationInputs {
  upFlow: number;   // 亿m³
  rain: number;     // mm
  dispatch: number; // 亿m³
}

export interface SimulationState {
  waterLevel: number;
  timestamp: string;
}

export interface Village {
  id: string;
  name: string;
  elevation: number; // Height of the ground
  positionX: number; // Percentage 0-100
  houseHeight: number;
}

export interface ChartDataPoint {
  time: string;
  waterLevel: number;
  flow: number;
  rain: number;
}

export const CONSTANTS = {
  WARNING_LEVEL: 14.4,
  DANGER_LEVEL: 16.0,
  BASE_LEVEL: 10.0,
  MAX_RENDER_HEIGHT: 20.0,
};