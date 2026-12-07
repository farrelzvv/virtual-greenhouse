import type {
  DeviceConfigPlaceholder,
  GreenhouseComponentId,
  GreenhouseComponentInfo,
} from '../types/greenhouse';

/**
 * Scene scale: 1 Three.js unit = 10 cm.
 * Physical tabletop prototype: 60 cm (X) x 50 cm (Y) x 40 cm (Z) -> 6.0 x 5.0 x 4.0 units.
 */
export const GREENHOUSE_DIMENSIONS_UNITS = {
  lengthX: 6.0, // 60 cm
  wallHeightY: 3.4, // 34 cm side walls
  ridgeHeightY: 5.0, // 50 cm total height at roof peak
  widthZ: 4.0, // 40 cm
} as const;

export const PROTOTYPE_PLACEHOLDER_CONFIG: DeviceConfigPlaceholder = {
  prototypeDimensionsCm: {
    length: 60,
    width: 40,
    height: 50,
  },
  cropSpecies: 'Brassica rapa subsp. chinensis (Pakcoy)',
  mqttBrokerPlaceholder: 'mqtt://broker.placeholder.local:1883 (Not active in V1)',
  backendEndpointPlaceholder: 'https://api.placeholder.local/v1/telemetry (Not active in V1)',
  databasePlaceholder: 'PostgreSQL Timeseries Table (Not active in V1)',
};

export const GREENHOUSE_COMPONENTS: Record<
  GreenhouseComponentId,
  GreenhouseComponentInfo
> = {
  'dht22-indoor': {
    id: 'dht22-indoor',
    name: 'Indoor DHT22 Sensor',
    shortLabel: 'DHT22 In',
    category: 'sensor',
    locationLabel: 'Interior rear frame (26 cm height)',
    description:
      'Monitors indoor air temperature (°C) and relative humidity (%) inside the enclosed microclimate around the pakcoy canopy.',
    plannedInterface: 'GPIO 4 (Single-wire digital, 3.3V)',
    linkedMetrics: ['indoorTemperatureC', 'indoorHumidityPercent'],
    scenePosition: [-1.45, 2.55, -1.78],
  },
  'dht22-outdoor': {
    id: 'dht22-outdoor',
    name: 'Outdoor DHT22 Sensor',
    shortLabel: 'DHT22 Out',
    category: 'sensor',
    locationLabel: 'Exterior right frame post (22 cm height)',
    description:
      'Measures ambient room temperature and humidity outside the enclosure as a reference baseline for ventilation effectiveness.',
    plannedInterface: 'GPIO 5 (Single-wire digital, 3.3V)',
    linkedMetrics: ['outdoorTemperatureC', 'outdoorHumidityPercent'],
    scenePosition: [3.16, 2.2, 0.85],
  },
  'soil-moisture': {
    id: 'soil-moisture',
    name: 'Capacitive Soil Moisture Probe',
    shortLabel: 'Soil Probe',
    category: 'sensor',
    locationLabel: 'Inserted in Pot 2 growing media',
    description:
      'Corrosion-resistant capacitive probe estimating volumetric moisture content in the coco-peat/compost growing medium.',
    plannedInterface: 'GPIO 34 (ADC1 Analog Input, 3.3V)',
    linkedMetrics: ['soilMoisturePercent'],
    scenePosition: [0.32, 1.05, 0.25],
  },
  bh1750: {
    id: 'bh1750',
    name: 'BH1750 Light Intensity Sensor',
    shortLabel: 'BH1750 Lux',
    category: 'sensor',
    locationLabel: 'Upper center crossbeam (38 cm height)',
    description:
      'Digital ambient light sensor measuring illuminance (lux) above the pakcoy leaves to track photosynthetic light availability.',
    plannedInterface: 'I2C Bus (SDA: GPIO 21, SCL: GPIO 22, 0x23)',
    linkedMetrics: ['lightIntensityLux'],
    scenePosition: [0, 3.72, 0],
  },
  esp32: {
    id: 'esp32',
    name: 'ESP32 Development Board',
    shortLabel: 'ESP32 MCU',
    category: 'controller',
    locationLabel: 'Exterior left-front control bracket',
    description:
      'Main microcontroller node planned to read all sensors, drive the ventilation relay/PWM, and publish telemetry in future hardware milestones.',
    plannedInterface: 'Wi-Fi / USB-C / 3.3V Logic Controller',
    linkedMetrics: ['timestamp'],
    scenePosition: [-3.16, 1.35, 1.05],
  },
  fan: {
    id: 'fan',
    name: 'Ventilation Fan (5V/12V DC)',
    shortLabel: 'Vent Fan',
    category: 'actuator',
    locationLabel: 'Right side wall exhaust vent (24 cm height)',
    description:
      'Compact axial fan that exchanges warm humid indoor air with cooler ambient air. Click the 3D fan or toggle button to switch ON/OFF.',
    plannedInterface: 'GPIO 25 (MOSFET / Relay driver)',
    linkedMetrics: ['fanStatus', 'indoorTemperatureC', 'indoorHumidityPercent'],
    scenePosition: [2.98, 2.45, -0.35],
  },
  camera: {
    id: 'camera',
    name: 'Virtual Greenhouse Camera',
    shortLabel: 'Camera',
    category: 'sensor',
    locationLabel: 'Upper front-left interior corner',
    description:
      'Internal visual monitoring camera angled toward the pakcoy pots. Powers the secondary virtual camera viewport in V1.',
    plannedInterface: 'ESP32-CAM / USB UVC Stream (Simulated in V1)',
    linkedMetrics: ['cameraStatus'],
    scenePosition: [-2.45, 3.15, 1.5],
  },
  'pakcoy-1': {
    id: 'pakcoy-1',
    name: 'Pakcoy Specimen #1 (Left)',
    shortLabel: 'Pakcoy 1',
    category: 'plant',
    locationLabel: 'Left cultivation pot',
    description:
      'Simulated leafy pakcoy plant growing in organic soil media. Thrives in 20–28 °C, 60–80% RH, and moderate-high indirect light.',
    plannedInterface: 'Biological specimen (Visual inspection)',
    linkedMetrics: ['indoorTemperatureC', 'lightIntensityLux'],
    scenePosition: [-1.75, 0.9, 0.1],
  },
  'pakcoy-2': {
    id: 'pakcoy-2',
    name: 'Pakcoy Specimen #2 (Center)',
    shortLabel: 'Pakcoy 2',
    category: 'plant',
    locationLabel: 'Center cultivation pot (monitored by soil probe)',
    description:
      'Primary monitored pakcoy pot containing the capacitive soil moisture probe.',
    plannedInterface: 'Paired with Capacitive Soil Probe',
    linkedMetrics: ['soilMoisturePercent', 'indoorHumidityPercent'],
    scenePosition: [0, 0.9, -0.15],
  },
  'pakcoy-3': {
    id: 'pakcoy-3',
    name: 'Pakcoy Specimen #3 (Right)',
    shortLabel: 'Pakcoy 3',
    category: 'plant',
    locationLabel: 'Right cultivation pot (near exhaust vent)',
    description:
      'Simulated leafy pakcoy plant positioned near the ventilation airflow path.',
    plannedInterface: 'Biological specimen (Visual inspection)',
    linkedMetrics: ['fanStatus', 'indoorTemperatureC'],
    scenePosition: [1.75, 0.9, 0.15],
  },
};

export const COMPONENT_LIST: GreenhouseComponentInfo[] = Object.values(
  GREENHOUSE_COMPONENTS,
);
