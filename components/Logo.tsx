
import React from 'react';

interface Props {
  className?: string;
  size?: number;
}

const Logo: React.FC<Props> = ({ className = "", size = 32 }) => {
  return (
    <svg 
      width={size} 
      height={size} 
      viewBox="0 0 48 48" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        <linearGradient id="loaderGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#d97706" />
        </linearGradient>
      </defs>
      
      {/* Background Subtle Shape */}
      <circle cx="24" cy="24" r="22" fill="currentColor" fillOpacity="0.05" />

      {/* Main Chassis - Professional Detail */}
      <path d="M12 32H34L36 36H10L12 32Z" fill="url(#loaderGradient)" />
      <path d="M12 28H33L34 32H11L12 28Z" fill="#1e293b" />
      
      {/* Cabin with Glass Effect */}
      <path d="M15 18H25V28H13L15 18Z" fill="#334155" />
      <path d="M17 20H23V26H15.5L17 20Z" fill="#94a3b8" fillOpacity="0.4" />
      
      {/* Engine Bay */}
      <path d="M25 22H33L35 28H25V22Z" fill="#1e293b" />
      
      {/* Front Loader - High Definition */}
      <path d="M33 25L41 25L43 33" stroke="url(#loaderGradient)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M41 33L46 33V39L39 39L41 33Z" fill="url(#loaderGradient)" />
      
      {/* Rear Backhoe (Rétro) - Mechanical Look */}
      <path d="M13 28L7 24L5 14L11 8" stroke="#1e293b" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M9 6L13 4V10L9 12L9 6Z" fill="#1e293b" />
      
      {/* Professional Wheels */}
      <circle cx="16" cy="38" r="6" fill="#0f172a" />
      <circle cx="16" cy="38" r="2.5" fill="#334155" />
      <circle cx="32" cy="38" r="4.5" fill="#0f172a" />
      <circle cx="32" cy="38" r="1.5" fill="#334155" />
    </svg>
  );
};

export default Logo;
