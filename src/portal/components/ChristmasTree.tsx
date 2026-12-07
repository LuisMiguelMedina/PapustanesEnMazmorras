import { FC, useState } from 'react';
import './ChristmasTree.scss';

export const ChristmasTree: FC = () => {
  const [sparkling, setSparkling] = useState(false);

  const handleTreeClick = () => {
    setSparkling(true);
    window.setTimeout(() => setSparkling(false), 900);
  };

  return (
    <div
      className={`christmas-tree-aside ${sparkling ? 'is-sparkling' : ''}`}
      onClick={handleTreeClick}
      role="img"
      aria-label="Árbol de Navidad decorado con luces y nieve"
      title="¡Felices Fiestas! Haz clic para hacer brillar el árbol"
    >
      <div className="tree-ambient-glow" aria-hidden="true" />
      <svg
        viewBox="0 -8 220 362"
        className="christmas-tree-svg"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="treePineDark" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#14532d" />
            <stop offset="100%" stopColor="#052e16" />
          </linearGradient>
          <linearGradient id="treePineMid" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#15803d" />
            <stop offset="65%" stopColor="#166534" />
            <stop offset="100%" stopColor="#064e3b" />
          </linearGradient>
          <linearGradient id="treeStarGold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fef9c3" />
            <stop offset="50%" stopColor="#fbbf24" />
            <stop offset="100%" stopColor="#d97706" />
          </linearGradient>
          <linearGradient id="treeSnowCap" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#bae6fd" stopOpacity="0.82" />
          </linearGradient>
          <linearGradient id="treeTrunk" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#451a03" />
            <stop offset="50%" stopColor="#78350f" />
            <stop offset="100%" stopColor="#451a03" />
          </linearGradient>
          <radialGradient id="starHalo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fde047" stopOpacity="0.7" />
            <stop offset="60%" stopColor="#f59e0b" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Snow mound at base */}
        <ellipse cx="110" cy="332" rx="92" ry="15" fill="url(#treeSnowCap)" opacity="0.9" />
        <ellipse cx="110" cy="335" rx="76" ry="10" fill="#e0f2fe" opacity="0.55" />

        {/* Wooden trunk */}
        <rect x="96" y="282" width="28" height="44" rx="4" fill="url(#treeTrunk)" />

        {/* Tier 4 (Bottom) */}
        <path
          d="M110 170 L24 292 Q110 308 196 292 Z"
          fill="url(#treePineDark)"
          stroke="#064e3b"
          strokeWidth="1.5"
        />
        <path
          d="M110 170 L32 284 Q110 298 188 284 Z"
          fill="url(#treePineMid)"
          opacity="0.85"
        />
        {/* Snow on Tier 4 tips */}
        <path
          d="M28 289 Q42 296 54 287 Q40 282 28 289 Z M192 289 Q178 296 166 287 Q180 282 192 289 Z M88 295 Q110 302 132 295 Q110 291 88 295 Z"
          fill="url(#treeSnowCap)"
        />

        {/* Tier 3 */}
        <path
          d="M110 120 L38 232 Q110 248 182 232 Z"
          fill="url(#treePineDark)"
          stroke="#064e3b"
          strokeWidth="1.5"
        />
        <path
          d="M110 120 L46 225 Q110 238 174 225 Z"
          fill="url(#treePineMid)"
          opacity="0.9"
        />
        {/* Snow on Tier 3 tips */}
        <path
          d="M42 229 Q56 236 68 227 Q54 223 42 229 Z M178 229 Q164 236 152 227 Q166 223 178 229 Z"
          fill="url(#treeSnowCap)"
        />

        {/* Tier 2 */}
        <path
          d="M110 74 L54 176 Q110 190 166 176 Z"
          fill="url(#treePineDark)"
          stroke="#064e3b"
          strokeWidth="1.5"
        />
        <path
          d="M110 74 L60 170 Q110 182 160 170 Z"
          fill="url(#treePineMid)"
          opacity="0.92"
        />
        {/* Snow on Tier 2 tips */}
        <path
          d="M57 174 Q70 180 80 172 Q68 168 57 174 Z M163 174 Q150 180 140 172 Q152 168 163 174 Z"
          fill="url(#treeSnowCap)"
        />

        {/* Tier 1 (Top) */}
        <path
          d="M110 38 L72 122 Q110 134 148 122 Z"
          fill="url(#treePineDark)"
          stroke="#064e3b"
          strokeWidth="1.5"
        />
        <path
          d="M110 38 L78 117 Q110 127 142 117 Z"
          fill="url(#treePineMid)"
          opacity="0.95"
        />
        {/* Snow on Tier 1 */}
        <path
          d="M75 120 Q88 125 96 118 Q84 115 75 120 Z M145 120 Q132 125 124 118 Q136 115 145 120 Z"
          fill="url(#treeSnowCap)"
        />

        {/* Golden Garlands */}
        <path
          d="M84 106 Q110 124 138 104"
          fill="none"
          stroke="#fbbf24"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeDasharray="4 4"
          opacity="0.85"
        />
        <path
          d="M66 162 Q110 186 156 158"
          fill="none"
          stroke="#fbbf24"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeDasharray="5 4"
          opacity="0.85"
        />
        <path
          d="M50 218 Q110 248 172 214"
          fill="none"
          stroke="#fbbf24"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeDasharray="5 4"
          opacity="0.85"
        />
        <path
          d="M36 276 Q110 308 184 272"
          fill="none"
          stroke="#fbbf24"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeDasharray="6 5"
          opacity="0.85"
        />

        {/* Ornaments */}
        <circle cx="102" cy="94" r="5" fill="#ef4444" stroke="#fca5a5" strokeWidth="1" />
        <circle cx="122" cy="112" r="4.5" fill="#38bdf8" stroke="#bae6fd" strokeWidth="1" />
        <circle cx="88" cy="148" r="5.5" fill="#fbbf24" stroke="#fef08a" strokeWidth="1" />
        <circle cx="134" cy="156" r="5.5" fill="#ef4444" stroke="#fca5a5" strokeWidth="1" />
        <circle cx="110" cy="174" r="5" fill="#38bdf8" stroke="#bae6fd" strokeWidth="1" />
        <circle cx="72" cy="208" r="6" fill="#ef4444" stroke="#fca5a5" strokeWidth="1" />
        <circle cx="146" cy="212" r="6" fill="#fbbf24" stroke="#fef08a" strokeWidth="1" />
        <circle cx="106" cy="232" r="5.5" fill="#a855f7" stroke="#e9d5ff" strokeWidth="1" />
        <circle cx="60" cy="268" r="6.5" fill="#38bdf8" stroke="#bae6fd" strokeWidth="1" />
        <circle cx="160" cy="266" r="6.5" fill="#ef4444" stroke="#fca5a5" strokeWidth="1" />
        <circle cx="114" cy="284" r="6" fill="#fbbf24" stroke="#fef08a" strokeWidth="1" />

        {/* Twinkling Fairy Lights */}
        <circle className="tree-light tree-light--1" cx="110" cy="76" r="3.2" fill="#fef08a" />
        <circle className="tree-light tree-light--2" cx="92" cy="128" r="3.2" fill="#fca5a5" />
        <circle className="tree-light tree-light--3" cx="132" cy="134" r="3.2" fill="#7dd3fc" />
        <circle className="tree-light tree-light--4" cx="76" cy="184" r="3.5" fill="#fef08a" />
        <circle className="tree-light tree-light--1" cx="126" cy="192" r="3.5" fill="#86efac" />
        <circle className="tree-light tree-light--2" cx="152" cy="186" r="3.2" fill="#fca5a5" />
        <circle className="tree-light tree-light--3" cx="84" cy="248" r="3.8" fill="#fef08a" />
        <circle className="tree-light tree-light--4" cx="136" cy="252" r="3.8" fill="#7dd3fc" />
        <circle className="tree-light tree-light--1" cx="46" cy="282" r="3.5" fill="#fca5a5" />
        <circle className="tree-light tree-light--2" cx="174" cy="280" r="3.5" fill="#fef08a" />

        {/* Wrapped Gifts under the tree */}
        <g className="tree-gifts">
          {/* Crimson & Gold Gift */}
          <rect x="58" y="308" width="28" height="22" rx="3" fill="#b91c1c" stroke="#7f1d1d" strokeWidth="1" />
          <rect x="70" y="308" width="4" height="22" fill="#fbbf24" />
          <rect x="58" y="317" width="28" height="4" fill="#fbbf24" />
          <path d="M72 308 Q66 301 64 306 Q68 309 72 308 Q76 301 80 306 Q76 309 72 308" fill="#fde047" />

          {/* Emerald & Silver Gift */}
          <rect x="134" y="312" width="24" height="19" rx="3" fill="#047857" stroke="#064e3b" strokeWidth="1" />
          <rect x="144" y="312" width="4" height="19" fill="#e2e8f0" />
          <rect x="134" y="319" width="24" height="4" fill="#e2e8f0" />
          <path d="M146 312 Q141 306 139 310 Q143 313 146 312 Q149 306 153 310 Q149 313 146 312" fill="#f8fafc" />
        </g>

        {/* Glowing Star on top */}
        <circle cx="110" cy="28" r="22" fill="url(#starHalo)" className="tree-star-halo" />
        <polygon
          className="tree-star"
          points="110,8 115,21 129,21 118,29 122,42 110,34 98,42 102,29 91,21 105,21"
          fill="url(#treeStarGold)"
          stroke="#fef9c3"
          strokeWidth="1"
        />
      </svg>
    </div>
  );
};
