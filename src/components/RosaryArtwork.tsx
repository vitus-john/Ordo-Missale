import React, { useState } from 'react';
import { Play, Sparkles } from 'lucide-react';
import { RosaryMystery, RosarySceneKey } from '../data/rosary';

interface RosaryMysteryPictureProps {
  mystery: RosaryMystery;
  reducedMotion?: boolean;
  preferAnimatedScene?: boolean;
  className?: string;
}

const SCENE_PALETTES: Record<
  RosarySceneKey,
  { skyTop: string; skyBottom: string; accent: string; gold: string; earth: string }
> = {
  annunciation: { skyTop: '#1E293B', skyBottom: '#475569', accent: '#1D4ED8', gold: '#F59E0B', earth: '#78350F' },
  visitation: { skyTop: '#334155', skyBottom: '#64748B', accent: '#9A3412', gold: '#FBBF24', earth: '#3F6212' },
  nativity: { skyTop: '#0F172A', skyBottom: '#1E3A8A', accent: '#B45309', gold: '#FDE68A', earth: '#451A03' },
  presentation: { skyTop: '#292524', skyBottom: '#57534E', accent: '#991B1B', gold: '#F59E0B', earth: '#78350F' },
  finding_temple: { skyTop: '#1C1917', skyBottom: '#44403C', accent: '#B45309', gold: '#FCD34D', earth: '#78350F' },
  baptism: { skyTop: '#0C4A6E', skyBottom: '#0369A1', accent: '#0284C7', gold: '#FDE047', earth: '#713F12' },
  cana: { skyTop: '#451A03', skyBottom: '#78350F', accent: '#991B1B', gold: '#FBBF24', earth: '#292524' },
  proclamation: { skyTop: '#1E3A8A', skyBottom: '#3B82F6', accent: '#15803D', gold: '#FDE047', earth: '#3F6212' },
  transfiguration: { skyTop: '#312E81', skyBottom: '#4338CA', accent: '#E0E7FF', gold: '#FEF08A', earth: '#1E293B' },
  eucharist: { skyTop: '#2D1414', skyBottom: '#5C1919', accent: '#991B1B', gold: '#FBBF24', earth: '#451A03' },
  agony: { skyTop: '#090D16', skyBottom: '#1E293B', accent: '#365314', gold: '#F59E0B', earth: '#1C1917' },
  scourging: { skyTop: '#1F1215', skyBottom: '#451A22', accent: '#991B1B', gold: '#D97706', earth: '#292524' },
  crowning_thorns: { skyTop: '#241418', skyBottom: '#4C1D24', accent: '#B91C1C', gold: '#F59E0B', earth: '#292524' },
  carrying_cross: { skyTop: '#271C19', skyBottom: '#573B2E', accent: '#991B1B', gold: '#F59E0B', earth: '#44403C' },
  crucifixion: { skyTop: '#0F172A', skyBottom: '#3B1D24', accent: '#991B1B', gold: '#F59E0B', earth: '#1C1917' },
  resurrection: { skyTop: '#1E3A8A', skyBottom: '#D97706', accent: '#F59E0B', gold: '#FEF08A', earth: '#451A03' },
  ascension: { skyTop: '#1E40AF', skyBottom: '#60A5FA', accent: '#93C5FD', gold: '#FDE047', earth: '#3F6212' },
  pentecost: { skyTop: '#450A0A', skyBottom: '#991B1B', accent: '#EA580C', gold: '#FDE047', earth: '#292524' },
  assumption: { skyTop: '#172554', skyBottom: '#1E40AF', accent: '#93C5FD', gold: '#FDE68A', earth: '#1E293B' },
  coronation: { skyTop: '#1E1B4B', skyBottom: '#4C1D95', accent: '#1D4ED8', gold: '#FBBF24', earth: '#312E81' },
};

