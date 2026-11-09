import { statusMeta } from '../../utils/format.js';
import styles from './ui.module.css';

export default function Badge({ status }) {
  const meta = statusMeta(status);
  return <span className={[styles.bdbadge, styles['bd' + meta.tone]].filter(Boolean).join(' ')}>{meta.label}</span>;
}
