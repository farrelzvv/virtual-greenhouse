import type {
  GreenhouseSensorReading,
  IGreenhouseDataSource,
  SimulationConfig,
} from '../types/greenhouse';

function roundTo(value: number, decimals = 1): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

const LIGHT_SCENARIO_BASE: Record<SimulationConfig['lightScenario'], number> = {
  morning: 5800,
  midday: 13200,
  overcast: 3100,
};

const LIGHT_SCENARIO_TEMP_OFFSET: Record<
  SimulationConfig['lightScenario'],
  number
> = {
  morning: 0,
  midday: 2.1,
  overcast: -1.4,
};

/**
 * Deterministic simulated telemetry generator for Virtual Mini Smart Greenhouse V1.
 * Produces smooth, reproducible waveforms so UI charts, 3D scene, and overview cards
 * stay consistent across renders without claiming real hardware telemetry.
 */
class DeterministicSimulationService implements IGreenhouseDataSource {
  public readonly sourceLabel = 'DEMO_SIMULATED' as const;

  public async getInitialHistory(
    count = 24,
  ): Promise<GreenhouseSensorReading[]> {
    const now = Date.now();
    const stepMs = 5 * 60 * 1000; // 5-minute deterministic intervals
    const history: GreenhouseSensorReading[] = [];

    const defaultConfig: SimulationConfig = {
      mode: 'auto',
      intervalMs: 3000,
      lightScenario: 'morning',
      isPaused: false,
    };

    let current: GreenhouseSensorReading = {
      indoorTemperatureC: 27.4,
      indoorHumidityPercent: 72.0,
      outdoorTemperatureC: 25.1,
      outdoorHumidityPercent: 64.5,
      soilMoisturePercent: 63.0,
      lightIntensityLux: 5900,
      fanStatus: 'OFF',
      cameraStatus: 'ONLINE',
      timestamp: new Date(now - count * stepMs).toISOString(),
      dataSource: 'DEMO_SIMULATED',
    };

    for (let i = 0; i < count; i += 1) {
      const pointTime = new Date(now - (count - 1 - i) * stepMs).toISOString();
      current = this.generateNextReading(current, i, defaultConfig, pointTime);
      history.push(current);
    }

    return history;
  }

  public generateNextReading(
    previous: GreenhouseSensorReading,
    stepIndex: number,
    config: SimulationConfig,
    overrideTimestamp?: string,
  ): GreenhouseSensorReading {
    if (config.mode === 'manual') {
      return {
        ...previous,
        timestamp: overrideTimestamp ?? new Date().toISOString(),
        dataSource: 'DEMO_SIMULATED',
      };
    }

    const phase = stepIndex * 0.35;
    const scenarioLux = LIGHT_SCENARIO_BASE[config.lightScenario];
    const scenarioTempOffset = LIGHT_SCENARIO_TEMP_OFFSET[config.lightScenario];

    // Outdoor ambient baseline (smooth deterministic wave)
    const outdoorTemp = clamp(
      25.0 + scenarioTempOffset * 0.5 + Math.sin(phase * 0.6) * 1.1,
      18,
      36,
    );
    const outdoorHumidity = clamp(
      64.0 - Math.sin(phase * 0.6) * 4.2 + Math.cos(phase * 0.3) * 1.5,
      35,
      90,
    );

    // Fan cooling/dehumidifying effect (deterministic physics approximation)
    const fanCooling = previous.fanStatus === 'ON' ? -1.8 : 0.6;
    const fanHumidityShift = previous.fanStatus === 'ON' ? -5.5 : 2.0;

    const targetIndoorTemp =
      outdoorTemp + 2.3 + scenarioTempOffset + fanCooling + Math.sin(phase) * 0.45;
    const indoorTemp = clamp(
      previous.indoorTemperatureC * 0.55 + targetIndoorTemp * 0.45,
      18,
      40,
    );

    const targetIndoorHumidity =
      outdoorHumidity + 7.5 + fanHumidityShift + Math.cos(phase * 0.85) * 2.4;
    const indoorHumidity = clamp(
      previous.indoorHumidityPercent * 0.55 + targetIndoorHumidity * 0.45,
      35,
      96,
    );

    // Soil moisture dries gradually when fan is ON or light is strong, with periodic deterministic curve
    const soilMoisture = clamp(
      62.5 + Math.cos(phase * 0.25) * 4.5 - (previous.fanStatus === 'ON' ? 0.8 : 0),
      20,
      95,
    );

    const lightLux = clamp(
      scenarioLux + Math.sin(phase * 0.7) * 650 + Math.cos(phase * 1.3) * 240,
      200,
      25000,
    );

    return {
      indoorTemperatureC: roundTo(indoorTemp, 1),
      indoorHumidityPercent: roundTo(indoorHumidity, 1),
      outdoorTemperatureC: roundTo(outdoorTemp, 1),
      outdoorHumidityPercent: roundTo(outdoorHumidity, 1),
      soilMoisturePercent: roundTo(soilMoisture, 1),
      lightIntensityLux: Math.round(lightLux),
      fanStatus: previous.fanStatus,
      cameraStatus: previous.cameraStatus,
      timestamp: overrideTimestamp ?? new Date().toISOString(),
      dataSource: 'DEMO_SIMULATED',
    };
  }
}

export const simulationService = new DeterministicSimulationService();
