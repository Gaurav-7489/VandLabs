import styles from "./Switch.module.css";

export function Switch({ on, set, children }: { on: boolean; set: (on: boolean) => void; children: React.ReactNode }) {
  return (
    <button type="button" role="switch" aria-checked={on} className={styles.switch} onClick={() => set(!on)}>
      <span aria-hidden />
      {children}
    </button>
  );
}
