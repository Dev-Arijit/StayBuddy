import { motion } from 'framer-motion';
import clsx from 'clsx';

export default function Card({
  children,
  className = '',
  hover = true,
  padding = 'p-5',
  animate = true,
  ...props
}) {
  const Component = animate ? motion.div : 'div';
  const animateProps = animate ? {
    initial: { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.35, ease: 'easeOut' },
  } : {};

  return (
    <Component
      className={clsx(
        'bg-paper-card rounded-lg border border-line',
        hover && 'transition-all duration-250 hover:-translate-y-0.5 hover:shadow-[0_6px_20px_rgba(26,22,16,0.06)] hover:border-line-dark',
        padding,
        className
      )}
      {...animateProps}
      {...props}
    >
      {children}
    </Component>
  );
}
