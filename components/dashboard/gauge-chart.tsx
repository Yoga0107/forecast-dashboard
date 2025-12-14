'use client';

import React from 'react';

interface GaugeChartProps {
  value: number;
  title: string;
  max?: number;
}

export function GaugeChart({ value, title, max = 100 }: GaugeChartProps) {
  const normalizedValue = Math.min(Math.max(value, 0), max);
  const percentage = (normalizedValue / max) * 100;

  const getColor = (val: number) => {
    if (val < 33) return '#EC4899';
    if (val < 67) return '#FCD34D';
    return '#14B8A6';
  };

  const rotation = (percentage / 100) * 180 - 90;

  return (
    <div className="flex flex-col items-center justify-center p-6 bg-white rounded-xl border shadow-sm">
      <h3 className="text-lg font-semibold mb-6 text-gray-800">{title}</h3>

      <div className="relative w-64 h-32">
        <svg viewBox="0 0 200 120" className="w-full h-full">
          <defs>
            <linearGradient id={`gauge-gradient-${title}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#EC4899" />
              <stop offset="50%" stopColor="#FCD34D" />
              <stop offset="100%" stopColor="#14B8A6" />
            </linearGradient>
          </defs>

          <path
            d="M 30 100 A 70 70 0 0 1 170 100"
            fill="none"
            stroke={`url(#gauge-gradient-${title})`}
            strokeWidth="20"
            strokeLinecap="round"
          />

          <path
            d="M 30 100 A 70 70 0 0 1 170 100"
            fill="none"
            stroke="#E5E7EB"
            strokeWidth="24"
            strokeLinecap="round"
            opacity="0.3"
          />

          <circle cx="100" cy="100" r="8" fill="#3B82F6" />

          <line
            x1="100"
            y1="100"
            x2="100"
            y2="40"
            stroke="#DC2626"
            strokeWidth="4"
            strokeLinecap="round"
            transform={`rotate(${rotation} 100 100)`}
          />

          <text x="30" y="115" fontSize="12" fill="#6B7280" textAnchor="middle">0</text>
          <text x="100" y="25" fontSize="12" fill="#6B7280" textAnchor="middle">50</text>
          <text x="170" y="115" fontSize="12" fill="#6B7280" textAnchor="middle">100</text>
        </svg>

        <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 text-center">
          <div className="text-3xl font-bold text-gray-800">{Math.round(normalizedValue)}%</div>
        </div>
      </div>
    </div>
  );
}
