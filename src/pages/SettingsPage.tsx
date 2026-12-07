import { RotateCcw, Sliders } from 'lucide-react';
import { useGreenhouse } from '../context/useGreenhouse';
import {
  COMPONENT_LIST,
  PROTOTYPE_PLACEHOLDER_CONFIG,
} from '../data/greenhouseComponents';
import type { NumericSensorField, SimulationConfig } from '../types/greenhouse';
import styles from './Pages.module.css';

interface SliderControlDef {
  field: NumericSensorField;
  label: string;
  unit: string;
  min: number;
  max: number;
  step: number;
}

const SENSOR_SLIDERS: SliderControlDef[] = [
  {
    field: 'indoorTemperatureC',
    label: 'Indoor Temperature (DHT22)',
    unit: '°C',
    min: 18,
    max: 40,
    step: 0.5,
  },
  {
    field: 'indoorHumidityPercent',
    label: 'Indoor Humidity (DHT22)',
    unit: '%',
    min: 30,
    max: 98,
    step: 1,
  },
  {
    field: 'outdoorTemperatureC',
    label: 'Outdoor Temperature (DHT22)',
    unit: '°C',
    min: 18,
    max: 38,
    step: 0.5,
  },
  {
    field: 'outdoorHumidityPercent',
    label: 'Outdoor Humidity (DHT22)',
    unit: '%',
    min: 30,
    max: 95,
    step: 1,
  },
  {
    field: 'soilMoisturePercent',
    label: 'Soil Moisture (Capacitive Probe)',
    unit: '%',
    min: 10,
    max: 95,
    step: 1,
  },
  {
    field: 'lightIntensityLux',
    label: 'Light Intensity (BH1750)',
    unit: 'lux',
    min: 200,
    max: 25000,
    step: 200,
  },
];