const AnimatedBiblicalSceneSvg: React.FC<{
  mystery: RosaryMystery;
  reducedMotion?: boolean;
}> = ({ mystery, reducedMotion = false }) => {
  const pal = SCENE_PALETTES[mystery.sceneKey];
  const gradId = `scene-grad-${mystery.id}`;

  return (
    <div
      className={`relative w-full h-full overflow-hidden bg-[#1C1917] ${
        reducedMotion ? 'reduced-motion-active' : ''
      }`}
    >
      <svg
        viewBox="0 0 400 300"
        className="w-full h-full block"
        role="img"
        aria-label={`Sacred illustration of ${mystery.title}`}
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={pal.skyTop} />
            <stop offset="100%" stopColor={pal.skyBottom} />
          </linearGradient>
          <radialGradient id={`${gradId}-halo`} cx="50%" cy="42%" r="48%">
            <stop offset="0%" stopColor={pal.gold} stopOpacity="0.65" />
            <stop offset="60%" stopColor={pal.gold} stopOpacity="0.16" />
            <stop offset="100%" stopColor={pal.gold} stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Sky / Chapel Background */}
        <rect width="400" height="300" fill={`url(#${gradId})`} />

        {/* Architectural Arched Window / Frame */}
        <path
          d="M 40 280 L 40 130 A 160 120 0 0 1 360 130 L 360 280 Z"
          fill="none"
          stroke={pal.gold}
          strokeOpacity="0.28"
          strokeWidth="1.5"
        />

        {/* Radiant Light Halo */}
        <circle
          cx="200"
          cy="126"
          r="118"
          fill={`url(#${gradId}-halo)`}
          className="sacred-rays"
        />

        {/* Ground Horizon */}
        <path
          d="M 0 232 Q 120 218 220 230 T 400 226 L 400 300 L 0 300 Z"
          fill={pal.earth}
          fillOpacity="0.92"
        />

        {/* Scene-Specific Sacred Symbolism */}
        {mystery.sceneKey === 'annunciation' && (
          <g>
            {/* Light beams from upper left */}
            <polygon
              points="75,20 125,20 255,215 190,215"
              fill={pal.gold}
              fillOpacity="0.18"
              className="sacred-glow"
            />
            {/* Dove */}
            <path
              d="M 145 78 Q 160 66 175 78 Q 165 88 158 84 Q 152 92 145 78 Z"
              fill="#FEFCE8"
              className="sacred-float"
            />
            {/* White Lily */}
            <g transform="translate(185, 162)" className="sacred-float">
              <line x1="0" y1="55" x2="0" y2="0" stroke="#A3E635" strokeWidth="2.5" />
              <ellipse cx="-6" cy="0" rx="5" ry="12" transform="rotate(-25 -6 0)" fill="#FFFBEB" />
              <ellipse cx="6" cy="0" rx="5" ry="12" transform="rotate(25 6 0)" fill="#FFFBEB" />
              <ellipse cx="0" cy="-4" rx="4" ry="13" fill="#FFFFFF" />
            </g>
            {/* Virgin Mary Silhouette */}
            <g transform="translate(260, 148)">
              <circle cx="0" cy="0" r="17" fill="none" stroke={pal.gold} strokeWidth="1.5" />
              <path d="M -20 75 Q -16 14 0 14 Q 16 14 22 75 Z" fill="#1D4ED8" />
              <circle cx="0" cy="0" r="10" fill="#FDE68A" />
            </g>
          </g>
        )}

        {mystery.sceneKey === 'visitation' && (
          <g>
            {/* Judean Hills */}
            <path d="M 0 226 Q 110 175 215 218 T 400 205 L 400 250 L 0 250 Z" fill="#3F6212" fillOpacity="0.6" />
            {/* Joyful Sunburst */}
            <circle cx="200" cy="110" r="24" fill={pal.gold} fillOpacity="0.85" className="sacred-glow" />
            {/* Two Embracing Figures */}
            <g transform="translate(175, 148)">
              <circle cx="0" cy="0" r="15" fill="none" stroke={pal.gold} strokeWidth="1.3" />
              <path d="M -18 76 Q -12 16 0 16 Q 14 16 18 76 Z" fill="#1E40AF" />
              <circle cx="0" cy="0" r="9.5" fill="#FDE68A" />
            </g>
            <g transform="translate(224, 152)">
              <path d="M -18 72 Q -12 16 0 16 Q 14 16 18 72 Z" fill="#9A3412" />
              <circle cx="0" cy="0" r="9.5" fill="#FDE68A" />
            </g>
          </g>
        )}

        {mystery.sceneKey === 'nativity' && (
          <g>
            {/* Star of Bethlehem */}
            <g transform="translate(200, 62)" className="sacred-glow">
              <line x1="0" y1="-34" x2="0" y2="34" stroke={pal.gold} strokeWidth="2.5" />
              <line x1="-26" y1="0" x2="26" y2="0" stroke={pal.gold} strokeWidth="2.5" />
              <line x1="-14" y1="-14" x2="14" y2="14" stroke={pal.gold} strokeWidth="1.4" />
              <line x1="14" y1="-14" x2="-14" y2="14" stroke={pal.gold} strokeWidth="1.4" />
              <circle cx="0" cy="0" r="6" fill="#FEFCE8" />
            </g>
            {/* Stable Roof */}
            <path d="M 110 185 L 200 120 L 290 185" fill="none" stroke="#92400E" strokeWidth="5" strokeLinecap="round" />
            {/* Manger Glow */}
            <ellipse cx="200" cy="212" rx="44" ry="18" fill={pal.gold} fillOpacity="0.32" className="sacred-glow" />
            <path d="M 176 218 L 224 218 L 214 234 L 186 234 Z" fill="#78350F" />
            <circle cx="200" cy="211" r="8" fill="#FEFCE8" />
          </g>
        )}

        {mystery.sceneKey === 'presentation' && (
          <g>
            {/* Temple Pillars */}
            <rect x="82" y="75" width="18" height="160" fill="#78716C" fillOpacity="0.45" />
            <rect x="300" y="75" width="18" height="160" fill="#78716C" fillOpacity="0.45" />
            {/* Altar & Candles */}
            <rect x="138" y="195" width="124" height="38" fill="#57534E" />
            <rect x="155" y="160" width="6" height="35" fill="#FEFCE8" />
            <rect x="239" y="160" width="6" height="35" fill="#FEFCE8" />
            <circle cx="158" cy="152" r="6" fill={pal.gold} className="sacred-glow" />
            <circle cx="242" cy="152" r="6" fill={pal.gold} className="sacred-glow" />
            {/* Radiant Child Halo */}
            <circle cx="200" cy="138" r="24" fill="none" stroke={pal.gold} strokeWidth="1.8" className="sacred-rays" />
            <circle cx="200" cy="138" r="10" fill="#FEF3C7" />
          </g>
        )}

        {mystery.sceneKey === 'finding_temple' && (
          <g>
            {/* Temple Arch */}
            <path d="M 100 235 L 100 115 A 100 75 0 0 1 300 115 L 300 235" fill="none" stroke={pal.gold} strokeOpacity="0.45" strokeWidth="3" />
            {/* Scroll & Wisdom Rays */}
            <rect x="165" y="182" width="70" height="14" rx="4" fill="#FEF3C7" />
            <circle cx="200" cy="130" r="22" fill="none" stroke={pal.gold} strokeWidth="2" className="sacred-glow" />
            <path d="M 184 182 Q 190 144 200 144 Q 210 144 216 182 Z" fill="#FDE68A" />
            <circle cx="200" cy="130" r="9" fill="#FEF3C7" />
          </g>
        )}

        {mystery.sceneKey === 'baptism' && (
          <g>
            {/* Descending Dove & Rays */}
            <polygon points="178,34 222,34 252,190 148,190" fill={pal.gold} fillOpacity="0.22" className="sacred-glow" />
            <path d="M 180 68 Q 200 52 220 68 Q 206 80 200 74 Q 194 80 180 68 Z" fill="#FFFFFF" className="sacred-float" />
            {/* Jordan River Ripples */}
            <ellipse cx="200" cy="236" rx="135" ry="18" fill="#38BDF8" fillOpacity="0.35" />
            <ellipse cx="200" cy="236" rx="85" ry="10" fill="none" stroke="#E0F2FE" strokeOpacity="0.65" strokeWidth="1.5" className="sacred-rays" />
            {/* Cross over Water */}
            <circle cx="200" cy="144" r="14" fill="none" stroke={pal.gold} strokeWidth="1.8" />
            <path d="M 185 224 Q 190 158 200 158 Q 210 158 215 224 Z" fill="#E0F2FE" />
          </g>
        )}

        {mystery.sceneKey === 'cana' && (
          <g>
            {/* Six Stone Jars Transformed */}
            {[115, 148, 181, 219, 252, 285].map((x, idx) => (
              <g key={x} transform={`translate(${x}, ${idx % 2 === 0 ? 188 : 194})`}>
                <ellipse cx="0" cy="18" rx="11" ry="18" fill="#92400E" stroke={pal.gold} strokeWidth="1.2" />
                <rect x="-5" y="-3" width="10" height="6" fill="#B45309" />
              </g>
            ))}
            {/* Chalice of Choice Wine */}
            <g transform="translate(200, 128)" className="sacred-float">
              <path d="M -18 -20 L 18 -20 Q 15 4 0 8 Q -15 4 -18 -20 Z" fill={pal.gold} />
              <line x1="0" y1="8" x2="0" y2="28" stroke={pal.gold} strokeWidth="3.5" />
              <ellipse cx="0" cy="30" rx="14" ry="4" fill={pal.gold} />
            </g>
          </g>
        )}

        {mystery.sceneKey === 'proclamation' && (
          <g>
            {/* Galilee Hillside */}
            <path d="M 40 230 Q 200 135 360 230 Z" fill="#166534" fillOpacity="0.55" />
            {/* Sun of the Beatitudes */}
            <circle cx="200" cy="86" r="28" fill={pal.gold} fillOpacity="0.82" className="sacred-rays" />
            {/* Open Proclamation Scroll & Light */}
            <path d="M 190 142 L 210 142 L 216 196 L 184 196 Z" fill="#FEFCE8" />
            <circle cx="200" cy="128" r="10" fill="#FEF3C7" />
          </g>
        )}

        {mystery.sceneKey === 'transfiguration' && (
          <g>
            {/* Mount Tabor */}
            <polygon points="65,240 200,138 335,240" fill="#1E293B" />
            {/* Dazzling Mandorla */}
            <ellipse cx="200" cy="116" rx="52" ry="74" fill="#FFFFFF" fillOpacity="0.22" className="sacred-rays" />
            <ellipse cx="200" cy="116" rx="34" ry="52" fill="#FEF9C3" fillOpacity="0.45" className="sacred-glow" />
            <path d="M 184 164 L 200 98 L 216 164 Z" fill="#FFFFFF" className="sacred-float" />
            <circle cx="200" cy="88" r="10" fill="#FFFFFF" />
          </g>
        )}

        {mystery.sceneKey === 'eucharist' && (
          <g>
            {/* Altar Table */}
            <rect x="90" y="210" width="220" height="24" fill="#78350F" />
            {/* Radiant Host */}
            <circle cx="200" cy="108" r="32" fill={pal.gold} fillOpacity="0.25" className="sacred-rays" />
            <circle cx="200" cy="108" r="20" fill="#FEFCE8" stroke={pal.gold} strokeWidth="2" className="sacred-float" />
            <line x1="200" y1="95" x2="200" y2="121" stroke="#D97706" strokeWidth="1.5" />
            <line x1="187" y1="108" x2="213" y2="108" stroke="#D97706" strokeWidth="1.5" />
            {/* Golden Chalice */}
            <path d="M 176 154 L 224 154 Q 218 182 200 186 Q 182 182 176 154 Z" fill={pal.gold} />
            <line x1="200" y1="186" x2="200" y2="206" stroke={pal.gold} strokeWidth="4.5" />
            <ellipse cx="200" cy="208" rx="18" ry="5" fill={pal.gold} />
          </g>
        )}

        {mystery.sceneKey === 'agony' && (
          <g>
            {/* Crescent Moon & Olive Branches */}
            <circle cx="290" cy="64" r="18" fill="#FEF3C7" fillOpacity="0.85" />
            <circle cx="297" cy="60" r="15" fill={pal.skyTop} />
            <path d="M 45 235 Q 78 125 130 92" fill="none" stroke="#365314" strokeWidth="8" strokeLinecap="round" />
            {/* Chalice of Gethsemane in soft amber ray */}
            <polygon points="150,24 250,24 226,185 174,185" fill={pal.gold} fillOpacity="0.14" className="sacred-glow" />
            <path d="M 188 134 L 212 134 Q 208 152 200 155 Q 192 152 188 134 Z" fill={pal.gold} className="sacred-float" />
            <path d="M 172 222 Q 186 176 205 182 Q 218 188 224 222 Z" fill="#1E293B" stroke={pal.gold} strokeOpacity="0.4" strokeWidth="1" />
          </g>
        )}

        {mystery.sceneKey === 'scourging' && (
          <g>
            {/* Stone Pillar */}
            <rect x="184" y="70" width="32" height="162" rx="4" fill="#78716C" />
            <rect x="174" y="64" width="52" height="10" fill="#A8A29E" />
            <rect x="172" y="228" width="56" height="12" fill="#57534E" />
            {/* Bound Cords & Crimson Halo */}
            <circle cx="200" cy="128" r="40" fill="none" stroke="#991B1B" strokeOpacity="0.65" strokeWidth="2" className="sacred-glow" />
            <line x1="184" y1="145" x2="216" y2="152" stroke={pal.gold} strokeWidth="2.5" />
            <line x1="184" y1="158" x2="216" y2="150" stroke={pal.gold} strokeWidth="2.5" />
          </g>
        )}

        {mystery.sceneKey === 'crowning_thorns' && (
          <g>
            {/* Scarlet Mantle Backdrop */}
            <path d="M 120 245 Q 200 140 280 245 Z" fill="#7F1D1D" fillOpacity="0.72" />
            {/* Crown of Thorns with Radiant Kingship Ring */}
            <circle cx="200" cy="134" r="56" fill="none" stroke={pal.gold} strokeOpacity="0.55" strokeWidth="1.5" className="sacred-rays" />
            <ellipse cx="200" cy="136" rx="46" ry="18" fill="none" stroke="#D97706" strokeWidth="5" />
            <ellipse cx="200" cy="140" rx="44" ry="16" fill="none" stroke="#451A03" strokeWidth="3" strokeDasharray="8 6" />
          </g>
        )}

        {mystery.sceneKey === 'carrying_cross' && (
          <g>
            {/* Via Dolorosa Sloping Path */}
            <path d="M 0 248 L 400 198 L 400 300 L 0 300 Z" fill="#44403C" />
            {/* Diagonal Wooden Cross */}
            <g transform="rotate(-24 200 148)" className="sacred-float">
              <rect x="192" y="54" width="16" height="164" rx="2" fill="#78350F" stroke={pal.gold} strokeOpacity="0.4" strokeWidth="1" />
              <rect x="148" y="92" width="104" height="14" rx="2" fill="#78350F" stroke={pal.gold} strokeOpacity="0.4" strokeWidth="1" />
            </g>
          </g>
        )}

        {mystery.sceneKey === 'crucifixion' && (
          <g>
            {/* Golgotha Horizon */}
            <path d="M 0 242 Q 200 192 400 242 L 400 300 L 0 300 Z" fill="#1C1917" />
            {/* Radiant Cross of Redemption */}
            <circle cx="200" cy="112" r="54" fill={pal.gold} fillOpacity="0.18" className="sacred-glow" />
            <rect x="192" y="52" width="16" height="168" rx="2" fill="#78350F" stroke={pal.gold} strokeWidth="1.4" />
            <rect x="142" y="88" width="116" height="15" rx="2" fill="#78350F" stroke={pal.gold} strokeWidth="1.4" />
            <rect x="184" y="64" width="32" height="10" fill="#FEF3C7" />
          </g>
        )}

        {mystery.sceneKey === 'resurrection' && (
          <g>
            {/* Sunrise Behind Open Tomb */}
            <circle cx="200" cy="148" r="68" fill={pal.gold} fillOpacity="0.34" className="sacred-rays" />
            <path d="M 124 232 A 76 76 0 0 1 276 232 Z" fill="#0F172A" stroke={pal.gold} strokeWidth="2" />
            <circle cx="136" cy="212" r="28" fill="#78716C" />
            {/* Risen Banner Cross */}
            <g className="sacred-float">
              <line x1="200" y1="68" x2="200" y2="190" stroke="#FEFCE8" strokeWidth="3.5" />
              <line x1="180" y1="92" x2="220" y2="92" stroke="#FEFCE8" strokeWidth="3.5" />
              <polygon points="202,74 246,84 202,98" fill="#DC2626" />
            </g>
          </g>
        )}

        {mystery.sceneKey === 'ascension' && (
          <g>
            {/* Mount of Olives & Radiant Cloud */}
            <path d="M 40 242 Q 200 182 360 242 Z" fill="#3F6212" />
            <ellipse cx="200" cy="128" rx="76" ry="26" fill="#FFFFFF" fillOpacity="0.42" className="sacred-glow" />
            <g className="sacred-float">
              <circle cx="200" cy="82" r="22" fill={pal.gold} fillOpacity="0.4" />
              <path d="M 184 126 L 200 72 L 216 126 Z" fill="#FEFCE8" />
              <circle cx="200" cy="74" r="9" fill="#FFFFFF" />
            </g>
          </g>
        )}

        {mystery.sceneKey === 'pentecost' && (
          <g>
            {/* Upper Room Rays & Dove */}
            <circle cx="200" cy="76" r="32" fill={pal.gold} fillOpacity="0.32" className="sacred-rays" />
            <path d="M 178 78 Q 200 60 222 78 Q 208 92 200 84 Q 192 92 178 78 Z" fill="#FEFCE8" />
            {/* Tongues of Fire */}
            {[95, 138, 180, 220, 262, 305].map((x, idx) => (
              <path
                key={x}
                d={`M ${x} 168 Q ${x - 8} 190 ${x} 202 Q ${x + 8} 190 ${x} 168 Z`}
                fill={idx % 2 === 0 ? '#FACC15' : '#FB923C'}
                className="sacred-float"
              />
            ))}
          </g>
        )}

        {mystery.sceneKey === 'assumption' && (
          <g>
            {/* Twelve Stars & Crescent Moon */}
            <ellipse cx="200" cy="212" rx="58" ry="14" fill="#FEF3C7" fillOpacity="0.32" />
            <g className="sacred-float">
              <circle cx="200" cy="118" r="46" fill="none" stroke={pal.gold} strokeDasharray="3 9" strokeWidth="2.5" />
              <path d="M 182 184 Q 186 118 200 118 Q 214 118 218 184 Z" fill="#2563EB" />
              <circle cx="200" cy="108" r="11" fill="#FEF3C7" />
            </g>
          </g>
        )}

        {mystery.sceneKey === 'coronation' && (
          <g>
            {/* Crown of Twelve Stars */}
            <g transform="translate(200, 96)" className="sacred-float">
              <path d="M -28 16 L -22 -6 L -8 6 L 0 -14 L 8 6 L 22 -6 L 28 16 Z" fill={pal.gold} />
              <circle cx="0" cy="-22" r="4" fill="#FEFCE8" />
              <circle cx="-24" cy="-14" r="3" fill="#FEFCE8" />
              <circle cx="24" cy="-14" r="3" fill="#FEFCE8" />
            </g>
            <path d="M 176 206 Q 182 132 200 132 Q 218 132 224 206 Z" fill="#1D4ED8" stroke={pal.gold} strokeWidth="1.2" />
            <circle cx="200" cy="126" r="11" fill="#FEF3C7" />
          </g>
        )}
      </svg>

      {/* Subtle museum figure plate caption overlay at bottom */}
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent px-4 py-3 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[10px] uppercase tracking-[0.14em] text-[#FDE68A] font-medium">
            Decade {mystery.decadeNumber} · {mystery.scriptureRef}
          </p>
          <p className="font-display text-lg font-semibold text-[#FBF9F5] truncate">
            {mystery.title}
          </p>
        </div>
        <span className="text-[11px] text-[#E7E5E4] whitespace-nowrap shrink-0">
          {mystery.fruit}
        </span>
      </div>
    </div>
  );
};

