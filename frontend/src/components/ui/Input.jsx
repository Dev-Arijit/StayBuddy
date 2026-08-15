import { forwardRef } from "react";
import clsx from "clsx";

const Input = forwardRef(
  ({ label, icon: Icon, error, success, className, ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label className="text-[10px] uppercase tracking-wider text-on-muted block mb-1.5 font-medium">
            {label}
          </label>
        )}
        <div className="relative">
          {Icon && (
            <Icon className="input-icon-left text-on-muted" />
          )}
          <input
            ref={ref}
            className={clsx(
              "input-base w-full text-sm transition-all duration-200",
              Icon && "input-has-icon-left",
              error && "border-danger focus:border-danger focus:ring-danger/20",
              success &&
                "border-emerald-500 focus:border-emerald-500 focus:ring-emerald-500/20",
              className
            )}
            {...props}
          />
        </div>
        {error && (
          <p className="text-[11px] text-danger mt-1 animate-slide-up">
            {error}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";
export default Input;
