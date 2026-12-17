import React from 'react';
import { ELEMENT_COLORS, RARITY_STYLES, getInitials } from '../utils/constants';

export function ElementIcon({ elemento, size = 18, className = '' }) {
  const color = ELEMENT_COLORS[elemento]?.hex || '#cbd5e1';

  switch (elemento) {
    case 'Pyro':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          className={className}
          aria-hidden="true"
        >
          <path
            d="M12.5 2.5C12.5 2.5 17.5 6.8 17.5 12.2C17.5 15.8 15.1 19 12 19.8C8.9 19 6.5 15.8 6.5 12.2C6.5 9.8 7.6 7.5 9.2 5.9C9.1 7.6 9.9 8.7 10.9 9.1C10.5 6.7 11.4 4.2 12.5 2.5Z"
            fill={color}
          />
          <path
            d="M12 10.5C13.6 12 14.3 13.7 14 15.3C13.7 16.8 12.8 17.8 12 18.2C11.2 17.8 10.3 16.8 10 15.3C9.7 13.7 10.4 12 12 10.5Z"
            fill="#121828"
            fillOpacity="0.45"
          />
          <path
            d="M8.5 19.8C10.6 21.1 13.4 21.1 15.5 19.8"
            stroke={color}
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'Hydro':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          className={className}
          aria-hidden="true"
        >
          <path
            d="M12 3C12 3 18 9.8 18 14.2C18 17.6 15.3 20.5 12 20.5C8.7 20.5 6 17.6 6 14.2C6 9.8 12 3 12 3Z"
            fill={color}
          />
          <path
            d="M9.2 14.2C9.5 16.1 10.9 17.5 12.8 17.7"
            stroke="#121828"
            strokeOpacity="0.55"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <circle cx="13.5" cy="11.5" r="1.2" fill="#121828" fillOpacity="0.35" />
        </svg>
      );
    case 'Anemo':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          className={className}
          aria-hidden="true"
        >
          <path
            d="M12 4.5C15.8 4.5 18.8 7.4 18.8 11C18.8 14.1 16.4 16.5 13.3 16.5C10.9 16.5 9.2 14.8 9.2 12.7C9.2 11 10.5 9.7 12.1 9.7C13.4 9.7 14.4 10.7 14.4 11.9"
            stroke={color}
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <path
            d="M5.2 12.2C5.2 16.2 8.3 19.5 12.4 19.5C15.1 19.5 17.5 18.2 18.8 16.1"
            stroke={color}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M4.5 8.5C6.1 6.1 8.9 4.5 12 4.5"
            stroke={color}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'Electro':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          className={className}
          aria-hidden="true"
        >
          <circle
            cx="12"
            cy="12"
            r="8.5"
            stroke={color}
            strokeWidth="1.6"
            strokeDasharray="4 2.5"
          />
          <path
            d="M13.5 3.5L7.5 12.8H11.8L10.3 20.5L16.8 11H12.3L13.5 3.5Z"
            fill={color}
          />
        </svg>
      );
    case 'Dendro':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          className={className}
          aria-hidden="true"
        >
          <path
            d="M12 3.5C16.2 5.4 19 9.2 19 13.4C19 17.2 15.9 20 12 20C8.1 20 5 17.2 5 13.4C5 9.2 7.8 5.4 12 3.5Z"
            fill={color}
          />
          <path
            d="M12 6.5V18.5M12 11.5L15.2 9.2M12 14.5L8.8 12"
            stroke="#121828"
            strokeOpacity="0.6"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'Cryo':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          className={className}
          aria-hidden="true"
        >
          <path
            d="M12 2.5V21.5M3.8 7.2L20.2 16.8M20.2 7.2L3.8 16.8"
            stroke={color}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M9.8 5.2L12 7L14.2 5.2M9.8 18.8L12 17L14.2 18.8M5.8 10.6L7.8 9.6L7.2 7.4M16.8 16.6L16.2 14.4L18.2 13.4M18.2 10.6L16.2 9.6L16.8 7.4M7.2 16.6L7.8 14.4L5.8 13.4"
            stroke={color}
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <polygon points="12,9.2 14.4,12 12,14.8 9.6,12" fill={color} />
        </svg>
      );
    case 'Geo':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          className={className}
          aria-hidden="true"
        >
          <polygon points="12,2.5 20.5,12 12,21.5 3.5,12" fill={color} />
          <polygon
            points="12,6.2 16.8,12 12,17.8 7.2,12"
            fill="#121828"
            fillOpacity="0.45"
          />
          <polygon points="12,8.5 14.6,12 12,15.5 9.4,12" fill={color} />
        </svg>
      );
    default:
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          className={className}
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="7" stroke={color} strokeWidth="2" />
          <circle cx="12" cy="12" r="3" fill={color} />
        </svg>
      );
  }
}

