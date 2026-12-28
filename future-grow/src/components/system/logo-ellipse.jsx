/** The FUTURE GROW mark: an "FG" monogram in a forest-green ellipse with a gold rim. */
import { cn } from '@/lib/utils';

export function LogoEllipse({ width, height, className, style }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 120 80" width={width} height={height}
      className={cn('block shrink-0 select-none', className)} style={style}>
      <ellipse cx="60" cy="40" rx="59" ry="39" fill="#123C32" />
      <ellipse cx="60" cy="40" rx="53" ry="33" fill="none" stroke="#C6A15B" strokeWidth="1.5" />
      <text x="60" y="53" textAnchor="middle" fontFamily="Fraunces, Georgia, serif" fontSize="38" fontWeight="600" fill="#E5D5B5">FG</text>
    </svg>
  );
}

export default LogoEllipse;
