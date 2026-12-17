export const ELEMENTOS = ['Pyro', 'Hydro', 'Anemo', 'Electro', 'Dendro', 'Cryo', 'Geo'];

export const ARMAS = [
  'Espada ligera',
  'Mandoble',
  'Lanza',
  'Arco',
  'Catalizador',
];

export const ROLES = [
  'DPS en campo',
  'Sub-DPS fuera de campo',
  'Aplicador elemental',
  'Soporte / Buffer',
  'Healer',
  'Escudero',
  'Batería',
  'Control de masas',
];

export const ELEMENT_COLORS = {
  Pyro: {
    hex: '#ef7938',
    bg: 'rgba(239, 121, 56, 0.14)',
    border: 'rgba(239, 121, 56, 0.45)',
    text: '#fb9c66',
  },
  Hydro: {
    hex: '#4cc2f1',
    bg: 'rgba(76, 194, 241, 0.14)',
    border: 'rgba(76, 194, 241, 0.45)',
    text: '#74d3f7',
  },
  Anemo: {
    hex: '#74c2a8',
    bg: 'rgba(116, 194, 168, 0.14)',
    border: 'rgba(116, 194, 168, 0.45)',
    text: '#95d6bf',
  },
  Electro: {
    hex: '#af8ec1',
    bg: 'rgba(175, 142, 193, 0.15)',
    border: 'rgba(175, 142, 193, 0.48)',
    text: '#c8aee0',
  },
  Dendro: {
    hex: '#a5c83b',
    bg: 'rgba(165, 200, 59, 0.14)',
    border: 'rgba(165, 200, 59, 0.45)',
    text: '#bde055',
  },
  Cryo: {
    hex: '#9fd6e3',
    bg: 'rgba(159, 214, 227, 0.14)',
    border: 'rgba(159, 214, 227, 0.45)',
    text: '#bde6f0',
  },
  Geo: {
    hex: '#fab632',
    bg: 'rgba(250, 182, 50, 0.14)',
    border: 'rgba(250, 182, 50, 0.45)',
    text: '#fcc964',
  },
  Abismo: {
    hex: '#9333ea',
    bg: 'rgba(147, 51, 234, 0.16)',
    border: 'rgba(147, 51, 234, 0.5)',
    text: '#c084fc',
  },
  'Velo Oscuro': {
    hex: '#6366f1',
    bg: 'rgba(99, 102, 241, 0.16)',
    border: 'rgba(99, 102, 241, 0.5)',
    text: '#a5b4fc',
  },
  Físico: {
    hex: '#cbd5e1',
    bg: 'rgba(203, 213, 225, 0.14)',
    border: 'rgba(203, 213, 225, 0.4)',
    text: '#e2e8f0',
  },
};

export const RARITY_STYLES = {
  5: {
    gradient: 'from-[#b57b24]/35 via-[#d99d3b]/20 to-[#182034]',
    border: 'border-[#e5b55c]/55',
    badgeBg: 'bg-[#d99d3b]/20 text-[#f3cf7a] border-[#e5b55c]/45',
    starColor: '#f3cf7a',
  },
  4: {
    gradient: 'from-[#7e4cb8]/35 via-[#9a6bd4]/20 to-[#182034]',
    border: 'border-[#a77ee0]/50',
    badgeBg: 'bg-[#8d5cc7]/20 text-[#cfaef7] border-[#a77ee0]/45',
    starColor: '#cfaef7',
  },
};

export function getInitials(nombre) {
  if (!nombre) return '?';
  const clean = nombre.replace(/\s*\([^)]*\)/g, '').trim();
  const parts = clean.split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