export function WeaponIcon({ arma, size = 16, className = '' }) {
  switch (arma) {
    case 'Espada ligera':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M19.5 4.5L9.5 14.5M19.5 4.5L15 5.2L6.8 13.4M19.5 4.5L18.8 9L10.6 17.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M6 12.5L11.5 18M4.5 19.5L7.5 16.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
        </svg>
      );
    case 'Mandoble':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M20 4L14.5 5L6 13.5L10.5 18L19 9.5L20 4Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M5 12.5L11.5 19M4 20L7.2 16.8" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
        </svg>
      );
    case 'Lanza':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M4 20L15.5 8.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
          <path d="M20.5 3.5L13.5 6.8L17.2 10.5L20.5 3.5Z" fill="currentColor" />
          <path d="M12.5 8.5L15.5 11.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'Arco':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M6.5 4C14 5.5 18.5 10 20 17.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <path d="M6.5 4L20 17.5" stroke="currentColor" strokeWidth="1.2" strokeDasharray="2 2" />
          <path d="M5 19L17.5 6.5M17.5 6.5H13.5M17.5 6.5V10.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'Catalizador':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <polygon points="12,3 17.5,12 12,21 6.5,12" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
          <circle cx="12" cy="12" r="2.6" fill="currentColor" />
          <path d="M4 12H5.5M18.5 12H20" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    default:
      return null;
  }
}

export function CharacterAvatar({ character, size = 'md', showWeapon = true }) {
  const elColor = ELEMENT_COLORS[character.elemento] || ELEMENT_COLORS.Geo;
  const rarity = RARITY_STYLES[character.rareza] || RARITY_STYLES[4];
  const initials = getInitials(character.nombre);

  const dims =
    size === 'sm'
      ? 'w-11 h-11 text-xs rounded-xl'
      : size === 'lg'
        ? 'w-16 h-16 text-lg rounded-2xl'
        : 'w-13 h-13 text-sm rounded-xl';

  return (
    <div
      className={`relative shrink-0 ${dims} bg-gradient-to-br ${rarity.gradient} border ${rarity.border} flex items-center justify-center overflow-hidden shadow-inner`}
      style={{
        boxShadow: `inset 0 0 14px ${elColor.bg}`,
      }}
    >
      <div
        className="absolute inset-0 opacity-20"
        style={{
          background: `radial-gradient(circle at 25% 20%, ${elColor.hex}, transparent 68%)`,
        }}
      />
      <span className="relative z-10 font-bold tracking-tight text-white drop-shadow">
        {initials}
      </span>
      <span
        className="absolute top-1 left-1 z-10 flex items-center justify-center rounded-full bg-[#0b0f19]/80 p-0.5"
        title={character.elemento}
      >
        <ElementIcon elemento={character.elemento} size={size === 'sm' ? 11 : 13} />
      </span>
      {showWeapon && (
        <span
          className="absolute bottom-1 right-1 z-10 text-slate-200/90 bg-[#0b0f19]/75 rounded-full p-0.5"
          title={character.arma}
        >
          <WeaponIcon arma={character.arma} size={size === 'sm' ? 10 : 12} />
        </span>
      )}
    </div>
  );
}