export const RosaryMysteryPicture: React.FC<RosaryMysteryPictureProps> = ({
  mystery,
  reducedMotion = false,
  preferAnimatedScene = false,
  className = '',
}) => {
  const hasPainting = Boolean(mystery.generatedImage);
  const [showAnimatedScene, setShowAnimatedScene] = useState<boolean>(
    preferAnimatedScene || !hasPainting
  );
  const [imgFailed, setImgFailed] = useState<boolean>(false);

  const renderSvgScene = !hasPainting || imgFailed || showAnimatedScene;

  return (
    <div
      className={`relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-[#E3DBCE] bg-[#1C1917] ${className}`}
    >
      {renderSvgScene ? (
        <AnimatedBiblicalSceneSvg mystery={mystery} reducedMotion={reducedMotion} />
      ) : (
        <>
          <img
            src={mystery.generatedImage}
            alt={`${mystery.title} — ${mystery.scriptureRef}`}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent px-4 py-3 flex items-end justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-[0.14em] text-[#FDE68A] font-medium">
                Decade {mystery.decadeNumber} · {mystery.scriptureRef}
              </p>
              <p className="font-display text-lg font-semibold text-[#FBF9F5] truncate">
                {mystery.title}
              </p>
            </div>
            <span className="text-[11px] text-[#E7E5E4] whitespace-nowrap shrink-0">
              {mystery.fruit}
            </span>
          </div>
        </>
      )}

      {hasPainting && !imgFailed && (
        <button
          type="button"
          onClick={() => setShowAnimatedScene((prev) => !prev)}
          className="absolute top-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#1C1917]/85 text-[#FBF9F5] border border-white/20 text-[11px] font-medium hover:bg-[#1C1917] transition-colors"
        >
          {showAnimatedScene ? (
            <>
              <Sparkles className="w-3 h-3 text-[#FDE68A]" />
              <span>Sacred Plate</span>
            </>
          ) : (
            <>
              <Play className="w-3 h-3 text-[#FDE68A]" />
              <span>Animated Scene</span>
            </>
          )}
        </button>
      )}
    </div>
  );
};

interface RosaryAnatomyDiagramProps {
  activeStage: number; // 1..8
  onSelectStage: (stage: number) => void;
  reducedMotion?: boolean;
}

/**
 * Interactive, animated 2D anatomical Rosary diagram for the beginner
 * "How to Read & Learn the Rosary" picture walkthrough.
 */
export const RosaryAnatomyDiagram: React.FC<RosaryAnatomyDiagramProps> = ({
  activeStage,
  onSelectStage,
  reducedMotion = false,
}) => {
  const isHighlighted = (stages: number[]) => stages.includes(activeStage);

  // Generate 50 loop beads + 4 decade spacer beads arranged on a graceful heart/oval loop
  const loopNodes: Array<{
    key: string;
    x: number;
    y: number;
    isPater: boolean;
    stage: number;
  }> = [];

  const totalLoopSlots = 54; // 10*5 + 4 spacers
  for (let i = 0; i < totalLoopSlots; i++) {
    const t = (i + 1) / (totalLoopSlots + 1); // 0 -> 1 clockwise from medal
    const angle = Math.PI * 0.5 - t * Math.PI * 2; // starts bottom, goes clockwise
    const x = 180 - Math.cos(angle) * 112 * (1 + 0.14 * Math.sin(angle));
    const y = 148 + Math.sin(angle) * 96 - 10 * Math.cos(angle * 2);

    // Pater beads sit at slot 10, 21, 32, 43
    const isPater = i === 10 || i === 21 || i === 32 || i === 43;
    const stage = i < 10 ? 5 : i === 10 ? 6 : 7;

    loopNodes.push({
      key: `loop-${i}`,
      x,
      y,
      isPater,
      stage,
    });
  }

  return (
    <div
      className={`border border-[#E3DBCE] rounded-xl bg-[#F4EFE6] p-4 ${
        reducedMotion ? 'reduced-motion-active' : ''
      }`}
    >
      <svg
        viewBox="0 0 360 410"
        className="w-full max-w-[360px] mx-auto block"
        role="img"
        aria-label="Interactive Rosary structure diagram"
      >
        {/* Chain loop path */}
        <path
          d={`M 180 250 ${loopNodes.map((n) => `L ${n.x.toFixed(1)} ${n.y.toFixed(1)}`).join(' ')} Z`}
          fill="none"
          stroke="#A8A29E"
          strokeWidth="1.5"
        />
        {/* Pendant tail chain */}
        <line x1="180" y1="250" x2="180" y2="352" stroke="#A8A29E" strokeWidth="1.8" />

        {/* Loop Beads (50 Ave + 4 Pater) */}
        {loopNodes.map((node) => {
          const active = isHighlighted([node.stage]);
          return (
            <circle
              key={node.key}
              cx={node.x}
              cy={node.y}
              r={node.isPater ? (active ? 8 : 6.2) : active ? 5.8 : 4.2}
              fill={active ? '#991B1B' : node.isPater ? '#92400E' : '#D6CEBE'}
              stroke={active ? '#F59E0B' : '#44403C'}
              strokeWidth={active ? 2 : 0.9}
              onClick={() => onSelectStage(node.stage)}
              className="cursor-pointer transition-all"
            />
          );
        })}

        {/* Stage 8: Marian Centerpiece Medal */}
        <g
          onClick={() => onSelectStage(8)}
          className="cursor-pointer"
          transform="translate(180, 252)"
        >
          {isHighlighted([8]) && (
            <circle cx="0" cy="0" r="18" fill="#991B1B" fillOpacity="0.18" className="sacred-glow" />
          )}
          <ellipse
            cx="0"
            cy="0"
            rx="10"
            ry="13"
            fill={isHighlighted([8]) ? '#991B1B' : '#B45309'}
            stroke="#1C1917"
            strokeWidth="1.3"
          />
          <text
            x="0"
            y="3.5"
            textAnchor="middle"
            fontSize="9"
            fontWeight="700"
            fill="#FBF9F5"
          >
            M
          </text>
        </g>

        {/* Stage 4: First Decade Pater Bead */}
        <g onClick={() => onSelectStage(4)} className="cursor-pointer">
          {isHighlighted([4]) && (
            <circle cx="180" cy="276" r="12" fill="#991B1B" fillOpacity="0.2" className="sacred-glow" />
          )}
          <circle
            cx="180"
            cy="276"
            r={isHighlighted([4]) ? 8.5 : 6.8}
            fill={isHighlighted([4]) ? '#991B1B' : '#92400E'}
            stroke="#1C1917"
            strokeWidth="1.1"
          />
        </g>

        {/* Stage 3: Three Small Hail Mary Beads */}
        {[295, 309, 323].map((yPos) => (
          <g key={yPos} onClick={() => onSelectStage(3)} className="cursor-pointer">
            {isHighlighted([3]) && (
              <circle cx="180" cy={yPos} r="9" fill="#991B1B" fillOpacity="0.18" className="sacred-glow" />
            )}
            <circle
              cx="180"
              cy={yPos}
              r={isHighlighted([3]) ? 6 : 4.8}
              fill={isHighlighted([3]) ? '#991B1B' : '#D6CEBE'}
              stroke="#44403C"
              strokeWidth="1"
            />
          </g>
        ))}

        {/* Stage 2: Opening Our Father Bead */}
        <g onClick={() => onSelectStage(2)} className="cursor-pointer">
          {isHighlighted([2]) && (
            <circle cx="180" cy="342" r="12" fill="#991B1B" fillOpacity="0.2" className="sacred-glow" />
          )}
          <circle
            cx="180"
            cy="342"
            r={isHighlighted([2]) ? 8.5 : 6.8}
            fill={isHighlighted([2]) ? '#991B1B' : '#92400E'}
            stroke="#1C1917"
            strokeWidth="1.1"
          />
        </g>

        {/* Stage 1: Crucifix */}
        <g
          onClick={() => onSelectStage(1)}
          className="cursor-pointer"
          transform="translate(180, 376)"
        >
          {isHighlighted([1]) && (
            <circle cx="0" cy="0" r="26" fill="#991B1B" fillOpacity="0.16" className="sacred-glow" />
          )}
          <rect
            x="-4.5"
            y="-22"
            width="9"
            height="46"
            rx="1.5"
            fill={isHighlighted([1]) ? '#991B1B' : '#78350F'}
            stroke="#1C1917"
            strokeWidth="1.1"
          />
          <rect
            x="-16"
            y="-12"
            width="32"
            height="8"
            rx="1.5"
            fill={isHighlighted([1]) ? '#991B1B' : '#78350F'}
            stroke="#1C1917"
            strokeWidth="1.1"
          />
        </g>

        {/* Quiet Labels */}
        <text x="180" y="28" textAnchor="middle" fontSize="11" fill="#57534E" fontWeight="600">
          5-DECADE LOOP (50 AVE · 4 PATER)
        </text>
        <text x="202" y="255" fontSize="10" fill="#57534E">
          Centerpiece Medal (Step 08)
        </text>
        <text x="202" y="280" fontSize="10" fill="#57534E">
          1st Mystery Pater (Step 04)
        </text>
        <text x="202" y="313" fontSize="10" fill="#57534E">
          3 Hail Marys (Step 03)
        </text>
        <text x="202" y="346" fontSize="10" fill="#57534E">
          Intro Our Father (Step 02)
        </text>
        <text x="208" y="382" fontSize="10" fill="#57534E">
          Crucifix · Creed (Step 01)
        </text>
      </svg>
    </div>
  );
};
