import { useRef, useState } from 'react';
import { Eye, EyeOff, Fan, RotateCcw, StepForward } from 'lucide-react';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { GreenhouseCanvas } from '../components/three/GreenhouseCanvas';
import { SecondaryCameraView } from '../components/three/SecondaryCameraView';
import { useGreenhouse } from '../context/useGreenhouse';
import {
  COMPONENT_LIST,
  GREENHOUSE_COMPONENTS,
} from '../data/greenhouseComponents';
import type { GreenhouseSensorReading } from '../types/greenhouse';
import styles from './Pages.module.css';

function formatLinkedMetric(
  key: keyof GreenhouseSensorReading,
  reading: GreenhouseSensorReading,
): { label: string; value: string } {
  switch (key) {
    case 'indoorTemperatureC':
      return {
        label: 'Indoor Temp',
        value: `${reading.indoorTemperatureC.toFixed(1)} °C`,
      };
    case 'indoorHumidityPercent':
      return {
        label: 'Indoor Humidity',
        value: `${reading.indoorHumidityPercent.toFixed(1)} %`,
      };
    case 'outdoorTemperatureC':
      return {
        label: 'Outdoor Temp',
        value: `${reading.outdoorTemperatureC.toFixed(1)} °C`,
      };
    case 'outdoorHumidityPercent':
      return {
        label: 'Outdoor Humidity',
        value: `${reading.outdoorHumidityPercent.toFixed(1)} %`,
      };
    case 'soilMoisturePercent':
      return {
        label: 'Soil Moisture',
        value: `${reading.soilMoisturePercent.toFixed(1)} %`,
      };
    case 'lightIntensityLux':
      return {
        label: 'Light Intensity',
        value: `${reading.lightIntensityLux.toLocaleString()} lux`,
      };
    case 'fanStatus':
      return { label: 'Fan State', value: reading.fanStatus };
    case 'cameraStatus':
      return { label: 'Camera State', value: reading.cameraStatus };
    case 'timestamp':
      return {
        label: 'Last Update',
        value: new Date(reading.timestamp).toLocaleTimeString(),
      };
    default:
      return { label: String(key), value: String(reading[key]) };
  }
}

