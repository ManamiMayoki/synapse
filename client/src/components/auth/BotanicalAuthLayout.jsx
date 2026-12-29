import React from 'react';
import { Link, useLocation } from 'react-router-dom';

/**
 * Shared split-card authentication shell featuring a clean white form area
 * and a layered paper-cut botanical green SVG panel.
 */
export default function BotanicalAuthLayout({ children }) {
  const location = useLocation();
  const isLogin = location.pathname === '/login';
  const isRegister = location.pathname === '/register';

  return (
    <div className="min-h-screen w-full bg-[#F6F8F7] flex items-center justify-center p-4 sm:p-8 relative overflow-hidden">
      {/* Subtle botanical ambient backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 opacity-60"
        style={{
          background:
            'radial-gradient(circle at 82% 20%, rgba(27, 67, 50, 0.08) 0%, transparent 45%), radial-gradient(circle at 15% 85%, rgba(82, 183, 136, 0.08) 0%, transparent 40%)',
        }}
      />

      <div className="relative z-10 w-full max-w-4xl rounded-[28px] bg-white border border-[#E2E8E5] shadow-[0_24px_60px_-15px_rgba(27,67,50,0.14)] overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[540px]">
        {/* Left: Form Area */}
        <div className="lg:col-span-6 p-8 sm:p-12 flex flex-col justify-center bg-white">
          <div className="w-full max-w-sm mx-auto space-y-6">
            {/* Plain SYNAPSE text mark */}
            <div>
              <span className="text-2xl font-extrabold tracking-tight text-[#111827]">
                SYNAPSE
              </span>
            </div>

            {/* Pill Sign In / Register Toggle */}
            <div className="grid grid-cols-2 p-1 rounded-full bg-[#F6F8F7] border border-[#E2E8E5]">
              <Link
                to="/login"
                className={`py-2 rounded-full text-sm font-semibold text-center transition-all ${
                  isLogin
                    ? 'bg-white text-[#1B4332] shadow-sm border border-[#E2E8E5]'
                    : 'text-[#6B7280] hover:text-[#111827]'
                }`}
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className={`py-2 rounded-full text-sm font-semibold text-center transition-all ${
                  isRegister
                    ? 'bg-white text-[#1B4332] shadow-sm border border-[#E2E8E5]'
                    : 'text-[#6B7280] hover:text-[#111827]'
                }`}
              >
                Register
              </Link>
            </div>

            {children}
          </div>
        </div>

        {/* Right: Minimalist Layered Paper-Cut Botanical Graphic */}
        <div
          aria-hidden="true"
          className="hidden lg:block lg:col-span-6 relative bg-[#153527] overflow-hidden"
        >
          <svg
            viewBox="0 0 500 620"
            preserveAspectRatio="xMidYMid slice"
            className="w-full h-full block"
          >
            <defs>
              <linearGradient id="bgForest" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#1B4332" />
                <stop offset="60%" stopColor="#143326" />
                <stop offset="100%" stopColor="#0C2219" />
              </linearGradient>

              <linearGradient id="leafDark" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#2D4A3E" />
                <stop offset="100%" stopColor="#18382A" />
              </linearGradient>

              <linearGradient id="leafMid" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#40916C" />
                <stop offset="100%" stopColor="#1B4332" />
              </linearGradient>

              <linearGradient id="leafSage" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#52B788" />
                <stop offset="100%" stopColor="#2D6A4F" />
              </linearGradient>

              <filter id="cutShadow" x="-25%" y="-25%" width="150%" height="150%">
                <feDropShadow
                  dx="-6"
                  dy="6"
                  stdDeviation="10"
                  floodColor="#06120D"
                  floodOpacity="0.45"
                />
              </filter>

              <filter id="leafShadow" x="-25%" y="-25%" width="150%" height="150%">
                <feDropShadow
                  dx="-3"
                  dy="5"
                  stdDeviation="7"
                  floodColor="#05100B"
                  floodOpacity="0.45"
                />
              </filter>
            </defs>

            {/* Deep Forest Backdrop */}
            <rect width="500" height="620" fill="url(#bgForest)" />

            {/* Back Monstera / Botanical Silhouettes */}
            <g filter="url(#leafShadow)" opacity="0.9">
              <path
                d="M360,30 C445,35 495,115 470,210 C455,195 430,192 412,202 C435,220 455,245 448,280 C425,260 400,255 378,266 C400,288 415,318 402,350 C340,340 285,280 278,195 C270,110 305,27 360,30 Z"
                fill="url(#leafDark)"
              />
              <path
                d="M335,295 C415,285 485,345 495,435 C470,425 445,428 428,442 C455,460 475,490 468,525 C435,505 405,502 382,516 C402,540 412,568 395,595 C325,575 270,515 262,435 C255,365 280,302 335,295 Z"
                fill="#183A2C"
              />
            </g>

            {/* Mid Layered Palm / Fern Fronds */}
            <g filter="url(#leafShadow)">
              <path
                d="M170,250 C225,230 285,240 340,270 C295,275 262,282 238,295 C278,295 322,310 368,342 C318,338 278,342 246,356 C288,365 328,390 362,425 C310,410 266,408 232,418 C272,432 308,460 335,500 C270,475 205,435 162,380 C135,345 135,270 170,250 Z"
                fill="url(#leafMid)"
              />
              <path
                d="M210,120 C268,95 335,105 390,145 C345,148 310,156 285,168 C328,170 375,188 415,222 C365,216 324,220 292,232 C332,244 370,268 400,305 C345,288 295,280 255,286 C205,250 175,160 210,120 Z"
                fill="url(#leafSage)"
                opacity="0.88"
              />
            </g>

            {/* Foreground Dark Botanical Accent Frond */}
            <g filter="url(#leafShadow)">
              <path
                d="M185,430 C230,415 275,432 315,470 C280,468 255,474 235,485 C268,492 298,512 325,545 C282,532 248,530 220,538 C248,552 272,575 288,605 C225,585 168,545 142,498 C128,472 152,442 185,430 Z"
                fill="#2D4A3E"
              />
            </g>

            {/* Layered Paper-Cut White Waves (Left Boundary) */}
            <path
              d="M0,0 L165,0 C135,85 215,145 190,225 C165,305 90,340 120,420 C145,490 225,530 165,620 L0,620 Z"
              fill="#DCE4DF"
              filter="url(#cutShadow)"
            />
            <path
              d="M0,0 L132,0 C102,90 185,152 155,232 C125,312 58,345 88,425 C115,495 190,535 128,620 L0,620 Z"
              fill="#EEF2EF"
              filter="url(#cutShadow)"
            />
            <path
              d="M0,0 L98,0 C70,92 150,158 118,238 C86,318 28,350 56,432 C82,504 150,540 88,620 L0,620 Z"
              fill="#FFFFFF"
              filter="url(#cutShadow)"
            />

            {/* Bottom-right Subtle Organic White Cut Corner */}
            <path
              d="M365,620 C405,545 450,515 500,495 L500,620 Z"
              fill="#F6F8F7"
              filter="url(#cutShadow)"
            />
          </svg>
        </div>
      </div>
    </div>
  );
}
