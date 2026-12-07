export type FanStatus = 'ON' | 'OFF';
export type CameraStatus = 'ONLINE' | 'STANDBY';
export type SimulationMode = 'auto' | 'manual';

/**
 * Centralized sensor telemetry contract for Virtual Mini Smart Greenhouse V1.
 * All readings in V1 are strictly DEMO / SIMULATED.
 */
export interface GreenhouseSensorReading {
  indoorTemperatureC: number;
  indoorHumidityPercent: number;
  outdoorTemperatureC: number;
  outdoorHumidityPercent: number;
  soilMoisturePercent: number;
  lightIntensityLux: number;
  fanStatus: FanStatus;
  cameraStatus: CameraStatus;
  timestamp: string;
  /** Explicit research integrity marker: V1 only emits simulated values. */
  dataSource: 'DEMO_SIMULATED';
}

export type NumericSensorField =
  | 'indoorTemperatureC'
  | 'indoorHumidityPercent'
  | 'outdoorTemperatureC'
  | 'outdoorHumidityPercent'
  | 'soilMoisturePercent'
  | 'lightIntensityLux';

export type GreenhouseComponentId =
  | 'esp32'
  | 'dht22-indoor'
  | 'dht22-outdoor'
  | 'soil-moisture'
  | 'bh1750'
  | 'fan'
  | 'camera'
  | 'pakcoy-1'
  | 'pakcoy-2'
  | 'pakcoy-3';

export type ComponentCategory = 'sensor' | 'actuator' | 'controller' | 'plant';

export interface GreenhouseComponentInfo {
  id: GreenhouseComponentId;
  name: string;
  shortLabel: string;
  category: ComponentCategory;
  locationLabel: string;
  description: string;
  /** Planned pin / bus assignment for future ESP32 hardware integration. */
  plannedInterface: string;
  /** Primary field key in GreenhouseSensorReading when applicable. */
  linkedMetrics: (keyof GreenhouseSensorReading)[];
  /** Relative 3D position in scene units (1 unit = 10 cm). */
  scenePosition: [number, number, number];
}

export interface SimulationConfig {
  mode: SimulationMode;
  intervalMs: number;
  lightScenario: 'morning' | 'midday' | 'overcast';
  isPaused: boolean;
}

export interface DeviceConfigPlaceholder {
  prototypeDimensionsCm: {
    length: number;
    width: number;
    height: number;
  };
  cropSpecies: string;
  mqttBrokerPlaceholder: string;
  backendEndpointPlaceholder: string;
  databasePlaceholder: string;
}

/**
 * Clean abstraction for future hardware/backend data sources (MQTT, REST API, PostgreSQL).
 * V1 implements this contract solely with DeterministicSimulationService.
 */
export interface IGreenhouseDataSource {
  readonly sourceLabel: 'DEMO_SIMULATED';
  getInitialHistory(count: number): Promise<GreenhouseSensorReading[]>;
  generateNextReading(
    previous: GreenhouseSensorReading,
    stepIndex: number,
    config: SimulationConfig,
  ): GreenhouseSensorReading;
}
