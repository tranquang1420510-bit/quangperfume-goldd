import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { BOTTLE_SPECS, BottleVisualSpec } from '../data/bottleSpecs';
import { GenderType, VolumeMl } from '../types';
import { sanitizeImageUrl } from '../utils/format';

interface ProductVisualProps {
  imageUrl: string;
  name: string;
  brand: string;
  gender: GenderType;
  productId?: string;
  selectedVolume?: VolumeMl;
  className?: string;
}

const AuthenticStudioBottle: React.FC<{
  spec: BottleVisualSpec;
  selectedVolume?: VolumeMl;
}> = ({ spec, selectedVolume = 100 }) => {
  const isDecant10ml = selectedVolume === 10;
  const scaleClass =
    selectedVolume === 100
      ? 'scale-100'
      : selectedVolume === 50
        ? 'scale-[0.88]'
        : 'scale-95';

  // Render sleek MQ Perfume 10ml glass decant atomizer when 10ml is selected
  if (isDecant10ml) {
    return (
      <div
        style={{
          background: `linear-gradient(160deg, ${spec.backdropTop} 0%, ${spec.backdropBottom} 100%)`,
        }}
        className="relative w-full h-full flex items-center justify-center overflow-hidden select-none"
      >
        <div
          className="absolute bottom-4 w-36 h-5 rounded-full blur-md opacity-35"
          style={{ background: '#1F241D' }}
        />
        <svg viewBox="0 0 220 200" className="w-full h-full max-w-[230px] drop-shadow-md">
          <defs>
            <linearGradient id={`decant_${spec.id}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={spec.glassTop} stopOpacity="0.88" />
              <stop offset="100%" stopColor={spec.glassBottom} stopOpacity="0.96" />
            </linearGradient>
            <linearGradient id={`glassShine_${spec.id}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.5" />
              <stop offset="35%" stopColor="#FFFFFF" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.22" />
            </linearGradient>
          </defs>

          {/* Pedestal */}
          <rect x="44" y="164" width="132" height="16" rx="4" fill="#E6DFD2" stroke="#D3C9B6" />

          {/* Travel Atomizer Cap */}
          <rect x="97" y="28" width="26" height="24" rx="4" fill="#3D4A35" />
          <rect x="99" y="52" width="22" height="7" rx="1" fill="#C5A46D" />

          {/* Slim 10ml Glass Vial */}
          <rect
            x="93"
            y="59"
            width="34"
            height="104"
            rx="7"
            fill={`url(#decant_${spec.id})`}
            stroke="#D6CFC1"
            strokeWidth="1.2"
          />
          <rect
            x="96"
            y="64"
            width="10"
            height="94"
            rx="4"
            fill={`url(#glassShine_${spec.id})`}
          />

          {/* Decant Label */}
          <rect
            x="95"
            y="84"
            width="30"
            height="54"
            rx="2"
            fill="#FAF8F3"
            stroke="#C5A46D"
            strokeWidth="0.9"
          />
          <text
            x="110"
            y="99"
            textAnchor="middle"
            fontSize="5.5"
            fontWeight="700"
            fill="#3D4A35"
            letterSpacing="0.8"
          >
            MQ CHIẾT
          </text>
          <text
            x="110"
            y="112"
            textAnchor="middle"
            fontSize="6"
            fontWeight="700"
            fill="#1F241D"
          >
            {spec.titleLines[0].slice(0, 10)}
          </text>
          <text
            x="110"
            y="123"
            textAnchor="middle"
            fontSize="4.8"
            fill="#555D51"
          >
            {spec.brandText.slice(0, 12)}
          </text>
          <text
            x="110"
            y="133"
            textAnchor="middle"
            fontSize="5.5"
            fontWeight="600"
            fill="#8F703B"
          >
            10 ML
          </text>
        </svg>
      </div>
    );
  }

  const gradId = `bottle_${spec.id}`;
  const shineId = `shine_${spec.id}`;

  return (
    <div
      style={{
        background: `linear-gradient(155deg, ${spec.backdropTop} 0%, ${spec.backdropBottom} 100%)`,
      }}
      className="relative w-full h-full flex items-center justify-center overflow-hidden select-none"
    >
      {/* Subtle studio shadow */}
      <div
        className="absolute bottom-5 w-40 h-5 rounded-full blur-md opacity-30"
        style={{ background: '#1F241D' }}
      />

      <svg
        viewBox="0 0 240 200"
        className={`w-full h-full max-w-[260px] transition-transform duration-300 ${scaleClass}`}
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0.2" y2="1">
            <stop offset="0%" stopColor={spec.glassTop} />
            <stop offset="100%" stopColor={spec.glassBottom} />
          </linearGradient>
          <linearGradient id={shineId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.45" />
            <stop offset="40%" stopColor="#FFFFFF" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.2" />
          </linearGradient>
        </defs>

        {/* Travertine Stone Plinth */}
        <rect x="44" y="164" width="152" height="16" rx="4" fill="#EAE3D5" stroke="#D5CCB8" />

        {/* Cap & Collar */}
        {spec.shape === 'amphora' ? (
          <>
            <circle cx="120" cy="30" r="11" fill={spec.capColor} stroke={spec.capAccent} />
            <rect x="111" y="40" width="18" height="24" rx="2" fill={spec.collarColor} />
            <line x1="111" y1="45" x2="129" y2="45" stroke="#9A7835" strokeWidth="1" />
            <line x1="111" y1="50" x2="129" y2="50" stroke="#9A7835" strokeWidth="1" />
            <line x1="111" y1="55" x2="129" y2="55" stroke="#9A7835" strokeWidth="1" />
            <line x1="111" y1="60" x2="129" y2="60" stroke="#9A7835" strokeWidth="1" />
          </>
        ) : (
          <g transform={spec.hasTiltedCap ? 'rotate(-14 120 42)' : undefined}>
            <rect
              x={spec.shape === 'private-blend' ? 96 : 102}
              y="26"
              width={spec.shape === 'private-blend' ? 48 : 36}
              height="28"
              rx={spec.shape === 'cylinder' || spec.shape === 'apothecary' ? 4 : 3}
              fill={spec.capColor}
              stroke={spec.capAccent}
              strokeWidth="1"
            />
            <rect x="108" y="54" width="24" height="8" rx="1" fill={spec.collarColor} />
          </g>
        )}

        {/* Bottle Body by Authentic Silhouette */}
        {spec.shape === 'amphora' && (
          <path
            d="M110 64 C95 76, 80 100, 82 132 C84 154, 96 163, 120 163 C144 163, 156 154, 158 132 C160 100, 145 76, 130 64 Z"
            fill={`url(#${gradId})`}
            stroke="#D6B88D"
            strokeWidth="1.2"
          />
        )}

        {spec.shape === 'cylinder' && (
          <rect
            x="84"
            y="62"
            width="72"
            height="101"
            rx="16"
            fill={`url(#${gradId})`}
            stroke="rgba(255,255,255,0.28)"
            strokeWidth="1"
          />
        )}

        {spec.shape === 'leather-cylinder' && (
          <>
            <rect
              x="84"
              y="62"
              width="72"
              height="101"
              rx="14"
              fill={`url(#${gradId})`}
              stroke="#9CA3AF"
              strokeWidth="1.2"
            />
            <rect x="84" y="148" width="72" height="15" rx="4" fill="#B8C0C8" />
          </>
        )}

        {spec.shape === 'square' && (
          <rect
            x="76"
            y="62"
            width="88"
            height="101"
            rx="6"
            fill={`url(#${gradId})`}
            stroke="rgba(255,255,255,0.35)"
            strokeWidth="1.2"
          />
        )}

        {spec.shape === 'tall-rect' && (
          <rect
            x="82"
            y="62"
            width="76"
            height="101"
            rx="5"
            fill={`url(#${gradId})`}
            stroke="rgba(255,255,255,0.3)"
            strokeWidth="1.2"
          />
        )}

        {spec.shape === 'rounded-flask' && (
          <rect
            x="82"
            y="62"
            width="76"
            height="101"
            rx="22"
            fill={`url(#${gradId})`}
            stroke="rgba(255,255,255,0.45)"
            strokeWidth="1.2"
          />
        )}

        {spec.shape === 'smile-crystal' && (
          <>
            <rect
              x="78"
              y="62"
              width="84"
              height="101"
              rx="8"
              fill={`url(#${gradId})`}
              stroke="#E2D5CC"
              strokeWidth="1.2"
            />
            <path
              d="M84 128 Q120 156 156 128"
              fill="none"
              stroke="#FAF8F5"
              strokeWidth="3"
              opacity="0.7"
            />
          </>
        )}

        {spec.shape === 'apothecary' && (
          <path
            d="M98 62 L142 62 L154 78 L154 159 Q154 163 150 163 L90 163 Q86 163 86 159 L86 78 Z"
            fill={`url(#${gradId})`}
            stroke="#CBBFA8"
            strokeWidth="1.2"
          />
        )}

        {spec.shape === 'private-blend' && (
          <path
            d="M86 62 L154 62 L154 74 L148 80 L148 163 L92 163 L92 80 L86 74 Z"
            fill={`url(#${gradId})`}
            stroke="#443832"
            strokeWidth="1.2"
          />
        )}

        {/* Glass Specular Highlight */}
        <rect x="88" y="68" width="14" height="88" rx="6" fill={`url(#${shineId})`} />

        {/* Couture Bow / Ribbon (Miss Dior, La Vie Est Belle) */}
        {spec.hasRibbon && (
          <g>
            <path
              d="M120 62 L103 54 L103 69 Z M120 62 L137 54 L137 69 Z"
              fill={spec.ribbonColor || '#D1D5DB'}
              stroke="#9CA3AF"
              strokeWidth="0.7"
            />
            <circle cx="120" cy="62" r="3.5" fill={spec.ribbonColor || '#D1D5DB'} />
          </g>
        )}

        {/* Golden Cassandre Wrap (YSL Libre) */}
        {spec.hasGoldWrap && (
          <path
            d="M82 94 L112 94 L112 128 L82 128"
            fill="none"
            stroke="#D4AF37"
            strokeWidth="2.4"
          />
        )}

        {/* Authentic Bottle Label */}
        {spec.labelBg !== 'transparent' && (
          <rect
            x="91"
            y="84"
            width="58"
            height="58"
            rx="2"
            fill={spec.labelBg}
            stroke={spec.labelBorder}
            strokeWidth="1.2"
          />
        )}

        {/* Brand & Title Typography on Bottle */}
        <text
          x="120"
          y="99"
          textAnchor="middle"
          fontSize="6.5"
          fontWeight="600"
          letterSpacing="1.4"
          fill={spec.labelText}
        >
          {spec.brandText.toUpperCase()}
        </text>
        <text
          x="120"
          y="114"
          textAnchor="middle"
          fontSize="9.5"
          fontWeight="700"
          fontFamily="Cormorant Garamond, Georgia, serif"
          fill={spec.labelText}
        >
          {spec.titleLines[0]}
        </text>
        {spec.titleLines[1] && (
          <text
            x="120"
            y="125"
            textAnchor="middle"
            fontSize="7"
            fontWeight="600"
            fill={spec.labelText}
          >
            {spec.titleLines[1]}
          </text>
        )}
        <text
          x="120"
          y="137"
          textAnchor="middle"
          fontSize="5"
          letterSpacing="0.8"
          opacity="0.8"
          fill={spec.labelText}
        >
          {spec.subtitle}
        </text>

        {/* Subtle Volume Tag on Pedestal */}
        <text
          x="120"
          y="175"
          textAnchor="middle"
          fontSize="6.5"
          fontFamily="JetBrains Mono, monospace"
          fill="#555D51"
        >
          {selectedVolume}ML
        </text>
      </svg>
    </div>
  );
};

export const ProductVisual: React.FC<ProductVisualProps> = ({
  imageUrl,
  name,
  brand,
  gender,
  productId,
  selectedVolume = 100,
  className = '',
}) => {
  const [failed, setFailed] = useState(false);
  const safeUrl = sanitizeImageUrl(imageUrl);

  const isFullBleedStudioScene =
    safeUrl.includes('dior-sauvage-edp') ||
    safeUrl.includes('bleu-de-chanel-edp') ||
    safeUrl.includes('perfume_gift_coffret') ||
    safeUrl.includes('hero_mq_perfume') ||
    safeUrl.includes('atelier_mq_story');

  const isPdfBottlePhoto = safeUrl.includes('/src/assets/images/perfumes/') && !isFullBleedStudioScene;

  // Check if imageUrl uses bottle:// scheme OR maps to an official SKU lacking a custom uploaded photo
  const bottleKey = safeUrl.startsWith('bottle://')
    ? safeUrl.replace('bottle://', '')
    : productId &&
        BOTTLE_SPECS[productId] &&
        (safeUrl.includes('perfume_mens_noir') ||
          safeUrl.includes('perfume_womens_lumiere') ||
          safeUrl.includes('perfume_unisex_apothecary'))
      ? productId
      : null;

  if (bottleKey && BOTTLE_SPECS[bottleKey]) {
    return (
      <div className={`w-full h-full ${className}`}>
        <AuthenticStudioBottle spec={BOTTLE_SPECS[bottleKey]} selectedVolume={selectedVolume} />
      </div>
    );
  }

  const fallbackBg =
    gender === 'nam'
      ? 'from-[#E5E2D9] via-[#D8D4C7] to-[#C8C3B3]'
      : gender === 'nu'
        ? 'from-[#F5EDE4] via-[#EDE2D4] to-[#E3D3BF]'
        : 'from-[#ECEAE0] via-[#E1DEC9] to-[#D4CEB8]';

  if (!safeUrl || failed) {
    return (
      <div
        className={`relative w-full h-full bg-gradient-to-br ${fallbackBg} flex flex-col items-center justify-center p-6 text-center select-none ${className}`}
      >
        <Sparkles className="w-7 h-7 text-[#3D4A35]/60 mb-2" />
        <p className="text-[11px] tracking-widest uppercase text-[#555D51]">{brand}</p>
        <p className="font-display text-lg font-semibold text-[#1F241D] mt-1 line-clamp-2">{name}</p>
      </div>
    );
  }

  if (isPdfBottlePhoto) {
    return (
      <div className="w-full h-full bg-white flex items-center justify-center p-2.5 overflow-hidden">
        <img
          src={safeUrl}
          alt={`${name} – ${brand} tại MQ Perfume`}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className={`w-full h-full object-contain ${className}`}
          loading="lazy"
        />
      </div>
    );
  }

  return (
    <img
      src={safeUrl}
      alt={`${name} – ${brand} tại MQ Perfume`}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`w-full h-full object-cover ${className}`}
      loading="lazy"
    />
  );
};
