import React from 'react';

export interface NimboLogoIconProps {
  variant?: 'mini' | 'taskbar';
  color?: string;
  className?: string;
}

const DEFAULT_COLOR = '#6d8b75';

/**
 * Renders the Nimbo cloud mascot icon with dynamic user avatar color.
 */
export const NimboLogoIcon: React.FC<NimboLogoIconProps> = ({
  variant = 'mini',
  color = DEFAULT_COLOR,
  className = '',
}) => {
  const fillColor = color || DEFAULT_COLOR;

  if (variant === 'taskbar') {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 80.54 80.54"
        className={className}
        aria-hidden="true"
      >
        <circle fill="#faf6f0" cx="40.27" cy="40.27" r="40.27" />
        <path
          fill={fillColor}
          stroke="#15110c"
          strokeWidth={4.25}
          d="M23.66,54.92c-8.66,0-13.32-6.66-11.32-13.99.67-5.99,6.66-9.99,12.65-8.66,3.33-8.66,13.99-11.32,21.98-5.99,4-3.33,11.99-1.33,14.65,5.33,6.66.67,9.32,7.99,6.66,14.65-1.33,5.33-6.66,8.66-12.65,8.66h-31.97Z"
        />
        <path
          fill="#15110c"
          d="M33.04,43.85c1.98,0,3.58-1.6,3.58-3.58s-1.6-3.58-3.58-3.58-3.58,1.6-3.58,3.58,1.6,3.58,3.58,3.58Z"
        />
        <path
          fill="#15110c"
          d="M49.3,43.85c1.98,0,3.58-1.6,3.58-3.58s-1.6-3.58-3.58-3.58-3.58,1.6-3.58,3.58,1.6,3.58,3.58,3.58Z"
        />
      </svg>
    );
  }

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 61.68 35.63"
      className={className}
      aria-hidden="true"
    >
      <path
        fill={fillColor}
        stroke="#15110c"
        strokeWidth={4.25}
        d="M13.91,33.51c-8.66,0-13.32-6.66-11.32-13.99.67-5.99,6.66-9.99,12.65-8.66C18.57,2.21,29.22-.46,37.22,4.87c4-3.33,11.99-1.33,14.65,5.33,6.66.67,9.32,7.99,6.66,14.65-1.33,5.33-6.66,8.66-12.65,8.66H13.91Z"
      />
      <path
        fill="#15110c"
        d="M23.29,22.43c1.98,0,3.58-1.6,3.58-3.58s-1.6-3.58-3.58-3.58-3.58,1.6-3.58,3.58,1.6,3.58,3.58,3.58Z"
      />
      <path
        fill="#15110c"
        d="M39.55,22.43c1.98,0,3.58-1.6,3.58-3.58s-1.6-3.58-3.58-3.58-3.58,1.6-3.58,3.58,1.6,3.58,3.58,3.58Z"
      />
    </svg>
  );
};
