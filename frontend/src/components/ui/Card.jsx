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
        'bg-card rounded-[16px] border border-border',
        hover && 'transition-all duration-250 hover:-translate-y-1 hover:shadow-[0_8px_25px_rgba(0,0,0,0.08)] hover:border-outline',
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
