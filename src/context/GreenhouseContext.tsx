import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { simulationService } from '../services/simulationService';
import type {
  CameraStatus,
  FanStatus,
  GreenhouseComponentId,
  GreenhouseSensorReading,
  NumericSensorField,
  SimulationConfig,
} from '../types/greenhouse';
import {
  GreenhouseContext,
  type GreenhouseContextValue,
} from './useGreenhouse';

const MAX_HISTORY_POINTS = 36;

const DEFAULT_CONFIG: SimulationConfig = {
  mode: 'auto',
  intervalMs: 3000,
  lightScenario: 'morning',
  isPaused: false,
};

const FALLBACK_READING: GreenhouseSensorReading = {
  indoorTemperatureC: 27.4,
  indoorHumidityPercent: 72.0,
  outdoorTemperatureC: 25.1,
  outdoorHumidityPercent: 64.5,
  soilMoisturePercent: 63.0,
  lightIntensityLux: 5900,
  fanStatus: 'OFF',
  cameraStatus: 'ONLINE',
  timestamp: new Date().toISOString(),
  dataSource: 'DEMO_SIMULATED',
};

export function GreenhouseProvider({ children }: { children: ReactNode }) {
  const [history, setHistory] = useState<GreenhouseSensorReading[]>([]);
  const [currentReading, setCurrentReading] =
    useState<GreenhouseSensorReading>(FALLBACK_READING);
  const [simulationConfig, setSimulationConfig] =
    useState<SimulationConfig>(DEFAULT_CONFIG);
  const [selectedComponentId, setSelectedComponentId] =
    useState<GreenhouseComponentId | null>('dht22-indoor');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const stepRef = useRef<number>(24);

  useEffect(() => {
    let cancelled = false;

    simulationService
      .getInitialHistory(24)
      .then((initial) => {
        if (cancelled) return;
        if (initial.length === 0) {
          setError('Simulation service returned empty history.');
          setIsLoading(false);
          return;
        }
        setHistory(initial);
        setCurrentReading(initial[initial.length - 1]);
        stepRef.current = initial.length;
        setIsLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(
          err instanceof Error
            ? err.message
            : 'Failed to initialize simulated telemetry.',
        );
        setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const appendReading = useCallback((next: GreenhouseSensorReading) => {
    setCurrentReading(next);
    setHistory((prev) => [...prev.slice(-(MAX_HISTORY_POINTS - 1)), next]);
  }, []);

  const stepSimulationNow = useCallback(() => {
    try {
      stepRef.current += 1;
      setCurrentReading((prev) => {
        const next = simulationService.generateNextReading(
          prev,
          stepRef.current,
          simulationConfig,
        );
        setHistory((hist) => [...hist.slice(-(MAX_HISTORY_POINTS - 1)), next]);
        return next;
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Simulation step failed unexpectedly.',
      );
    }
  }, [simulationConfig]);

  useEffect(() => {
    if (
      isLoading ||
      simulationConfig.isPaused ||
      simulationConfig.mode === 'manual'
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      stepSimulationNow();
    }, simulationConfig.intervalMs);

    return () => window.clearInterval(timer);
  }, [
    isLoading,
    simulationConfig.isPaused,
    simulationConfig.mode,
    simulationConfig.intervalMs,
    stepSimulationNow,
  ]);

  const setFanStatus = useCallback(
    (status: FanStatus) => {
      const next: GreenhouseSensorReading = {
        ...currentReading,
        fanStatus: status,
        timestamp: new Date().toISOString(),
        dataSource: 'DEMO_SIMULATED',
      };
      appendReading(next);
    },
    [currentReading, appendReading],
  );

  const toggleFan = useCallback(() => {
    setFanStatus(currentReading.fanStatus === 'ON' ? 'OFF' : 'ON');
  }, [currentReading.fanStatus, setFanStatus]);

  const setCameraStatus = useCallback(
    (status: CameraStatus) => {
      const next: GreenhouseSensorReading = {
        ...currentReading,
        cameraStatus: status,
        timestamp: new Date().toISOString(),
        dataSource: 'DEMO_SIMULATED',
      };
      appendReading(next);
    },
    [currentReading, appendReading],
  );

  const toggleCamera = useCallback(() => {
    setCameraStatus(
      currentReading.cameraStatus === 'ONLINE' ? 'STANDBY' : 'ONLINE',
    );
  }, [currentReading.cameraStatus, setCameraStatus]);

  const updateManualField = useCallback(
    (field: NumericSensorField, value: number) => {
      if (Number.isNaN(value)) {
        setError(`Invalid numeric value provided for ${field}.`);
        return;
      }
      setError(null);
      setSimulationConfig((prev) =>
        prev.mode === 'manual' ? prev : { ...prev, mode: 'manual' },
      );
      const next: GreenhouseSensorReading = {
        ...currentReading,
        [field]: value,
        timestamp: new Date().toISOString(),
        dataSource: 'DEMO_SIMULATED',
      };
      appendReading(next);
    },
    [currentReading, appendReading],
  );

  const updateSimulationConfig = useCallback(
    (partial: Partial<SimulationConfig>) => {
      setSimulationConfig((prev) => ({ ...prev, ...partial }));
    },
    [],
  );

  const resetSimulation = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    setSimulationConfig(DEFAULT_CONFIG);
    try {
      const initial = await simulationService.getInitialHistory(24);
      setHistory(initial);
      setCurrentReading(initial[initial.length - 1] ?? FALLBACK_READING);
      stepRef.current = initial.length;
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to reset simulation.',
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  const clearError = useCallback(() => setError(null), []);

  const value = useMemo<GreenhouseContextValue>(
    () => ({
      currentReading,
      history,
      simulationConfig,
      selectedComponentId,
      isLoading,
      error,
      setSelectedComponentId,
      toggleFan,
      setFanStatus,
      toggleCamera,
      setCameraStatus,
      updateManualField,
      updateSimulationConfig,
      stepSimulationNow,
      resetSimulation,
      clearError,
    }),
    [
      currentReading,
      history,
      simulationConfig,
      selectedComponentId,
      isLoading,
      error,
      toggleFan,
      setFanStatus,
      toggleCamera,
      setCameraStatus,
      updateManualField,
      updateSimulationConfig,
      stepSimulationNow,
      resetSimulation,
      clearError,
    ],
  );

  return (
    <GreenhouseContext.Provider value={value}>
      {children}
    </GreenhouseContext.Provider>
  );
}
