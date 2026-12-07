import { Pause, Play, StepForward } from 'lucide-react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useGreenhouse } from '../context/useGreenhouse';
import styles from './Pages.module.css';

export function MonitoringPage() {
  const {
    currentReading,
    history,
    simulationConfig,
    updateSimulationConfig,
    stepSimulationNow,
  } = useGreenhouse();

  const chartData = history.map((item) => ({
    ...item,
    timeLabel: new Date(item.timestamp).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }),
  }));

  const recentRows = [...history].reverse().slice(0, 8);

  return (
    <div className={styles.pageStack}>
      <div className={styles.noticeBanner}>
        <div>
          <span className={styles.noticeStrong}>
            Simulated Telemetry Stream
          </span>{' '}
          — Charts read directly from the shared{' '}
          <code>GreenhouseContext</code> buffer (strictly DEMO/SIMULATED data).
        </div>

        <div className={styles.actionRow}>
          <button
            type="button"
            className={styles.btn}
            onClick={() =>
              updateSimulationConfig({ isPaused: !simulationConfig.isPaused })
            }
          >
            {simulationConfig.isPaused ? (
              <>
                <Play size={14} /> Resume Auto
              </>
            ) : (
              <>
                <Pause size={14} /> Pause Auto
              </>
            )}
          </button>

          <button
            type="button"
            className={`${styles.btn} ${styles.btnPrimary}`}
            onClick={stepSimulationNow}
          >
            <StepForward size={14} />
            Sample Step
          </button>
        </div>
      </div>

      {/* Current snapshot KPI strip */}
      <section className={styles.cardsGrid}>
        <div className={styles.card}>
          <span className={styles.cardLabel}>Indoor / Outdoor Temp</span>
          <p className={styles.metricValue} style={{ fontSize: '1.35rem' }}>
            {currentReading.indoorTemperatureC.toFixed(1)}°C /{' '}
            {currentReading.outdoorTemperatureC.toFixed(1)}°C
          </p>
        </div>
        <div className={styles.card}>
          <span className={styles.cardLabel}>Indoor / Outdoor Humidity</span>
          <p className={styles.metricValue} style={{ fontSize: '1.35rem' }}>
            {currentReading.indoorHumidityPercent.toFixed(1)}% /{' '}
            {currentReading.outdoorHumidityPercent.toFixed(1)}%
          </p>
        </div>
        <div className={styles.card}>
          <span className={styles.cardLabel}>Soil Moisture</span>
          <p className={styles.metricValue} style={{ fontSize: '1.35rem' }}>
            {currentReading.soilMoisturePercent.toFixed(1)} %
          </p>
        </div>
        <div className={styles.card}>
          <span className={styles.cardLabel}>Light Intensity</span>
          <p className={styles.metricValue} style={{ fontSize: '1.35rem' }}>
            {currentReading.lightIntensityLux.toLocaleString()} lux
          </p>
        </div>
      </section>

      {/* Time-series charts */}
      <section className={styles.chartsGrid}>
        <article className={styles.chartCard}>
          <div className={styles.cardHeader}>
            <span className={styles.cardLabel}>
              Temperature — Indoor vs Outdoor (°C)
            </span>
          </div>
          <div className={styles.chartBox}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid stroke="rgba(157,190,168,0.12)" strokeDasharray="3 3" />
                <XAxis dataKey="timeLabel" stroke="#708578" fontSize={11} />
                <YAxis stroke="#708578" fontSize={11} domain={['auto', 'auto']} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#111d17',
                    borderColor: 'rgba(157,190,168,0.3)',
                    color: '#edf3ef',
                    fontSize: '12px',
                  }}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="indoorTemperatureC"
                  name="Indoor DHT22 (°C)"
                  stroke="#4ade80"
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="outdoorTemperatureC"
                  name="Outdoor DHT22 (°C)"
                  stroke="#cbb392"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className={styles.chartCard}>
          <div className={styles.cardHeader}>
            <span className={styles.cardLabel}>
              Relative Humidity — Indoor vs Outdoor (%)
            </span>
          </div>
          <div className={styles.chartBox}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid stroke="rgba(157,190,168,0.12)" strokeDasharray="3 3" />
                <XAxis dataKey="timeLabel" stroke="#708578" fontSize={11} />
                <YAxis stroke="#708578" fontSize={11} domain={[30, 100]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#111d17',
                    borderColor: 'rgba(157,190,168,0.3)',
                    color: '#edf3ef',
                    fontSize: '12px',
                  }}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="indoorHumidityPercent"
                  name="Indoor RH (%)"
                  stroke="#38bdf8"
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="outdoorHumidityPercent"
                  name="Outdoor RH (%)"
                  stroke="#94a3b8"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className={styles.chartCard}>
          <div className={styles.cardHeader}>
            <span className={styles.cardLabel}>
              Capacitive Soil Moisture (%)
            </span>
          </div>
          <div className={styles.chartBox}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid stroke="rgba(157,190,168,0.12)" strokeDasharray="3 3" />
                <XAxis dataKey="timeLabel" stroke="#708578" fontSize={11} />
                <YAxis stroke="#708578" fontSize={11} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#111d17',
                    borderColor: 'rgba(157,190,168,0.3)',
                    color: '#edf3ef',
                    fontSize: '12px',
                  }}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="soilMoisturePercent"
                  name="Soil Moisture (%)"
                  stroke="#a3e635"
                  strokeWidth={2.2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className={styles.chartCard}>
          <div className={styles.cardHeader}>
            <span className={styles.cardLabel}>
              Light Intensity — BH1750 (lux)
            </span>
          </div>
          <div className={styles.chartBox}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid stroke="rgba(157,190,168,0.12)" strokeDasharray="3 3" />
                <XAxis dataKey="timeLabel" stroke="#708578" fontSize={11} />
                <YAxis stroke="#708578" fontSize={11} domain={[0, 'auto']} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#111d17',
                    borderColor: 'rgba(157,190,168,0.3)',
                    color: '#edf3ef',
                    fontSize: '12px',
                  }}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="lightIntensityLux"
                  name="BH1750 (lux)"
                  stroke="#fbbf24"
                  strokeWidth={2.2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </article>
      </section>

      {/* Recent telemetry log */}
      <section className={styles.card}>
        <div className={styles.cardHeader}>
          <span className={styles.cardLabel}>
            Recent Telemetry Samples (DEMO_SIMULATED)
          </span>
          <span className={styles.metricSub}>
            Showing latest {recentRows.length} of {history.length} buffered points
          </span>
        </div>

        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Time</th>
                <th>In Temp</th>
                <th>Out Temp</th>
                <th>In RH</th>
                <th>Out RH</th>
                <th>Soil</th>
                <th>Light</th>
                <th>Fan</th>
                <th>Camera</th>
              </tr>
            </thead>
            <tbody>
              {recentRows.map((row, idx) => (
                <tr key={`${row.timestamp}-${idx}`}>
                  <td>{new Date(row.timestamp).toLocaleTimeString()}</td>
                  <td>{row.indoorTemperatureC.toFixed(1)} °C</td>
                  <td>{row.outdoorTemperatureC.toFixed(1)} °C</td>
                  <td>{row.indoorHumidityPercent.toFixed(1)} %</td>
                  <td>{row.outdoorHumidityPercent.toFixed(1)} %</td>
                  <td>{row.soilMoisturePercent.toFixed(1)} %</td>
                  <td>{row.lightIntensityLux.toLocaleString()} lux</td>
                  <td>{row.fanStatus}</td>
                  <td>{row.cameraStatus}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
