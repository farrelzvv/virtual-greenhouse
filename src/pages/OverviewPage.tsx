import { Link } from 'react-router-dom';
import {
  Activity,
  Box,
  Camera,
  Droplets,
  Fan,
  Sprout,
  Sun,
  Thermometer,
} from 'lucide-react';
import { useGreenhouse } from '../context/useGreenhouse';
import styles from './Pages.module.css';

export function OverviewPage() {
  const { currentReading, toggleFan, toggleCamera } = useGreenhouse();

  const tempDelta = (
    currentReading.indoorTemperatureC - currentReading.outdoorTemperatureC
  ).toFixed(1);

  return (
    <div className={styles.pageStack}>
      <div className={styles.noticeBanner}>
        <div>
          <span className={styles.noticeStrong}>
            Virtual Mini Smart Greenhouse V1
          </span>{' '}
          — Tabletop research model (60 × 40 × 50 cm, 3 pakcoy plants). All
          telemetry below is{' '}
          <span className={styles.noticeStrong}>DEMO / SIMULATED</span> for UI
          and 3D digital-twin testing.
        </div>
        <div className={styles.actionRow}>
          <Link to="/greenhouse-3d" className={`${styles.btn} ${styles.btnPrimary}`}>
            <Box size={15} />
            Open 3D Greenhouse
          </Link>
          <Link to="/monitoring" className={styles.btn}>
            <Activity size={15} />
            View Charts
          </Link>
        </div>
      </div>

      <section className={styles.cardsGrid} aria-label="Sensor and device summary">
        <article className={styles.card}>
          <div className={styles.cardHeader}>
            <span className={styles.cardLabel}>Indoor Temperature (DHT22)</span>
            <span className={styles.iconBox}>
              <Thermometer size={16} />
            </span>
          </div>
          <p className={styles.metricValue}>
            {currentReading.indoorTemperatureC.toFixed(1)} °C
          </p>
          <p className={styles.metricSub}>
            Outdoor: {currentReading.outdoorTemperatureC.toFixed(1)} °C (Δ{' '}
            {Number(tempDelta) >= 0 ? `+${tempDelta}` : tempDelta} °C)
          </p>
        </article>

        <article className={styles.card}>
          <div className={styles.cardHeader}>
            <span className={styles.cardLabel}>Air Humidity (DHT22)</span>
            <span className={styles.iconBox} style={{ color: '#38bdf8' }}>
              <Droplets size={16} />
            </span>
          </div>
          <p className={styles.metricValue}>
            {currentReading.indoorHumidityPercent.toFixed(1)} %
          </p>
          <p className={styles.metricSub}>
            Outdoor RH: {currentReading.outdoorHumidityPercent.toFixed(1)} %
          </p>
        </article>

        <article className={styles.card}>
          <div className={styles.cardHeader}>
            <span className={styles.cardLabel}>Soil Moisture (Capacitive)</span>
            <span className={styles.iconBox} style={{ color: '#a3e635' }}>
              <Sprout size={16} />
            </span>
          </div>
          <p className={styles.metricValue}>
            {currentReading.soilMoisturePercent.toFixed(1)} %
          </p>
          <p className={styles.metricSub}>
            Target pakcoy media range: 55% – 75%
          </p>
        </article>

        <article className={styles.card}>
          <div className={styles.cardHeader}>
            <span className={styles.cardLabel}>Light Intensity (BH1750)</span>
            <span className={styles.iconBox} style={{ color: '#fbbf24' }}>
              <Sun size={16} />
            </span>
          </div>
          <p className={styles.metricValue}>
            {currentReading.lightIntensityLux.toLocaleString()} lux
          </p>
          <p className={styles.metricSub}>
            Mounted on upper center crossbeam
          </p>
        </article>

        <article className={styles.card}>
          <div className={styles.cardHeader}>
            <span className={styles.cardLabel}>Ventilation Fan</span>
            <span className={styles.iconBox}>
              <Fan size={16} />
            </span>
          </div>
          <p className={styles.metricValue}>{currentReading.fanStatus}</p>
          <div className={styles.actionRow}>
            <button
              type="button"
              onClick={toggleFan}
              className={`${styles.btn} ${
                currentReading.fanStatus === 'ON' ? styles.btnPrimary : ''
              }`}
            >
              Turn {currentReading.fanStatus === 'ON' ? 'OFF' : 'ON'}
            </button>
          </div>
        </article>

        <article className={styles.card}>
          <div className={styles.cardHeader}>
            <span className={styles.cardLabel}>Virtual Camera</span>
            <span className={styles.iconBox} style={{ color: '#38bdf8' }}>
              <Camera size={16} />
            </span>
          </div>
          <p className={styles.metricValue}>{currentReading.cameraStatus}</p>
          <div className={styles.actionRow}>
            <button
              type="button"
              onClick={toggleCamera}
              className={`${styles.btn} ${
                currentReading.cameraStatus === 'ONLINE' ? styles.btnPrimary : ''
              }`}
            >
              Set {currentReading.cameraStatus === 'ONLINE' ? 'STANDBY' : 'ONLINE'}
            </button>
          </div>
        </article>
      </section>

      <section className={styles.card}>
        <div className={styles.cardHeader}>
          <span className={styles.cardLabel}>
            Academic Prototype Scope (Milestone V1)
          </span>
          <span className={styles.metricSub}>No Physical Hardware Active</span>
        </div>
        <div className={styles.cardsGrid}>
          <div className={styles.detailItem}>
            <span className={styles.detailKey}>Enclosure Footprint</span>
            <span className={styles.detailVal}>60 × 40 × 50 cm</span>
          </div>
          <div className={styles.detailItem}>
            <span className={styles.detailKey}>Controller Target</span>
            <span className={styles.detailVal}>ESP32 (Simulated)</span>
          </div>
          <div className={styles.detailItem}>
            <span className={styles.detailKey}>Cultivar</span>
            <span className={styles.detailVal}>Pakcoy (3 Pots)</span>
          </div>
          <div className={styles.detailItem}>
            <span className={styles.detailKey}>Telemetry Source</span>
            <span className={styles.detailVal}>DEMO_SIMULATED</span>
          </div>
        </div>
      </section>
    </div>
  );
}