export function SettingsPage() {
  const {
    currentReading,
    simulationConfig,
    updateManualField,
    updateSimulationConfig,
    toggleFan,
    toggleCamera,
    resetSimulation,
  } = useGreenhouse();

  return (
    <div className={styles.pageStack}>
      <div className={styles.noticeBanner}>
        <div>
          <span className={styles.noticeStrong}>
            Simulation & UI Testing Controls
          </span>{' '}
          — Adjusting any manual reading switches simulation mode to{' '}
          <code>manual</code> so you can verify Overview cards, 3D states, and
          Monitoring charts deterministically.
        </div>
        <button
          type="button"
          className={styles.btn}
          onClick={() => void resetSimulation()}
        >
          <RotateCcw size={14} />
          Reset Baseline
        </button>
      </div>

      <section className={styles.settingsGrid}>
        {/* Simulation Engine Controls */}
        <article className={styles.card}>
          <div className={styles.cardHeader}>
            <span className={styles.cardLabel}>Simulation Generator Mode</span>
            <Sliders size={16} color="#86efac" />
          </div>

          <div className={styles.controlGroup}>
            <label className={styles.controlHeader} htmlFor="sim-mode">
              <span>Telemetry Mode</span>
              <strong>{simulationConfig.mode.toUpperCase()}</strong>
            </label>
            <select
              id="sim-mode"
              className={styles.selectInput}
              value={simulationConfig.mode}
              onChange={(e) =>
                updateSimulationConfig({
                  mode: e.target.value as SimulationConfig['mode'],
                })
              }
            >
              <option value="auto">
                Auto (Deterministic waveform every interval)
              </option>
              <option value="manual">
                Manual (Hold user test values until changed)
              </option>
            </select>
          </div>

          <div className={styles.controlGroup}>
            <label className={styles.controlHeader} htmlFor="light-scenario">
              <span>Ambient Light Scenario (Auto Mode)</span>
            </label>
            <select
              id="light-scenario"
              className={styles.selectInput}
              value={simulationConfig.lightScenario}
              onChange={(e) =>
                updateSimulationConfig({
                  lightScenario: e.target
                    .value as SimulationConfig['lightScenario'],
                })
              }
            >
              <option value="morning">Morning Indirect (~5,800 lux)</option>
              <option value="midday">Bright Midday (~13,200 lux)</option>
              <option value="overcast">Overcast / Shade (~3,100 lux)</option>
            </select>
          </div>

          <div className={styles.controlGroup}>
            <label className={styles.controlHeader} htmlFor="sim-interval">
              <span>Sampling Interval</span>
            </label>
            <select
              id="sim-interval"
              className={styles.selectInput}
              value={simulationConfig.intervalMs}
              onChange={(e) =>
                updateSimulationConfig({ intervalMs: Number(e.target.value) })
              }
            >
              <option value={1500}>1.5 seconds (Fast UI test)</option>
              <option value={3000}>3 seconds (Default)</option>
              <option value={5000}>5 seconds</option>
              <option value={10000}>10 seconds</option>
            </select>
          </div>

          <div className={styles.actionRow} style={{ marginTop: '0.35rem' }}>
            <button
              type="button"
              onClick={toggleFan}
              className={`${styles.btn} ${
                currentReading.fanStatus === 'ON' ? styles.btnPrimary : ''
              }`}
            >
              Ventilation Fan: {currentReading.fanStatus}
            </button>

            <button
              type="button"
              onClick={toggleCamera}
              className={`${styles.btn} ${
                currentReading.cameraStatus === 'ONLINE' ? styles.btnPrimary : ''
              }`}
            >
              Virtual Camera: {currentReading.cameraStatus}
            </button>
          </div>
        </article>

        {/* Manual Sensor Overrides */}
        <article className={styles.card}>
          <div className={styles.cardHeader}>
            <span className={styles.cardLabel}>
              Manual Sensor Value Overrides (DEMO)
            </span>
          </div>

          {SENSOR_SLIDERS.map(({ field, label, unit, min, max, step }) => {
            const val = currentReading[field];
            return (
              <div key={field} className={styles.controlGroup}>
                <div className={styles.controlHeader}>
                  <label htmlFor={`slider-${field}`}>{label}</label>
                  <span
                    style={{
                      fontFamily: 'var(--font-mono)',
                      color: 'var(--accent-leaf)',
                    }}
                  >
                    {field === 'lightIntensityLux'
                      ? val.toLocaleString()
                      : val.toFixed(1)}{' '}
                    {unit}
                  </span>
                </div>
                <input
                  id={`slider-${field}`}
                  type="range"
                  className={styles.rangeInput}
                  min={min}
                  max={max}
                  step={step}
                  value={val}
                  onChange={(e) =>
                    updateManualField(field, Number(e.target.value))
                  }
                />
              </div>
            );
          })}
        </article>
      </section>

      {/* Hardware & Future Integration Placeholders */}
      <section className={styles.card}>
        <div className={styles.cardHeader}>
          <span className={styles.cardLabel}>
            Device & Future Integration Placeholders (Not Active in V1)
          </span>
          <span className={styles.metricSub}>Prepared for Phase 2 Hardware</span>
        </div>

        <div className={styles.cardsGrid}>
          <div className={styles.detailItem}>
            <span className={styles.detailKey}>Physical Box Dimensions</span>
            <span className={styles.detailVal}>
              {PROTOTYPE_PLACEHOLDER_CONFIG.prototypeDimensionsCm.length} ×{' '}
              {PROTOTYPE_PLACEHOLDER_CONFIG.prototypeDimensionsCm.width} ×{' '}
              {PROTOTYPE_PLACEHOLDER_CONFIG.prototypeDimensionsCm.height} cm
            </span>
          </div>
          <div className={styles.detailItem}>
            <span className={styles.detailKey}>MQTT Broker</span>
            <span className={styles.detailVal}>
              {PROTOTYPE_PLACEHOLDER_CONFIG.mqttBrokerPlaceholder}
            </span>
          </div>
          <div className={styles.detailItem}>
            <span className={styles.detailKey}>Backend API</span>
            <span className={styles.detailVal}>
              {PROTOTYPE_PLACEHOLDER_CONFIG.backendEndpointPlaceholder}
            </span>
          </div>
          <div className={styles.detailItem}>
            <span className={styles.detailKey}>Database</span>
            <span className={styles.detailVal}>
              {PROTOTYPE_PLACEHOLDER_CONFIG.databasePlaceholder}
            </span>
          </div>
        </div>

        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Component</th>
                <th>Category</th>
                <th>Location</th>
                <th>Planned ESP32 Interface</th>
              </tr>
            </thead>
            <tbody>
              {COMPONENT_LIST.filter((c) => c.category !== 'plant').map(
                (comp) => (
                  <tr key={comp.id}>
                    <td>{comp.name}</td>
                    <td>{comp.category}</td>
                    <td>{comp.locationLabel}</td>
                    <td>{comp.plannedInterface}</td>
                  </tr>
                ),
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