export function Greenhouse3DPage() {
  const {
    currentReading,
    selectedComponentId,
    setSelectedComponentId,
    toggleFan,
    toggleCamera,
    stepSimulationNow,
  } = useGreenhouse();

  const [showLabels, setShowLabels] = useState(true);
  const controlsRef = useRef<OrbitControlsImpl | null>(null);

  const selectedInfo = selectedComponentId
    ? GREENHOUSE_COMPONENTS[selectedComponentId]
    : null;

  const handleResetView = () => {
    if (controlsRef.current) {
      controlsRef.current.object.position.set(7.2, 5.1, 7.6);
      controlsRef.current.target.set(0, 2.0, 0);
      controlsRef.current.update();
    }
  };

  return (
    <div className={styles.pageStack}>
      <div className={styles.greenhouseLayout}>
        {/* Primary 3D Greenhouse Viewport */}
        <section className={styles.stagePanel} aria-label="Interactive 3D greenhouse">
          <div className={styles.stageToolbar}>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              <strong>Scale:</strong> 60 × 40 × 50 cm (1 unit = 10 cm) • Drag to
              orbit, scroll to zoom, right-drag to pan
            </div>
            <div className={styles.actionRow}>
              <button
                type="button"
                className={styles.btn}
                onClick={() => setShowLabels((v) => !v)}
              >
                {showLabels ? <EyeOff size={14} /> : <Eye size={14} />}
                {showLabels ? 'Hide Labels' : 'Show Labels'}
              </button>

              <button
                type="button"
                className={styles.btn}
                onClick={handleResetView}
              >
                <RotateCcw size={14} />
                Reset View
              </button>

              <button
                type="button"
                className={`${styles.btn} ${
                  currentReading.fanStatus === 'ON' ? styles.btnPrimary : ''
                }`}
                onClick={toggleFan}
              >
                <Fan size={14} />
                Fan: {currentReading.fanStatus}
              </button>

              <button
                type="button"
                className={styles.btn}
                onClick={stepSimulationNow}
                title="Advance one simulated step"
              >
                <StepForward size={14} />
                Step
              </button>
            </div>
          </div>

          <div className={styles.canvasWrap}>
            <GreenhouseCanvas
              showLabels={showLabels}
              controlsRef={controlsRef}
            />
          </div>

          <div className={styles.componentStrip} aria-label="Quick component selector">
            {COMPONENT_LIST.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedComponentId(item.id)}
                className={`${styles.chip} ${
                  selectedComponentId === item.id ? styles.chipActive : ''
                }`}
              >
                {item.shortLabel}
              </button>
            ))}
          </div>
        </section>

        {/* Right Column: Component Inspector + Secondary Virtual Camera */}
        <aside className={styles.inspectorCol}>
          <section className={styles.card} aria-label="Selected component details">
            {selectedInfo ? (
              <>
                <div className={styles.cardHeader}>
                  <span className={styles.cardLabel}>
                    {selectedInfo.category.toUpperCase()} INSPECTOR
                  </span>
                  <span
                    style={{
                      fontSize: '0.72rem',
                      color: 'var(--accent-leaf)',
                      fontFamily: 'var(--font-mono)',
                    }}
                  >
                    DEMO / SIMULATED
                  </span>
                </div>

                <h2 style={{ margin: 0, fontSize: '1.08rem' }}>
                  {selectedInfo.name}
                </h2>
                <p
                  style={{
                    margin: 0,
                    fontSize: '0.83rem',
                    color: 'var(--text-secondary)',
                  }}
                >
                  {selectedInfo.description}
                </p>

                <div className={styles.detailList}>
                  <div className={styles.detailItem}>
                    <span className={styles.detailKey}>Mounting</span>
                    <span className={styles.detailVal}>
                      {selectedInfo.locationLabel}
                    </span>
                  </div>
                  <div className={styles.detailItem}>
                    <span className={styles.detailKey}>Planned Bus/Pin</span>
                    <span className={styles.detailVal}>
                      {selectedInfo.plannedInterface}
                    </span>
                  </div>

                  {selectedInfo.linkedMetrics.map((metricKey) => {
                    const formatted = formatLinkedMetric(
                      metricKey,
                      currentReading,
                    );
                    return (
                      <div key={metricKey} className={styles.detailItem}>
                        <span className={styles.detailKey}>
                          {formatted.label}
                        </span>
                        <span
                          className={styles.detailVal}
                          style={{ color: 'var(--accent-leaf)', fontWeight: 700 }}
                        >
                          {formatted.value}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {selectedInfo.id === 'fan' && (
                  <button
                    type="button"
                    onClick={toggleFan}
                    className={`${styles.btn} ${styles.btnPrimary}`}
                    style={{ marginTop: '0.25rem' }}
                  >
                    <Fan size={15} />
                    Toggle Ventilation Fan ({currentReading.fanStatus})
                  </button>
                )}

                {selectedInfo.id === 'camera' && (
                  <button
                    type="button"
                    onClick={toggleCamera}
                    className={`${styles.btn} ${styles.btnPrimary}`}
                    style={{ marginTop: '0.25rem' }}
                  >
                    Set Camera{' '}
                    {currentReading.cameraStatus === 'ONLINE'
                      ? 'STANDBY'
                      : 'ONLINE'}
                  </button>
                )}
              </>
            ) : (
              <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
                Click any sensor, controller, fan, camera, or pakcoy plant in
                the 3D scene to inspect its simulated data.
              </p>
            )}
          </section>

          <SecondaryCameraView />
        </aside>
      </div>
    </div>
  );
}
