import clsx from 'clsx';

const variantStyles = {
  success: 'bg-verified/10 text-verified border border-verified/20',
  warning: 'bg-brass/10 text-brass-dim border border-brass/20',
  danger: 'bg-stamp/10 text-stamp border border-stamp/20',
  info: 'bg-brass/10 text-brass-dim border border-brass/20',
  neutral: 'bg-paper-warm text-ink-soft border border-line',
};

export default function Badge({ children, variant = 'info', className = '', dot = false }) {
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-[10px] font-semibold uppercase tracking-wider font-mono',
        variantStyles[variant],
        className
      )}
    >
      {dot && (
        <span className={clsx(
          'w-1.5 h-1.5 rounded-full',
          variant === 'success' && 'bg-verified',
          variant === 'warning' && 'bg-brass',
          variant === 'danger' && 'bg-stamp',
          variant === 'info' && 'bg-brass',
          variant === 'neutral' && 'bg-ink-muted',
        )} />
      )}
      {children}
    </span>
  );
}
