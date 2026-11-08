import { statusMeta } from '../../utils/format.js';
import styles from './Badge.module.css';

export default function Badge({ status }) {
  const meta = statusMeta(status);
  return <span className={[styles.badge, styles[meta.tone]].filter(Boolean).join(' ')}>{meta.label}</span>;
}
