import type { ReactNode } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  Activity,
  Box,
  Camera,
  Fan,
  LayoutDashboard,
  Settings,
  Sprout,
} from 'lucide-react';
import { useGreenhouse } from '../../context/useGreenhouse';
import { DemoBadge, ErrorState, LoadingState } from '../common/StateFeedback';
import styles from './AppShell.module.css';

const NAV_ITEMS = [
  { to: '/', label: 'Overview', icon: LayoutDashboard },
  { to: '/greenhouse-3d', label: '3D Greenhouse', icon: Box },
  { to: '/monitoring', label: 'Monitoring', icon: Activity },
  { to: '/settings', label: 'Settings', icon: Settings },
] as const;

const ROUTE_TITLES: Record<string, string> = {
  '/': 'Research Overview',
  '/greenhouse-3d': 'Interactive 3D Mini Greenhouse',
  '/monitoring': 'Sensor Monitoring & Telemetry',
  '/settings': 'Simulation & Device Settings',
};

export function AppShell({ children }: { children: ReactNode }) {
  const location = useLocation();
  const {
    currentReading,
    simulationConfig,
    isLoading,
    error,
    toggleFan,
    resetSimulation,
    clearError,
  } = useGreenhouse();

  const pageTitle = ROUTE_TITLES[location.pathname] ?? 'Mini Smart Greenhouse';
  const formattedTime = new Date(currentReading.timestamp).toLocaleTimeString(
    [],
    { hour: '2-digit', minute: '2-digit', second: '2-digit' },
  );

  return (
    <div className={styles.shell}>
      <aside className={styles.sidebar}>
        <div>
          <div className={styles.brand}>
            <div className={styles.brandIcon}>
              <Sprout size={20} />
            </div>
            <div>
              <p className={styles.brandTitle}>Mini Smart Greenhouse</p>
              <p className={styles.brandSub}>Virtual Prototype V1</p>
            </div>
          </div>

          <nav className={styles.navList} aria-label="Primary navigation">
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`
                }
              >
                <Icon size={17} />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className={styles.sidebarFooter}>
          <div className={styles.specLine}>
            <span>Target Box</span>
            <span className={styles.specVal}>60 × 40 × 50 cm</span>
          </div>
          <div className={styles.specLine}>
            <span>Crop</span>
            <span className={styles.specVal}>Pakcoy (3 Pots)</span>
          </div>
          <div className={styles.specLine}>
            <span>Sim Mode</span>
            <span className={styles.specVal}>
              {simulationConfig.mode === 'manual'
                ? 'Manual'
                : simulationConfig.isPaused
                  ? 'Paused'
                  : 'Auto'}
            </span>
          </div>
        </div>
      </aside>

      <div className={styles.mainArea}>
        <header className={styles.topbar}>
          <div className={styles.topbarLeft}>
            <h1 className={styles.pageHeading}>{pageTitle}</h1>
            <DemoBadge />
          </div>

          <div className={styles.topbarRight}>
            <button
              type="button"
              onClick={toggleFan}
              className={`${styles.pillBtn} ${
                currentReading.fanStatus === 'ON' ? styles.pillBtnOn : ''
              }`}
              title="Toggle simulated ventilation fan"
            >
              <Fan size={14} />
              <span>Fan: {currentReading.fanStatus}</span>
            </button>

            <span
              className={`${styles.pillBtn} ${
                currentReading.cameraStatus === 'ONLINE' ? styles.pillBtnOn : ''
              }`}
            >
              <Camera size={14} />
              <span>Cam: {currentReading.cameraStatus}</span>
            </span>

            <span className={styles.timestamp} title={currentReading.timestamp}>
              Updated {formattedTime}
            </span>
          </div>
        </header>

        <main className={styles.content}>
          {isLoading && <LoadingState />}
          {error && (
            <ErrorState
              message={error}
              onRetry={() => void resetSimulation()}
              onDismiss={clearError}
            />
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
