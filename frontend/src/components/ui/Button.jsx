import { forwardRef } from 'react';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import clsx from 'clsx';

const variants = {
  primary: 'bg-stamp text-white hover:bg-stamp-deep shadow-sm hover:shadow-md hover:shadow-stamp/15',
  secondary: 'bg-transparent text-ink-soft border-[1.5px] border-line hover:border-brass hover:text-brass-dim hover:bg-brass/[0.04]',
  outline: 'bg-transparent text-stamp border-[1.5px] border-stamp/30 hover:bg-stamp/[0.06] hover:border-stamp',
  ghost: 'bg-transparent text-ink-soft hover:bg-paper-warm hover:text-ink',
  danger: 'bg-stamp text-white hover:brightness-110 shadow-sm hover:shadow-md hover:shadow-stamp/15',
};

const sizes = {
  sm: 'px-3 py-1.5 text-xs gap-1.5',
  md: 'px-5 py-2.5 text-sm gap-2',
  lg: 'px-6 py-3 text-sm gap-2',
};

const Button = forwardRef(({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  icon: Icon,
  className = '',
  ...props
}, ref) => {
  return (
    <motion.button
      ref={ref}
      whileHover={!disabled && !loading ? { y: -1 } : {}}
      whileTap={!disabled && !loading ? { scale: 0.98 } : {}}
      disabled={disabled || loading}
      className={clsx(
        'inline-flex items-center justify-center font-semibold rounded-md transition-all duration-200 cursor-pointer',
        'disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {loading ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : Icon ? (
        <Icon className="w-4 h-4" />
      ) : null}
      {children}
    </motion.button>
  );
});

Button.displayName = 'Button';
export default Button;
