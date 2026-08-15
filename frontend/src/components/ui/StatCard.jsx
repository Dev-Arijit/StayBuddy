import { motion } from 'framer-motion';
import clsx from 'clsx';

export default function StatCard({
  label,
  value,
  icon: Icon,
  change,
  changeLabel,
  iconColor = 'text-primary',
  iconBg = 'bg-primary/10',
  index = 0,
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.08, ease: 'easeOut' }}
      whileHover={{ y: -2, boxShadow: '0 8px 25px rgba(0, 0, 0, 0.06)' }}
      className="bg-card rounded-[16px] border border-border p-5 transition-colors"
    >
      <div className="flex items-center justify-between mb-3">
        <div className={clsx('w-10 h-10 rounded-[10px] flex items-center justify-center', iconBg)}>
          {Icon && <Icon className={clsx('w-5 h-5', iconColor)} />}
        </div>
        {change !== undefined && (
          <span className={clsx(
            'text-xs font-semibold flex items-center gap-0.5',
            change >= 0 ? 'text-success' : 'text-danger'
          )}>
            {change >= 0 ? '↑' : '↓'}{Math.abs(change)}%
          </span>
        )}
      </div>
      <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-text-muted mb-1">{label}</p>
      <p className="text-[24px] font-bold text-text-primary leading-tight tracking-tight">{value}</p>
      {changeLabel && (
        <p className="text-xs text-text-muted mt-1.5">{changeLabel}</p>
      )}
    </motion.div>
  );
}
