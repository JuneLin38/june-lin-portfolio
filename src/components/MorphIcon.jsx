import { forwardRef } from 'react';
import { MorphIcon as BaseMorphIcon } from 'morphicons/react';

/**
 * Reusable MorphIcon component that wraps morphicons/react.
 * Automatically honors prefers-reduced-motion ("user" policy).
 */
const MorphIcon = forwardRef(function MorphIcon(
  {
    icon,
    size = 18,
    strokeWidth = 2,
    spring = { stiffness: 220, damping: 24, mass: 1 },
    reducedMotion = 'user',
    className = '',
    ...props
  },
  ref
) {
  return (
    <BaseMorphIcon
      ref={ref}
      icon={icon}
      size={size}
      strokeWidth={strokeWidth}
      spring={spring}
      reducedMotion={reducedMotion}
      className={className}
      {...props}
    />
  );
});

export default MorphIcon;
