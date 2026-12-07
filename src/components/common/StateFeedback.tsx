import { AlertTriangle, Loader2 } from 'lucide-react';
import styles from './StateFeedback.module.css';

export function LoadingState({
  label = 'Initializing Virtual Mini Smart Greenhouse telemetry...',
}: {
  label?: string;
}) {
  return (
    <div className={styles.stateBox} role="status" aria-live="polite">
      <div className={styles.stateLead}>
        <Loader2 size={18} className={styles.spinner} />
        <div>
          <p className={styles.stateTitle}>{label}</p>
          <p className={styles.stateDetail}>
            Loading deterministic DEMO/SIMULATED sensor baseline...
          </p>
        </div>
      </div>
    </div>
  );
}

export function ErrorState({
  message,
  onRetry,
  onDismiss,
}: {
  message: string;
  onRetry?: () => void;
  onDismiss?: () => void;
}) {
  return (
    <div className={`${styles.stateBox} ${styles.errorBox}`} role="alert">
      <div className={styles.stateLead}>
        <AlertTriangle size={18} color="#f87171" />
        <div>
          <p className={styles.stateTitle}>Simulation Telemetry Notice</p>
          <p className={styles.stateDetail}>{message}</p>
        </div>
      </div>
      <div style={{ display: 'flex', gap: '0.5rem' }}>
        {onRetry && (
          <button type="button" className={styles.retryBtn} onClick={onRetry}>
            Reset Simulation
          </button>
        )}
        {onDismiss && (
          <button type="button" className={styles.retryBtn} onClick={onDismiss}>
            Dismiss
          </button>
        )}
      </div>
    </div>
  );
}

export function DemoBadge({ compact = false }: { compact?: boolean }) {
  return (
    <span
      className={styles.demoBadge}
      title="All readings in Virtual V1 are deterministic simulated demo values, not real ESP32 hardware data."
    >
      <span className={styles.demoDot} />
      {compact ? 'DEMO / SIMULATED' : 'DEMO / SIMULATED DATA • V1'}
    </span>
  );
}
