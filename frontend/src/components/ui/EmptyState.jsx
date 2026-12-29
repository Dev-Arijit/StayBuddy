import { motion } from 'framer-motion';
import Button from './Button';

export default function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  actionTo,
}) {
  const ActionComponent = actionTo ? 'a' : 'button';

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="flex flex-col items-center justify-center py-10 px-6"
    >
      {Icon && (
        <div className="w-16 h-16 rounded-full bg-paper-warm flex items-center justify-center mb-5 border border-line">
          <Icon className="w-7 h-7 text-ink-muted" />
        </div>
      )}
      <h3 className="text-lg font-semibold text-ink tracking-tight mb-1.5">{title}</h3>
      {description && (
        <p className="text-sm text-ink-soft text-center max-w-sm mb-5">{description}</p>
      )}
      {(actionLabel && onAction) && (
        <Button onClick={onAction} size="md">
          {actionLabel}
        </Button>
      )}
    </motion.div>
  );
}
