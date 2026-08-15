import clsx from 'clsx';

const variantStyles = {
  success: 'bg-success/10 text-success border border-success/20',
  warning: 'bg-warning/10 text-warning border border-warning/20',
  danger: 'bg-danger/10 text-danger border border-danger/20',
  info: 'bg-primary/10 text-primary border border-primary/20',
  neutral: 'bg-surface-bright text-text-secondary border border-border',
};

export default function Badge({ children, variant = 'info', className = '', dot = false }) {
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] font-semibold uppercase tracking-wider',
        variantStyles[variant],
        className
      )}
    >
      {dot && (
        <span className={clsx(
          'w-1.5 h-1.5 rounded-full',
          variant === 'success' && 'bg-success',
          variant === 'warning' && 'bg-warning',
          variant === 'danger' && 'bg-danger',
          variant === 'info' && 'bg-primary',
          variant === 'neutral' && 'bg-text-muted',
        )} />
      )}
      {children}
    </span>
  );
}
