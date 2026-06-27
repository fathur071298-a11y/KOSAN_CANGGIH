import * as React from 'react';
import { cn } from '@/lib/utils';

interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string;
}

const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className, label, id, ...props }, ref) => (
    <div className="flex items-center gap-2">
      <input
        type="checkbox"
        id={id}
        ref={ref}
        className={cn(
          'h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary',
          className,
        )}
        {...props}
      />
      {label && (
        <label htmlFor={id} className="text-sm text-muted-foreground cursor-pointer">
          {label}
        </label>
      )}
    </div>
  ),
);
Checkbox.displayName = 'Checkbox';

export { Checkbox };
