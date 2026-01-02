
import React from 'react';

export const F4HLogo: React.FC<{ className?: string }> = ({ className = "w-8 h-8" }) => {
  return (
    <svg 
      viewBox="0 0 100 100" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg" 
      className={className}
    >
      <defs>
        <linearGradient id="shieldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#0284c7" />
          <stop offset="100%" stopColor="#22c55e" />
        </linearGradient>
      </defs>
      
      <path 
        d="M50 5 L15 20 V50 C15 75 50 90 50 90 C50 90 85 75 85 50 V20 L50 5Z" 
        fill="url(#shieldGrad)"
      />

      <rect x="35" y="38" width="30" height="10" rx="1" fill="white" />
      <rect x="45" y="28" width="10" height="30" rx="1" fill="white" />
      
      <text 
        x="50" 
        y="47" 
        fontSize="14" 
        fontWeight="900" 
        fill="#0284c7" 
        textAnchor="middle" 
        dominantBaseline="middle"
        style={{ fontFamily: 'Arial, sans-serif' }}
      >
        ₹
      </text>

      <path 
        d="M10 55 Q20 75 60 65 Q85 58 90 40" 
        stroke="#f59e0b" 
        strokeWidth="4" 
        strokeLinecap="round" 
        fill="none"
      />

      <path 
        d="M75 15 H85 M80 10 V20" 
        stroke="#f97316" 
        strokeWidth="4" 
        strokeLinecap="round" 
      />
    </svg>
  );
};
