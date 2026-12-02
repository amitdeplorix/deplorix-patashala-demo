"use client";

import React from "react";

/**
 * Lightweight 3D-inspired pastel SVG spot illustrations matching the Focusly
 * design language (toy-like soft rounded shapes, dynamic school primary tint).
 */
export function BooksPencilIllustration({ size = 84 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="bk1" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FF9E6D" />
          <stop offset="100%" stopColor="#F27345" />
        </linearGradient>
        <linearGradient id="bk2" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#7DC5FA" />
          <stop offset="100%" stopColor="#569FF2" />
        </linearGradient>
        <linearGradient id="pen" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FF7AA2" />
          <stop offset="100%" stopColor="#E64F7B" />
        </linearGradient>
      </defs>
      <ellipse cx="60" cy="103" rx="44" ry="8" fill="rgba(56,49,91,0.10)" />
      {/* Bottom orange book */}
      <rect x="20" y="72" width="76" height="22" rx="7" fill="url(#bk1)" />
      <rect x="24" y="77" width="66" height="10" rx="4" fill="#FFF9F4" />
      {/* Top blue book */}
      <g transform="rotate(-8 58 60)">
        <rect x="20" y="45" width="76" height="24" rx="8" fill="url(#bk2)" />
        <rect x="25" y="51" width="64" height="10" rx="4" fill="#F2F9FF" />
      </g>
      {/* Pencil */}
      <g transform="rotate(-22 62 42)">
        <rect x="34" y="34" width="52" height="11" rx="5.5" fill="url(#pen)" />
        <polygon points="86,34 97,39.5 86,45" fill="#F9D5A7" />
        <polygon points="93,37.5 97,39.5 93,41.5" fill="#292833" />
      </g>
      {/* Sprout / leaf */}
      <circle cx="96" cy="40" r="10" fill="var(--primary-soft)" />
      <path d="M96 45 C96 36, 102 32, 106 33 C105 39, 100 44, 96 45 Z" fill="#57C982" />
      <path d="M96 45 C96 37, 90 34, 87 35 C88 40, 92 44, 96 45 Z" fill="#77DC9C" />
    </svg>
  );
}

export function TrophyIllustration({ size = 42 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <ellipse cx="32" cy="56" rx="18" ry="4" fill="rgba(56,49,91,0.10)" />
      <path d="M18 14 H46 V26 C46 35 40 41 32 41 C24 41 18 35 18 26 V14 Z" fill="#F6C86B" />
      <path d="M18 18 H12 C12 27 15 30 19 30" stroke="#E9B24A" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M46 18 H52 C52 27 49 30 45 30" stroke="#E9B24A" strokeWidth="3.5" strokeLinecap="round" />
      <rect x="29" y="40" width="6" height="10" rx="2" fill="#E9B24A" />
      <rect x="22" y="49" width="20" height="6" rx="3" fill="#D5982B" />
      <circle cx="28" cy="23" r="4" fill="rgba(255,255,255,0.45)" />
    </svg>
  );
}

export function ChartEaselIllustration({ size = 68 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 96 96" fill="none" aria-hidden="true">
      <ellipse cx="48" cy="84" rx="28" ry="5" fill="rgba(56,49,91,0.10)" />
      <path d="M34 62 L24 82 M62 62 L72 82 M48 62 V80" stroke="#E29E75" strokeWidth="4.5" strokeLinecap="round" />
      <rect x="22" y="20" width="52" height="44" rx="10" fill="#FFFFFF" stroke="#E4EEF7" strokeWidth="3" />
      <rect x="31" y="43" width="8" height="13" rx="3" fill="#57C982" />
      <rect x="44" y="34" width="8" height="22" rx="3" fill="var(--primary)" />
      <rect x="57" y="27" width="8" height="29" rx="3" fill="#F6C86B" />
    </svg>
  );
}

export function SchoolCampusIllustration({ size = 80 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 110 110" fill="none" aria-hidden="true">
      <ellipse cx="55" cy="96" rx="42" ry="7" fill="rgba(56,49,91,0.10)" />
      <rect x="20" y="48" width="70" height="44" rx="12" fill="#FFFFFF" stroke="var(--line)" strokeWidth="2.5" />
      <path d="M16 50 L55 24 L94 50 Z" fill="var(--primary)" />
      <rect x="46" y="64" width="18" height="28" rx="6" fill="var(--dark)" />
      <rect x="28" y="60" width="11" height="12" rx="3.5" fill="var(--secondary)" />
      <rect x="71" y="60" width="11" height="12" rx="3.5" fill="var(--secondary)" />
      <circle cx="55" cy="40" r="6" fill="#FFFFFF" />
      <path d="M55 12 V24" stroke="#E5945A" strokeWidth="3" strokeLinecap="round" />
      <path d="M55 12 L68 16 L55 20 Z" fill="#F6C86B" />
    </svg>
  );
}
