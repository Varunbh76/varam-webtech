import React from 'react';

export function BrandLogo({
  companyName = 'VarAm WebTech',
  tagline = '',
  logoUrl = '',
  variant = 'dark',
  size = 'md',
  showText = true,
  className = '',
}) {
  const iconSizes = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-12 h-12',
  };

  const titleSizes = {
    sm: 'text-base',
    md: 'text-lg',
    lg: 'text-2xl',
  };

  const isLightBg = variant === 'light';

  return (
    <div className={`inline-flex items-center gap-3 select-none ${className}`}>
      {logoUrl ? (
        <img
          src={logoUrl}
          alt={`${companyName} logo`}
          className={`${iconSizes[size]} rounded-xl object-contain`}
        />
      ) : (
        <div
          className={`${iconSizes[size]} relative flex items-center justify-center rounded-xl shrink-0 shadow-lg shadow-blue-600/20`}
          style={{
            background: isLightBg ? '#080D1C' : 'linear-gradient(145deg, #0F172A, #080D1C)',
            border: '1px solid rgba(59, 130, 246, 0.38)',
          }}
        >
          <svg
            viewBox="0 0 64 64"
            fill="none"
            className="w-[82%] h-[82%]"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="vwLogoGrad" x1="6" y1="10" x2="58" y2="54" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#3B82F6" />
                <stop offset="50%" stopColor="#7C3AED" />
                <stop offset="100%" stopColor="#06B6D4" />
              </linearGradient>
              <linearGradient id="vwLogoCross" x1="20" y1="36" x2="44" y2="36" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#06B6D4" />
                <stop offset="100%" stopColor="#60A5FA" />
              </linearGradient>
            </defs>
            {/* Geometric V-A-W Monogram */}
            <path
              d="M10 18L21.5 47L29 27L35 41L42.5 21L54 47"
              stroke="url(#vwLogoGrad)"
              strokeWidth="4.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* A crossbar */}
            <path
              d="M22.5 36.5H41.5"
              stroke="url(#vwLogoCross)"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            {/* Spark node */}
            <circle cx="53" cy="16" r="3.6" fill="#06B6D4" />
          </svg>
        </div>
      )}

      {showText && (
        <div className="flex flex-col leading-none">
          <span
            className={`font-display font-bold tracking-tight ${titleSizes[size]} ${
              isLightBg ? 'text-[#080D1C]' : 'text-white'
            }`}
          >
            {companyName.includes('WebTech') ? (
              <>
                {companyName.replace('WebTech', '').trim()}{' '}
                <span className="bg-gradient-to-r from-blue-400 via-violet-400 to-cyan-400 bg-clip-text text-transparent">
                  WebTech
                </span>
              </>
            ) : (
              companyName
            )}
          </span>
          {tagline && (
            <span
              className={`text-[10px] font-medium tracking-wider uppercase mt-1 ${
                isLightBg ? 'text-slate-500' : 'text-slate-400'
              }`}
            >
              {tagline}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
