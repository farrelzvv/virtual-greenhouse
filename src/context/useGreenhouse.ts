import { createContext, useContext } from 'react';
import type {
  CameraStatus,
  FanStatus,
  GreenhouseComponentId,
  GreenhouseSensorReading,
  NumericSensorField,
  SimulationConfig,
} from '../types/greenhouse';

export interface GreenhouseContextValue {
  currentReading: GreenhouseSensorReading;
  history: GreenhouseSensorReading[];
  simulationConfig: SimulationConfig;
  selectedComponentId: GreenhouseComponentId | null;
  isLoading: boolean;
  error: string | null;
  setSelectedComponentId: (id: GreenhouseComponentId | null) => void;
  toggleFan: () => void;
  setFanStatus: (status: FanStatus) => void;
  toggleCamera: () => void;
  setCameraStatus: (status: CameraStatus) => void;
  updateManualField: (field: NumericSensorField, value: number) => void;
  updateSimulationConfig: (partial: Partial<SimulationConfig>) => void;
  stepSimulationNow: () => void;
  resetSimulation: () => Promise<void>;
  clearError: () => void;
}

export const GreenhouseContext = createContext<
  GreenhouseContextValue | undefined
>(undefined);

export function useGreenhouse(): GreenhouseContextValue {
  const ctx = useContext(GreenhouseContext);
  if (!ctx) {
    throw new Error('useGreenhouse must be used within a GreenhouseProvider.');
  }
  return ctx;
}
