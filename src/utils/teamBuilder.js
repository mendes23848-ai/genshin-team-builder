/**
 * Motor determinista de recomendación offline (Sección 4 - v7.3).
 * Implementa bloqueos H1-H6, los 7 vectores de puntuación, control configurable
 * de supervivencia/energía, poda heurística (<= 26 candidatos) y modo Abismo disjunto.
 */

const PHEC = ['Pyro', 'Hydro', 'Electro', 'Cryo'];

const SELFISH_DPS_IDS = new Set([
  'xiao',
  'trotamundos',
  'chasca',
  'varka',
  'vesna',
  'eula',
  'kamisato_ayaka',
  'freminet',
  'wriothesley',
  'skirk',
  'lohen',
  'sandrone',
  'alhacen',
  'kaveh',
  'kinich',
  'nefer',
  'razor',
  'keching',
  'cyno',
  'clorinde',
  'sethos',
  'varesa',
  'flins',
  'zibai',
  'neuvillette',
  'mualani',
  'diluc',
  'hu_tao',
  'yanfei',
  'yoimiya',
  'lyney',
  'gaming',
  'arataki_itto',
]);

const DUAL_MODE_DPS_IDS = new Set(['anastasia', 'mavuika', 'tartaglia', 'tignari', 'arlecchino']);

const OFF_FIELD_ROLES = new Set([
  'Sub-DPS fuera de campo',
  'Soporte / Buffer',
  'Healer',
  'Escudero',
  'Batería',
  'Control de masas',
]);

const HP_SCALERS = new Set([
  'nilou',
  'yelan',
  'furina',
  'neuvillette',
  'sangonomiya_kokomi',
  'barbara',
  'hu_tao',
  'zhongli',
  'candace',
  'laila',
  'diona',
  'baizhu',
  'yaoyao',
  'thoma',
  'kirara',
  'chevreuse',
  'sigewinne',
  'mualani',
  'dahlia',
  'aino',
  'columbina',
  'vodyanitsa',
  'bennett',
  'kuki_shinobu',
  'dehya',
  'mika',
]);

const DEF_ONLY_SCALERS = new Set([
  'arataki_itto',
  'noelle',
  'albedo',
  'chiori',
  'gorou',
  'yun_jin',
  'kachina',
  'xilonen',
  'illuga',
]);

const ALWAYS_HUNGRY_IDS = new Set([
  'xiangling',
  'xiao',
  'arataki_itto',
  'noelle',
  'eula',
  'cyno',
  'kamisato_ayaka',
  'beidou',
  'viajero_dendro',
]);

const UNIVERSAL_BATTERIES = new Set(['shogun_raiden', 'dori', 'viajero_electro']);

const HEAL_OVER_SHIELD_ENEMIES = new Set([
  'rey_acechador_dorado',
  'senor_fuego_primigenio_corroido',
  'selenimariposa_radiante',
  'selenogeco_radiante',
  'la_sota',
  'soldado_fatui_senescal_cryo',
  'soldado_fatui_senescal_anemo',
  'bardo_abismo_llamasabismales',
]);

const FALLBACK_ARCHETYPES = [
  { id: 'mono_pyro', nombre: 'Mono Pyro', elementos_requeridos: ['Pyro'] },
  { id: 'mono_cryo', nombre: 'Mono Cryo', elementos_requeridos: ['Cryo'] },
  { id: 'mono_geo', nombre: 'Mono Geo', elementos_requeridos: ['Geo'] },
  { id: 'mono_hydro', nombre: 'Mono Hydro', elementos_requeridos: ['Hydro'] },
  { id: 'hipercarry_anemo', nombre: 'Hipercarry Anemo', elementos_requeridos: ['Anemo'] },
  { id: 'taumaturgia', nombre: 'Taumaturgia / Aquelarre', elementos_requeridos: [] },
  { id: 'dano_fisico', nombre: 'Daño Físico', elementos_requeridos: ['Cryo', 'Electro'] },
];

const APP_MULT = {
  alta: 1.0,
  media: 0.8,
  baja: 0.5,
  nula: 0.0,
};

const COUNTER_WEIGHTS = [35, 22, 12];

export function isSelfishDPS(char) {
  if (DUAL_MODE_DPS_IDS.has(char.id)) return false;
  if (SELFISH_DPS_IDS.has(char.id)) return true;
  if (!char.roles.includes('DPS en campo')) return false;
  return !char.roles.some((r) => OFF_FIELD_ROLES.has(r));
}

function hasSpecialty(char, needle) {
  return char.especialidades?.some((s) => s.toLowerCase().includes(needle.toLowerCase()));
}

function isGroupHealer(char, constellation = 0) {
  if (!char.roles.includes('Healer')) return false;
  if (char.especialidades?.some((s) => s.includes('Curación grupal C6'))) {
    return constellation >= 6;
  }
  return char.especialidades?.some((s) => s.toLowerCase().includes('curación grupal'));
}

function needsBattery(char, team, inventoryMap) {
  if (ALWAYS_HUNGRY_IDS.has(char.id)) return true;
  if (char.id === 'faruzan') {
    const c = inventoryMap[char.id]?.constellation ?? 0;
    return c < 6;
  }
  if (char.id === 'furina') {
    return team.filter((m) => m.elemento === 'Hydro').length < 2;
  }
  if (char.id === 'flins' || char.id === 'mitya') {
    return team.filter((m) => m.elemento === 'Electro').length < 2;
  }
  return false;
}

function isHighSkillOrBurstAtkScaler(char) {
  if (HP_SCALERS.has(char.id) || DEF_ONLY_SCALERS.has(char.id)) return false;
  return (
    char.roles.includes('DPS en campo') ||
    char.roles.includes('Sub-DPS fuera de campo')
  );
}

/**
 * Construye un enemigo sintético a partir de filtros libres de Abismo.
 */
export function buildFreeFilterEnemy({
  escudos = [],
  inmunidades = [],
  resistencias = [],
  arquetipos = [],
  requerirNoctambula = false,
  requerirLunar = false,
  requerirEstelar = false,
  requerirArje = '',
  requerirArquero = false,
  requerirHealer = false,
}) {
  const shieldToCounter = {
    Pyro: ['Hydro', 'Electro', 'Cryo'],
    Hydro: ['Dendro', 'Cryo', 'Electro'],
    Cryo: ['Pyro', 'Electro', 'Anemo'],
    Electro: ['Dendro', 'Cryo', 'Pyro'],
    Geo: ['Geo', 'Pyro', 'Electro'],
    Dendro: ['Pyro', 'Electro'],
    Abismo: ['Pyro', 'Dendro', 'Electro', 'Hydro'],
    'Velo Oscuro': ['Hydro', 'Dendro', 'Electro', 'Geo'],
  };

  const counterSet = [];
  for (const s of escudos) {
    for (const c of shieldToCounter[s] || []) {
      if (!counterSet.includes(c)) counterSet.push(c);
    }
  }

  const reqs = [];
  if (requerirNoctambula) {
    reqs.push('Personaje con Bendición Noctámbula para romper mecánica/escudo');
  }
  if (requerirLunar) {
    reqs.push('Reacciones Lunares para contrarrestar mecánica lunar');
  }
  if (requerirEstelar) {
    reqs.push('Reacciones de Destello Estelar para fase especial');
  }
  if (requerirArje === 'Pneuma') {
    reqs.push('Energía Pneuma para anular núcleo');
  } else if (requerirArje === 'Ousía') {
    reqs.push('Energía Ousía para anular núcleo');
  } else if (requerirArje === 'Cualquiera') {
    reqs.push('Energía Pneuma / Ousía para aniquilación');
  }
  if (requerirArquero) {
    reqs.push('Arquero o atacante aéreo para puntos débiles voladores');
  }
  if (requerirHealer) {
    reqs.push('Healer grupal contra corrosión o drenaje de vida');
  }
  if (escudos.includes('Geo')) {
    reqs.push('Mandoble o Geo para romper escudo Geo');
  }

  return {
    id: 'filtro_libre_abismo',
    nombre: 'Filtro Libre (Espiral del Abismo)',
    categoria: 'Filtro Personalizado',
    inmunidades: [...inmunidades],
    resistencias_altas: [...resistencias],
    escudos_elementales: [...escudos],
    elementos_contador: counterSet,
    requisitos_mecanicos: reqs,
    arquetipos_recomendados: [...arquetipos],
    consejo_tactico:
      'Configuración personalizada para simular escudos, inmunidades y reacciones objetivo en la Espiral del Abismo.',
  };
}

/**
 * Extrae las reglas mecánicas verificables de E.requisitos_mecanicos.
 * Evita falsos negativos sobre notas de consejos generales que no mapean a composición.
 */
export function extractMechanicalChecks(enemy) {
  const checks = [];
  const seen = new Set();
  const add = (key, label, testFn) => {
    if (!seen.has(key)) {
      seen.add(key);
      checks.push({ key, label, testFn });
    }
  };

  const reqs = enemy.requisitos_mecanicos || [];
  for (const raw of reqs) {
    const r = raw.toLowerCase();
    // Ignorar alternativas u opcionales para evitar doble conteo / penalizaciones falsas
    if (
      r.startsWith('alternativamente') ||
      r.startsWith('opcional') ||
      r.startsWith('sin reacciones lunares')
    ) {
      continue;
    }

    // 1. Arquero / aéreo
    if (
      (r.includes('arquero') ||
        r.includes('puntos débiles aéreos') ||
        r.includes('torretas aéreas') ||
        r.includes('aves hidromiméticas') ||
        r.includes('vuelos frecuentes')) &&
      !r.includes('evitar que bloquee proyectiles')
    ) {
      const allowCatalyst = r.includes('catalizador') || r.includes('largo alcance') || r.includes('movilidad');
      add('ranged', 'Ataque a distancia / derribo aéreo (Arco)', (team) =>
        team.some(
          (c) =>
            c.arma === 'Arco' ||
            hasSpecialty(c, 'voladores') ||
            hasSpecialty(c, 'objetivos aéreos') ||
            hasSpecialty(c, 'objetivos flotantes') ||
            hasSpecialty(c, 'combate aéreo') ||
            (allowCatalyst && c.arma === 'Catalizador')
        )
      );
    }

    // 2. Mandoble / Geo / pilares / escudo Geo
    if (
      r.includes('mandoble') ||
      r.includes('pilares de basalto') ||
      r.includes('calaveras acechadoras') ||
      r.includes('ancla de piedra lunar') ||
      r.includes('personaje geo')
    ) {
      const needsStrictGeo = r.includes('personaje geo') || r.includes('calaveras acechadoras');
      add('geo_heavy', needsStrictGeo ? 'Personaje Geo' : 'Mandoble, Geo o ataques pesados', (team) => {
        if (needsStrictGeo) {
          return team.some((c) => c.elemento === 'Geo');
        }
        const hasOverload =
          r.includes('sobrecarga') &&
          team.some((c) => c.elemento === 'Pyro') &&
          team.some((c) => c.elemento === 'Electro');
        return (
          hasOverload ||
          team.some(
            (c) =>
              c.arma === 'Mandoble' ||
              c.elemento === 'Geo' ||
              hasSpecialty(c, 'pilares geo') ||
              hasSpecialty(c, 'escudos geo') ||
              hasSpecialty(c, 'ataque descendente')
          )
        );
      });
    }

    // 3. Reacción Aceleración
    if (r.includes('reacción aceleración') || r.includes('electro o aceleración')) {
      const allowElectroOnly = r.includes('electro o aceleración');
      add('quicken', allowElectroOnly ? 'Electro / Aceleración' : 'Reacción Aceleración (Dendro + Electro)', (team) => {
        const hasE = team.some((c) => c.elemento === 'Electro');
        const hasD = team.some((c) => c.elemento === 'Dendro');
        return allowElectroOnly ? hasE : hasE && hasD;
      });
    }

    // 4. Reacción Congelación
    if (r.includes('reacción congelación') || r.includes('congelarla durante su carga')) {
      add('freeze', 'Reacción Congelación (Hydro + Cryo)', (team) => {
        return team.some((c) => c.elemento === 'Hydro') && team.some((c) => c.elemento === 'Cryo');
      });
    }

    // 5. Reacción Electrocargado
    if (
      r.includes('reacción electrocargado') ||
      r.includes('electrocargado o electrocargado lunar') ||
      r.includes('con electrocargado')
    ) {
      add('ec', 'Electrocargado / Electrocargado Lunar', (team) => {
        return team.some((c) => c.elemento === 'Hydro') && team.some((c) => c.elemento === 'Electro');
      });
    }

    // 6. Pneuma / Ousía
    if (r.includes('pneuma') || r.includes('ousía') || r.includes('ousia')) {
      const wantsPneuma = r.includes('pneuma');
      const wantsOusia = r.includes('ousía') || r.includes('ousia');
      const wantsBoth = wantsPneuma && wantsOusia;
      add('arkhe', wantsBoth ? 'Energía Arjé (Pneuma / Ousía)' : wantsPneuma ? 'Energía Pneuma' : 'Energía Ousía', (team) => {
        if (wantsBoth) {
          return team.some((c) => hasSpecialty(c, 'pneuma') || hasSpecialty(c, 'ousía'));
        }
        if (wantsPneuma) return team.some((c) => hasSpecialty(c, 'pneuma'));
        if (wantsOusia) return team.some((c) => hasSpecialty(c, 'ousía'));
        return false;
      });
    }

    // 7. Bendición Noctámbula
    if (r.includes('bendición noctámbula')) {
      const allowsHighFreq = r.includes('altísima frecuencia') || r.includes('alta frecuencia');
      add('noctambula', 'Bendición Noctámbula', (team) => {
        if (team.some((c) => hasSpecialty(c, 'bendición noctámbula'))) return true;
        if (allowsHighFreq) {
          const els = new Set(team.map((c) => c.elemento));
          return (
            (els.has('Pyro') && els.has('Dendro')) ||
            (els.has('Hydro') && els.has('Dendro') && els.has('Electro'))
          );
        }
        return false;
      });
    }

    // 8. Escalada vertical
    if (r.includes('escalada vertical')) {
      add('escalada', 'Escalada vertical (pilares)', (team) =>
        team.some((c) => hasSpecialty(c, 'escalada vertical'))
      );
    }

    // 9. Healer / Corrosión / Crisálida / Pacto Vital
    if (
      r.includes('healer') ||
      r.includes('corrosión') ||
      r.includes('crisálida radiante') ||
      r.includes('pacto vital')
    ) {
      const allowShield = r.includes('escudero o healer') || r.includes('healer o escudero');
      const strictGroup = r.includes('healer grupal') || r.includes('corrosión') || r.includes('crisálida');
      add(
        'healer_req',
        allowShield
          ? 'Healer o Escudero'
          : strictGroup
            ? 'Healer / Curación contra drenaje'
            : 'Healer obligatorio',
        (team, inv) => {
          if (allowShield) {
            return team.some((c) => c.roles.includes('Healer') || c.roles.includes('Escudero'));
          }
          if (strictGroup) {
            return team.some((c) => isGroupHealer(c, inv[c.id]?.constellation ?? 0) || c.roles.includes('Healer'));
          }
          return team.some((c) => c.roles.includes('Healer'));
        }
      );
    } else if (r.includes('escudero obligatorio') || r.includes('escudero (preferiblemente') || r.includes('escudero o resistencia')) {
      add('shield_req', 'Escudero en equipo', (team) =>
        team.some((c) => c.roles.includes('Escudero'))
      );
    }

    // 10. Presagio Lunar / Reacciones Lunares
    if (r.includes('presagio lunar')) {
      add('presagio_lunar', 'Presagio Lunar: Resplandor Ascendente (≥2 Nod Krai)', (team) => {
        return team.filter((c) => hasSpecialty(c, 'presagio lunar')).length >= 2;
      });
    } else if (r.includes('reacciones lunares')) {
      add('lunar', 'Reacciones Lunares', (team) => {
        const hasEnabler = team.some((c) => hasSpecialty(c, 'habilitador reacciones lunares'));
        if (!hasEnabler) return false;
        const els = new Set(team.map((c) => c.elemento));
        return (
          (els.has('Hydro') && els.has('Electro')) ||
          (els.has('Hydro') && els.has('Dendro')) ||
          (els.has('Hydro') && els.has('Geo'))
        );
      });
    }

    // 11. Destello Estelar
    if (r.includes('destello estelar') || r.includes('superconductor estelar')) {
      add('estelar', 'Reacciones de Destello Estelar', (team) => {
        const hasEnabler = team.some((c) => hasSpecialty(c, 'habilitador destello estelar'));
        if (!hasEnabler) return false;
        const els = new Set(team.map((c) => c.elemento));
        return els.has('Cryo') && (els.has('Electro') || els.has('Anemo'));
      });
    }

    // 12. Aplicación Cryo constante (Máquina de control)
    if (r.includes('aplicación cryo constante')) {
      add('cryo_high', 'Aplicación Cryo constante', (team) => {
        const cryoUnits = team.filter((c) => c.elemento === 'Cryo');
        return cryoUnits.some((c) => c.aplicacion_elemental === 'alta') || cryoUnits.length >= 2;
      });
    }

    // 13. Personaje Dendro obligatorio (Hipóstasis Dendro)
    if (r.includes('al menos un personaje dendro obligatorio')) {
      add('dendro_req', 'Personaje Dendro obligatorio', (team) =>
        team.some((c) => c.elemento === 'Dendro')
      );
    }

    // 14. Personaje Electro obligatorio (Narukami)
    if (r.includes('al menos un personaje electro')) {
      add('electro_req', 'Personaje Electro en equipo', (team) =>
        team.some((c) => c.elemento === 'Electro')
      );
    }

    // 15. Doble elemento ofensivo
    if (r.includes('doble elemento ofensivo') || r.includes('2 elementos ofensivos') || r.includes('doble fuente de daño elemental')) {
      add('dual_offense', 'Doble elemento ofensivo', (team) => {
        const offEls = new Set(
          team
            .filter((c) => c.roles.includes('DPS en campo') || c.roles.includes('Sub-DPS fuera de campo'))
            .map((c) => c.elemento)
        );
        return offEls.size >= 2;
      });
    }

    // 16. Control de masas (Apep, Pescadores, Doncella)
    if (r.includes('control de masas') && !r.includes('interrupción')) {
      const allowFreeze = r.includes('congelación');
      add('cc', allowFreeze ? 'Control de masas o Congelación' : 'Control de masas / daño en área', (team) => {
        if (team.some((c) => c.roles.includes('Control de masas'))) return true;
        if (allowFreeze) {
          return team.some((c) => c.elemento === 'Hydro') && team.some((c) => c.elemento === 'Cryo');
        }
        return false;
      });
    }

    // 17. Aplicación Pyro continua (Magmadragón / Surcamagma / Yumkasaurio)
    if (r.includes('aplicación pyro continua') || r.includes('encender las 3 flamigranadas') || r.includes('saturar') || r.includes('aplicación pyro intensa')) {
      add('pyro_app', 'Aplicación Pyro continua', (team) =>
        team.some((c) => c.elemento === 'Pyro' && c.aplicacion_elemental !== 'nula')
      );
    }
  }

  return checks;
}

/**
 * Determina arquetipos activos A(T) según reacciones.json + mono/regionales.
 */
function getActiveArchetypes(team, reacciones) {
  const els = new Set(team.map((c) => c.elemento));
  const active = [];

  for (const arq of reacciones) {
    const req = arq.elementos_requeridos || [];
    let ok = false;

    if (arq.nombre === 'Torbellino') {
      ok = els.has('Anemo') && PHEC.some((el) => els.has(el));
    } else if (arq.nombre === 'Cristalización') {
      ok = els.has('Geo') && PHEC.some((el) => els.has(el));
    } else {
      ok = req.every((el) => els.has(el));
    }

    if (!ok) continue;

    if (
      arq.nombre === 'Electrocargado Lunar' ||
      arq.nombre === 'Florecimiento Lunar' ||
      arq.nombre === 'Cristalización Lunar'
    ) {
      const hasSpecificLunar = team.some(
        (c) =>
          hasSpecialty(c, 'habilitador reacciones lunares') &&
          c.arquetipos.includes(arq.nombre)
      );
      if (!hasSpecificLunar) continue;
    }

    if (arq.nombre === 'Superconductor Estelar' || arq.nombre === 'Torbellino Estelar') {
      const hasSpecificEstelar = team.some(
        (c) =>
          hasSpecialty(c, 'habilitador destello estelar') &&
          c.arquetipos.includes(arq.nombre)
      );
      if (!hasSpecificEstelar) continue;
    }

    active.push(arq);
  }

  // Arquetipos complementarios de personajes (Mono / Hipercarry / Taumaturgia)
  const hexCount = team.filter((c) => hasSpecialty(c, 'taumaturgia')).length;
  if (hexCount >= 2) {
    active.push(FALLBACK_ARCHETYPES.find((a) => a.nombre === 'Taumaturgia / Aquelarre'));
  }
  for (const el of ['Pyro', 'Cryo', 'Geo', 'Hydro']) {
    const countEl = team.filter((c) => c.elemento === el).length;
    if (countEl >= 3) {
      active.push(FALLBACK_ARCHETYPES.find((a) => a.nombre === `Mono ${el}`));
    }
  }
  const anemoCount = team.filter((c) => c.elemento === 'Anemo').length;
  if (anemoCount >= 2 && team.some((c) => c.arquetipos.includes('Hipercarry Anemo'))) {
    active.push(FALLBACK_ARCHETYPES.find((a) => a.nombre === 'Hipercarry Anemo'));
  }

  return active.filter(Boolean);
}

/**
 * Evalúa bloqueos duros H1-H6 y regla de supervivencia.
 */
function passesHardFilters(team, enemy, requireSurvival) {
  // H1: Exclusividad elemental del Viajero
  let travelerCount = 0;
  for (const c of team) {
    if (c.id.startsWith('viajero_')) travelerCount++;
  }
  if (travelerCount > 1) return false;

  // H2: Conflicto de DPS egoístas
  let selfishCount = 0;
  for (const c of team) {
    if (isSelfishDPS(c)) selfishCount++;
  }
  if (selfishCount > 1) return false;

  // H3: Núcleo mínimo de daño viable
  const onFieldCount = team.filter((c) => c.roles.includes('DPS en campo')).length;
  const offFieldDpsCount = team.filter((c) => c.roles.includes('Sub-DPS fuera de campo')).length;
  if (onFieldCount === 0 && offFieldDpsCount < 2) return false;

  // H4: Inmunidad elemental del objetivo
  const imm = new Set(enemy.inmunidades || []);
  if (imm.size > 0) {
    const hasStellarBypass =
      enemy.id === 'reflejo_congelado' &&
      team.some((c) => hasSpecialty(c, 'habilitador destello estelar')) &&
      team.some((c) => c.elemento === 'Electro' || c.elemento === 'Anemo');

    const damageUnits = team.filter(
      (c) => c.roles.includes('DPS en campo') || c.roles.includes('Sub-DPS fuera de campo')
    );

    if (damageUnits.length === 0 || damageUnits.every((c) => imm.has(c.elemento))) {
      if (!(enemy.id === 'reflejo_congelado' && hasStellarBypass)) {
        return false;
      }
    }

    for (const c of team) {
      if (!c.roles.includes('DPS en campo')) continue;
      if (!imm.has(c.elemento)) continue;

      if (enemy.id === 'hipostasis_dendro' && c.elemento === 'Dendro') {
        // Excepción H4: permite Dendro como soporte/aplicador si no es DPS en campo primario y hay otro daño no-Dendro
        const isPrimaryOnField = c.roles[0] === 'DPS en campo';
        const hasOtherDamage = damageUnits.some((d) => d.id !== c.id && !imm.has(d.elemento));
        if (!isPrimaryOnField && hasOtherDamage) continue;
      }

      if (enemy.id === 'reflejo_congelado' && c.elemento === 'Cryo' && hasStellarBypass) {
        continue;
      }

      return false;
    }
  }

  // H5: Restricciones elementales estrictas de pasivas (Nilou, Chevreuse, Skirk)
  const ids = new Set(team.map((c) => c.id));
  const els = new Set(team.map((c) => c.elemento));

  if (ids.has('nilou')) {
    if (![...els].every((e) => e === 'Hydro' || e === 'Dendro') || !els.has('Dendro')) {
      return false;
    }
  }
  if (ids.has('chevreuse')) {
    if (![...els].every((e) => e === 'Pyro' || e === 'Electro') || !els.has('Electro')) {
      return false;
    }
  }
  if (ids.has('skirk')) {
    if (![...els].every((e) => e === 'Hydro' || e === 'Cryo') || !els.has('Hydro')) {
      return false;
    }
  }

  // H6: Requisito mecánico bloqueante absoluto
  if (enemy.id === 'hipostasis_dendro' && !els.has('Dendro')) {
    return false;
  }

  // Supervivencia (si está activa)
  if (requireSurvival) {
    const hasSustain = team.some(
      (c) => c.roles.includes('Healer') || c.roles.includes('Escudero')
    );
    if (!hasSustain) return false;
  }

  return true;
}

/**
 * Calcula los 7 vectores de puntuación S(T, E) y construye explicación en español.
 */
export function scoreTeam(team, enemy, reacciones, inventoryMap, options = {}, mechChecks = null) {
  const checks = mechChecks || extractMechanicalChecks(enemy);
  const { priorizarBateria = true } = options;

  // 1. S_counter (0 a +51)
  let sCounter = 0;
  const counterReasons = [];
  const counters = enemy.elementos_contador || [];
  const hasShieldOrTargetedCounter =
    (enemy.escudos_elementales && enemy.escudos_elementales.length > 0) ||
    (counters.length > 0 && counters.length <= 4);

  if (hasShieldOrTargetedCounter && counters.length > 0) {
    const bestAppByEl = {};
    for (const el of counters) {
      let best = 0;
      for (const c of team) {
        if (c.elemento === el) {
          const mult = APP_MULT[c.aplicacion_elemental] ?? 0;
          if (mult > best) best = mult;
        }
      }
      bestAppByEl[el] = best;
    }

    let primaryEl = null;
    let primaryScore = 0;
    counters.forEach((el, idx) => {
      const w = COUNTER_WEIGHTS[idx] ?? 12;
      const sc = w * (bestAppByEl[el] || 0);
      if (sc > primaryScore) {
        primaryScore = sc;
        primaryEl = el;
      }
    });

    if (primaryEl) {
      sCounter += primaryScore;
      counterReasons.push(`${primaryEl} principal (+${primaryScore.toFixed(1).replace(/\.0$/, '')})`);
      const extraCounters = counters
        .filter((el) => el !== primaryEl && (bestAppByEl[el] || 0) > 0)
        .map((el) => ({ el, score: 8 * bestAppByEl[el] }))
        .sort((a, b) => b.score - a.score)
        .slice(0, 2);

      for (const extra of extraCounters) {
        sCounter += extra.score;
        counterReasons.push(`${extra.el} adicional (+${extra.score.toFixed(1).replace(/\.0$/, '')})`);
      }
    }
    sCounter = Math.min(51, Math.round(sCounter * 10) / 10);
  }

  // 2. S_mec (+30 por cumplido, -25 por omitido)
  let sMec = 0;
  const mechReasons = [];
  for (const chk of checks) {
    const ok = chk.testFn(team, inventoryMap);
    if (ok) {
      sMec += 30;
      mechReasons.push({ label: chk.label, ok: true, pts: 30 });
    } else {
      sMec -= 25;
      mechReasons.push({ label: chk.label, ok: false, pts: -25 });
    }
  }

  // 3. S_arq (0 a +58) y selección de arquetipo dominante a*
  const activeArqs = getActiveArchetypes(team, reacciones);
  const enemyArqs = new Set(enemy.arquetipos_recomendados || []);
  const selfishChar = team.find((c) => isSelfishDPS(c));

  let bestArq = null;
  let sArq = 0;

  for (const arq of activeArqs) {
    const na = team.filter((c) => c.arquetipos.includes(arq.nombre)).length;
    const isRec = enemyArqs.has(arq.nombre) ? 1 : 0;
    const selfishMismatch =
      selfishChar && !selfishChar.arquetipos.includes(arq.nombre) ? 1 : 0;
    const val = Math.max(0, 10 * na + 18 * isRec - 35 * selfishMismatch);
    // Preferir arquetipos oficiales de Sección 2 en empate
    const isOfficial = !arq.id.startsWith('mono_') && arq.id !== 'hipercarry_anemo' && arq.id !== 'taumaturgia' && arq.id !== 'dano_fisico';
    if (
      val > sArq ||
      (val === sArq && bestArq && isOfficial && !reacciones.some((r) => r.nombre === bestArq.nombre))
    ) {
      sArq = val;
      bestArq = arq;
    }
  }
  sArq = Math.min(58, sArq);

  // 4. S_cons (Consonancias y bonos regionales)
  let sCons = 0;
  const consReasons = [];
  const elCounts = {};
  for (const c of team) {
    elCounts[c.elemento] = (elCounts[c.elemento] || 0) + 1;
  }
  const distinctEls = Object.keys(elCounts).length;
  const bestArqName = bestArq?.nombre || '';

  if ((elCounts.Pyro || 0) >= 2 && team.some((c) => isHighSkillOrBurstAtkScaler(c))) {
    sCons += 10;
    consReasons.push('Consonancia Pyro (+10)');
  }
  if ((elCounts.Hydro || 0) >= 2 && team.some((c) => HP_SCALERS.has(c.id))) {
    sCons += 10;
    consReasons.push('Consonancia Hydro (+10)');
  }
  if (
    (elCounts.Dendro || 0) >= 2 &&
    ['Florecimiento', 'Sobreflorecimiento', 'Crepitar', 'Aceleración / Intensificación / Propagación', 'Quemadura', 'Florecimiento Lunar'].includes(bestArqName)
  ) {
    sCons += 12;
    consReasons.push('Consonancia Dendro (+12)');
  }
  if (
    (elCounts.Cryo || 0) >= 2 &&
    ['Congelación', 'Derretido', 'Superconductor Estelar', 'Torbellino Estelar', 'Mono Cryo'].includes(bestArqName)
  ) {
    sCons += 10;
    consReasons.push('Consonancia Cryo (+10)');
  }
  if (
    (elCounts.Geo || 0) >= 2 &&
    (team.some((c) => c.roles.includes('Escudero')) ||
      bestArqName === 'Cristalización' ||
      bestArqName === 'Cristalización Lunar' ||
      bestArqName === 'Mono Geo')
  ) {
    sCons += 12;
    consReasons.push('Consonancia Geo (+12)');
  }
  if ((elCounts.Electro || 0) >= 2) {
    sCons += 7;
    consReasons.push('Consonancia Electro (+7)');
  }
  if ((elCounts.Anemo || 0) >= 2) {
    sCons += 5;
    consReasons.push('Consonancia Anemo (+5)');
  }
  if (distinctEls === 4) {
    sCons += 3;
    consReasons.push('4 elementos distintos (+3)');
  }

  // Bonos regionales
  const presagioCount = team.filter((c) => hasSpecialty(c, 'presagio lunar')).length;
  if (presagioCount >= 2) {
    sCons += 14;
    consReasons.push('Presagio Lunar: Resplandor Ascendente (+14)');
    const nonPresagioSupport = team.some(
      (c) =>
        !hasSpecialty(c, 'presagio lunar') &&
        (c.roles.includes('Soporte / Buffer') || c.roles.includes('Sub-DPS fuera de campo'))
    );
    if (nonPresagioSupport) {
      sCons += 6;
      consReasons.push('Bono soporte no-Lunar (+6)');
    }
  }

  const taumaCount = team.filter((c) => hasSpecialty(c, 'taumaturgia')).length;
  if (taumaCount >= 2) {
    sCons += 12;
    consReasons.push('Taumaturgia: Rito Secreto (+12)');
  }

  const teamIds = new Set(team.map((c) => c.id));
  if (teamIds.has('escoffier') && team.every((c) => c.elemento === 'Hydro' || c.elemento === 'Cryo')) {
    sCons += 28;
    consReasons.push('Escoffier Hydro/Cryo puro (+28)');
  }
  if (teamIds.has('chasca')) {
    const distinctPhec = PHEC.filter((el) => (elCounts[el] || 0) > 0).length;
    if (distinctPhec >= 3) {
      sCons += 18;
      consReasons.push('Chasca 3 elementos PHEC (+18)');
    }
  }
  if (teamIds.has('varka') && (elCounts.Anemo || 0) === 2) {
    const hasPairPhec = PHEC.some((el) => elCounts[el] === 2);
    if (hasPairPhec) {
      sCons += 18;
      consReasons.push('Varka 2 Anemo + 2 PHEC iguales (+18)');
    }
  }

  // 5. P_res (Penalización por RES >= 50%)
  let pRes = 0;
  const penReasons = [];
  const highRes = new Set(enemy.resistencias_altas || []);
  const isPyroHeatBoss =
    enemy.id === 'magmadragon_candente' || enemy.id === 'surcamagma_devoratierra';

  for (const c of team) {
    if (!highRes.has(c.elemento)) continue;
    if (isPyroHeatBoss && c.elemento === 'Pyro' && !isSelfishDPS(c)) {
      continue; // Exención para aplicadores Pyro de soporte
    }
    if (c.roles.includes('DPS en campo')) {
      pRes -= 20;
      penReasons.push(`${c.nombre}: DPS vs RES ${c.elemento} (-20)`);
    } else if (c.roles.includes('Sub-DPS fuera de campo')) {
      pRes -= 8;
      penReasons.push(`${c.nombre}: Sub-DPS vs RES ${c.elemento} (-8)`);
    }
  }

  // 6. P_anti (Huecos muertos y antisinergias)
  let pAnti = 0;
  const countersSet = new Set(counters);
  if (bestArq) {
    for (const c of team) {
      if (c.arquetipos.includes(bestArq.nombre)) continue;
      if (isSelfishDPS(c)) {
        pAnti -= 30;
        penReasons.push(`${c.nombre}: DPS ajeno a ${bestArq.nombre} (-30)`);
      } else {
        const hasUtil =
          c.roles.includes('Soporte / Buffer') ||
          c.roles.includes('Healer') ||
          c.roles.includes('Escudero') ||
          c.roles.includes('Batería') ||
          c.roles.includes('Control de masas');
        if (!hasUtil && !countersSet.has(c.elemento)) {
          pAnti -= 12;
          penReasons.push(`${c.nombre}: hueco sin sinergia (-12)`);
        } else {
          pAnti -= 5;
          penReasons.push(`${c.nombre}: utilidad parcial fuera de ${bestArq.nombre} (-5)`);
        }
      }
    }
  }

  // Antisinergias tácticas directas
  const hasPyro = (elCounts.Pyro || 0) > 0;
  const hasCryoShield = (enemy.escudos_elementales || []).includes('Cryo');
  if (bestArqName === 'Congelación' && hasPyro && !hasCryoShield) {
    pAnti -= 20;
    penReasons.push('Pyro rompe Congelación (-20)');
  }
  if (
    enemy.id === 'magmadragon_candente' &&
    ((elCounts.Hydro || 0) > 0 || (elCounts.Cryo || 0) > 0)
  ) {
    pAnti -= 25;
    penReasons.push('Hydro/Cryo enfría al Magmadragón (-25)');
  }
  if (
    enemy.id === 'caballero_serpiente_negra_aire' &&
    team.some((c) => c.roles.includes('Escudero'))
  ) {
    pAnti -= 25;
    penReasons.push('Escudero activa bufos del Caballero Serpiente (-25)');
  }

  // 7. Regla de supervivencia y prioridad de curación
  let sSurv = 0;
  const survReasons = [];
  const needsHealerPriority =
    HEAL_OVER_SHIELD_ENEMIES.has(enemy.id) || teamIds.has('furina');

  if (needsHealerPriority) {
    const healers = team.filter((c) => c.roles.includes('Healer'));
    if (healers.length > 0) {
      const hasGroup = healers.some((c) =>
        isGroupHealer(c, inventoryMap[c.id]?.constellation ?? 0)
      );
      if (hasGroup) {
        sSurv += 12;
        survReasons.push('Curación grupal frente a drenaje / Furina (+12)');
      }
    } else {
      sSurv -= 25;
      penReasons.push('Falta Healer ante Corrosión / Pacto / Furina (-25)');
    }
  }

  // 8. S_energia (Modelo de déficit energético y Batería)
  let sEnergy = 0;
  const energyReasons = [];
  let sameElBonusUsed = false;

  for (const c of team) {
    if (!needsBattery(c, team, inventoryMap)) continue;
    const otherBatteries = team.filter((b) => b.id !== c.id && b.roles.includes('Batería'));
    const directBattery = otherBatteries.find(
      (b) => b.elemento === c.elemento || UNIVERSAL_BATTERIES.has(b.id)
    );

    if (directBattery) {
      if (!sameElBonusUsed) {
        const pts = priorizarBateria ? 6 : 3;
        sEnergy += pts;
        sameElBonusUsed = true;
        energyReasons.push(`${directBattery.nombre} recarga a ${c.nombre} (+${pts})`);
      } else {
        energyReasons.push(`${directBattery.nombre} cubre energía de ${c.nombre}`);
      }
    } else {
      const offBattery = otherBatteries.find(
        (b) => b.id === 'fischl' || b.roles.includes('Batería') || inventoryMap[b.id]?.favonius
      );
      if (offBattery) {
        const pen = priorizarBateria ? -4 : -2;
        sEnergy += pen;
        energyReasons.push(`Batería de otro elemento para ${c.nombre} (${pen})`);
      } else {
        const pen = priorizarBateria ? -18 : -6;
        sEnergy += pen;
        energyReasons.push(`${c.nombre} sin batería compatible (${pen})`);
      }
    }
  }

  // Desempate por prioridad e inversión del jugador (sin distorsionar puntuación base)
  let priorityTieBreak = 0;
  for (const c of team) {
    const meta = inventoryMap[c.id];
    if (meta?.priority) priorityTieBreak += 0.35;
    if (meta?.constellation) priorityTieBreak += meta.constellation * 0.03;
  }

  const totalScore =
    Math.round((sCounter + sMec + sArq + sCons + sSurv + sEnergy + pRes + pAnti) * 10) / 10;

  return {
    team,
    score: totalScore,
    tieBreaker: Math.round((totalScore + priorityTieBreak) * 100) / 100,
    archetype: bestArq,
    breakdown: {
      counter: sCounter,
      mecanicas: sMec,
      arquetipo: sArq,
      consonancia: sCons,
      supervivencia: sSurv,
      energia: sEnergy,
      penalizaciones: pRes + pAnti,
    },
    reasons: {
      counter: counterReasons,
      mecanicas: mechReasons,
      consonancia: consReasons,
      energia: energyReasons,
      supervivencia: survReasons,
      penalizaciones: penReasons,
    },
  };
}

/**
 * Sugiere reemplazos F2P 4★ del inventario real del jugador si faltan piezas clave del arquetipo.
 */
export function getF2PReplacements(scoredTeam, enemy, allCharacters, inventoryMap) {
  const arq = scoredTeam.archetype;
  if (!arq) return [];

  const charById = new Map(allCharacters.map((c) => [c.id, c]));
  const teamIds = new Set(scoredTeam.team.map((c) => c.id));
  const suggestions = [];

  // Buscar 5★ clave recomendados en estructura_equipo_ideal o del arquetipo no poseídos
  const missingKeyChars = allCharacters.filter((c) => {
    if (c.rareza !== 5) return false;
    if (inventoryMap[c.id]?.owned) return false;
    if (!c.arquetipos.includes(arq.nombre)) return false;
    // Priorizar personajes mencionados en la estructura ideal del arquetipo
    const idealStr = Object.values(arq.estructura_equipo_ideal || {}).join(' ');
    return idealStr.includes(c.nombre);
  });

  const seenRepl = new Set();
  for (const missing of missingKeyChars.slice(0, 3)) {
    const ownedF2P = (missing.reemplazos_f2p || [])
      .map((id) => charById.get(id))
      .filter((r) => r && inventoryMap[r.id]?.owned);

    // También considerar Viajero gratuito si aplica al elemento del arquetipo
    const freeTravelerId = `viajero_${missing.elemento.toLowerCase()}`;
    const freeTraveler = charById.get(freeTravelerId);
    if (
      freeTraveler &&
      ['viajero_dendro', 'viajero_pyro', 'viajero_cryo'].includes(freeTraveler.id) &&
      inventoryMap[freeTraveler.id]?.owned &&
      !ownedF2P.some((x) => x.id === freeTraveler.id)
    ) {
      ownedF2P.push(freeTraveler);
    }

    if (ownedF2P.length > 0) {
      const picked = ownedF2P.find((r) => !teamIds.has(r.id)) || ownedF2P[0];
      if (!seenRepl.has(picked.id)) {
        seenRepl.add(picked.id);
        suggestions.push({
          missingName: missing.nombre,
          missingElemento: missing.elemento,
          replacement: picked,
          inCurrentTeam: teamIds.has(picked.id),
        });
      }
    }
  }

  return suggestions;
}

/**
 * Poda estratificada de candidatos <= 26 unidades para rendimiento móvil <1s.
 */
function pruneCandidates(eligible, enemy, checks, pinnedIds, inventoryMap) {
  if (eligible.length <= 26) return eligible;

  const counterSet = new Set(enemy.elementos_contador || []);
  const recArqs = new Set(enemy.arquetipos_recomendados || []);
  const highRes = new Set(enemy.resistencias_altas || []);

  const scored = eligible.map((c) => {
    let u = 0;
    if (counterSet.has(c.elemento)) u += 30;
    if (
      checks.some((chk) => {
        // Heurística individual de aporte mecánico
        return chk.testFn([c], inventoryMap);
      })
    ) {
      u += 25;
    }
    if (c.arquetipos.some((a) => recArqs.has(a))) u += 15;
    if (
      c.roles.includes('Healer') ||
      c.roles.includes('Escudero') ||
      c.roles.includes('Batería')
    ) {
      u += 10;
    }
    if (highRes.has(c.elemento)) u -= 30;
    if (inventoryMap[c.id]?.priority) u += 8;
    // Asegurar diversidad para habilitadores especiales
    if (hasSpecialty(c, 'habilitador reacciones lunares') || hasSpecialty(c, 'habilitador destello estelar')) {
      u += 12;
    }
    return { char: c, u };
  });

  scored.sort((a, b) => b.u - a.u);

  const selected = [];
  const selectedIds = new Set();

  const addChar = (c) => {
    if (!selectedIds.has(c.id)) {
      selectedIds.add(c.id);
      selected.push(c);
    }
  };

  // Mantener siempre personajes fijados
  for (const pid of pinnedIds) {
    const found = eligible.find((c) => c.id === pid);
    if (found) addChar(found);
  }

  // Cuotas mínimas por rol (6 DPS, 8 Sub-DPS/Aplicador, 6 Soporte/Batería, 6 Healer/Escudero)
  const pickQuota = (pred, limit) => {
    let count = 0;
    for (const item of scored) {
      if (count >= limit || selected.length >= 26) break;
      if (pred(item.char) && !selectedIds.has(item.char.id)) {
        addChar(item.char);
        count++;
      }
    }
  };

  pickQuota((c) => c.roles.includes('DPS en campo'), 6);
  pickQuota(
    (c) => c.roles.includes('Sub-DPS fuera de campo') || c.roles.includes('Aplicador elemental'),
    8
  );
  pickQuota(
    (c) => c.roles.includes('Soporte / Buffer') || c.roles.includes('Batería'),
    6
  );
  pickQuota((c) => c.roles.includes('Healer') || c.roles.includes('Escudero'), 6);

  // Salvaguarda para requisitos mecánicos obligatorios o raros (p. ej. Dendro ante Hipóstasis Dendro)
  if (enemy.id === 'hipostasis_dendro') {
    for (const item of scored) {
      if (item.char.elemento === 'Dendro' && selected.length < 26) addChar(item.char);
      if (selected.filter((c) => c.elemento === 'Dendro').length >= 2) break;
    }
  }

  for (const item of scored) {
    if (selected.length >= 26) break;
    addChar(item.char);
  }

  return selected;
}

/**
 * Ejecuta búsqueda combinatoria determinista de Top K equipos.
 */
export function recommendTeams({
  inventory,
  enemy,
  allCharacters,
  reacciones,
  options = {},
}) {
  const {
    requerirSupervivencia = true,
    priorizarBateria = true,
    pinnedIds = [],
    topK = 5,
    excludedIds = new Set(),
  } = options;

  const ownedChars = allCharacters.filter(
    (c) => inventory[c.id]?.owned && !excludedIds.has(c.id)
  );

  if (ownedChars.length < 4) {
    return {
      teams: [],
      warning:
        ownedChars.length === 0
          ? 'No tienes personajes marcados en tu inventario.'
          : `Solo tienes ${ownedChars.length} personajes disponibles; se necesitan al menos 4.`,
      relaxedSurvival: false,
      evaluatedCount: 0,
    };
  }

  const validPinned = pinnedIds.filter((id) => ownedChars.some((c) => c.id === id));
  const pinnedChars = validPinned.map((id) => ownedChars.find((c) => c.id === id));

  // Verificar conflictos directos entre personajes fijados
  if (pinnedChars.filter((c) => c.id.startsWith('viajero_')).length > 1) {
    return {
      teams: [],
      warning: 'No puedes fijar dos variantes elementales del Viajero en el mismo equipo (regla H1).',
      relaxedSurvival: false,
      evaluatedCount: 0,
    };
  }
  if (pinnedChars.filter((c) => isSelfishDPS(c)).length > 1) {
    return {
      teams: [],
      warning: 'Has fijado dos DPS egoístas que compiten por el tiempo en campo (regla H2).',
      relaxedSurvival: false,
      evaluatedCount: 0,
    };
  }

  // Verificar si es necesario relajar supervivencia por falta de Healer/Escudero en inventario
  const hasAnySustain = ownedChars.some(
    (c) => c.roles.includes('Healer') || c.roles.includes('Escudero')
  );
  const effectiveSurvival = requerirSupervivencia && hasAnySustain;
  const relaxedSurvival = requerirSupervivencia && !hasAnySustain;

  // Poda temprana individual para H4 (inmunidad de DPS puro) y H6 si aplica
  const imm = new Set(enemy.inmunidades || []);
  const eligible = ownedChars.filter((c) => {
    if (validPinned.includes(c.id)) return true;
    // Si es DPS egoísta puro inmune (sin excepción), podar antes de combinar
    if (imm.has(c.elemento) && c.roles.length === 1 && c.roles[0] === 'DPS en campo') {
      if (enemy.id === 'reflejo_congelado' && c.elemento === 'Cryo') return true;
      return false;
    }
    return true;
  });

  if (eligible.length < 4) {
    return {
      teams: [],
      warning:
        'Tus personajes disponibles son inmunes ante este enemigo o no alcanzan 4 integrantes válidos.',
      relaxedSurvival,
      evaluatedCount: 0,
    };
  }

  const mechChecks = extractMechanicalChecks(enemy);
  const pool = pruneCandidates(eligible, enemy, mechChecks, validPinned, inventory);
  const nonPinned = pool.filter((c) => !validPinned.includes(c.id));
  const slotsNeeded = 4 - pinnedChars.length;

  const results = [];
  let evaluatedCount = 0;

  const evaluateQuartet = (quartet) => {
    evaluatedCount++;
    if (!passesHardFilters(quartet, enemy, effectiveSurvival)) return;
    const scored = scoreTeam(
      quartet,
      enemy,
      reacciones,
      inventory,
      { priorizarBateria },
      mechChecks
    );
    results.push(scored);
  };

  if (slotsNeeded === 0) {
    evaluateQuartet(pinnedChars);
  } else if (slotsNeeded === 1) {
    for (let i = 0; i < nonPinned.length; i++) {
      evaluateQuartet([...pinnedChars, nonPinned[i]]);
    }
  } else if (slotsNeeded === 2) {
    for (let i = 0; i < nonPinned.length; i++) {
      for (let j = i + 1; j < nonPinned.length; j++) {
        evaluateQuartet([...pinnedChars, nonPinned[i], nonPinned[j]]);
      }
    }
  } else if (slotsNeeded === 3) {
    for (let i = 0; i < nonPinned.length; i++) {
      for (let j = i + 1; j < nonPinned.length; j++) {
        for (let k = j + 1; k < nonPinned.length; k++) {
          evaluateQuartet([...pinnedChars, nonPinned[i], nonPinned[j], nonPinned[k]]);
        }
      }
    }
  } else {
    const n = nonPinned.length;
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        for (let k = j + 1; k < n; k++) {
          for (let l = k + 1; l < n; l++) {
            evaluateQuartet([nonPinned[i], nonPinned[j], nonPinned[k], nonPinned[l]]);
          }
        }
      }
    }
  }

  results.sort((a, b) => b.tieBreaker - a.tieBreaker);
  const topTeams = results.slice(0, topK).map((scored) => ({
    ...scored,
    replacements: getF2PReplacements(scored, enemy, allCharacters, inventory),
  }));

  let warning = null;
  if (topTeams.length === 0) {
    warning =
      'Ninguna combinación de 4 personajes cumple todos los filtros excluyentes (revisa inmunidades, pasivas estrictas de Nilou/Chevreuse/Skirk o personajes fijados).';
  } else if (relaxedSurvival) {
    warning =
      'No tienes ningún Healer o Escudero marcado; se relajó temporalmente el filtro de supervivencia.';
  }

  return {
    teams: topTeams,
    warning,
    relaxedSurvival,
    evaluatedCount,
  };
}

/**
 * Emparejamiento disjunto para las 2 mitades de la Espiral del Abismo (T1 ∩ T2 = ∅).
 */
export function recommendAbyssPair({
  inventory,
  enemy1,
  enemy2,
  allCharacters,
  reacciones,
  options = {},
}) {
  const ownedCount = allCharacters.filter((c) => inventory[c.id]?.owned).length;
  if (ownedCount < 8) {
    return {
      pairs: [],
      warning: `Necesitas al menos 8 personajes marcados para formar 2 equipos sin repetir (tienes ${ownedCount}).`,
    };
  }

  const res1 = recommendTeams({
    inventory,
    enemy: enemy1,
    allCharacters,
    reacciones,
    options: { ...options, topK: 20 },
  });
  const res2 = recommendTeams({
    inventory,
    enemy: enemy2,
    allCharacters,
    reacciones,
    options: { ...options, topK: 20 },
  });

  const pairs = [];
  const seenKeys = new Set();

  const tryCombine = (t1, t2) => {
    const ids1 = new Set(t1.team.map((c) => c.id));
    if (t2.team.some((c) => ids1.has(c.id))) return;
    const key =
      t1.team.map((c) => c.id).sort().join(',') +
      '|' +
      t2.team.map((c) => c.id).sort().join(',');
    if (seenKeys.has(key)) return;
    seenKeys.add(key);
    pairs.push({
      firstHalf: t1,
      secondHalf: t2,
      combinedScore: Math.round((t1.score + t2.score) * 10) / 10,
      combinedTie: Math.round((t1.tieBreaker + t2.tieBreaker) * 100) / 100,
    });
  };

  for (const t1 of res1.teams) {
    for (const t2 of res2.teams) {
      tryCombine(t1, t2);
    }
  }

  // Fallback si los top-20 se solapan demasiado (inventarios pequeños de 8-12 unidades):
  // Resolver segunda mitad directamente excluyendo T1 y viceversa
  if (pairs.length === 0 && res1.teams.length > 0) {
    for (const t1 of res1.teams.slice(0, 8)) {
      const excl = new Set(t1.team.map((c) => c.id));
      const sub2 = recommendTeams({
        inventory,
        enemy: enemy2,
        allCharacters,
        reacciones,
        options: { ...options, topK: 5, excludedIds: excl },
      });
      for (const t2 of sub2.teams) {
        tryCombine(t1, t2);
      }
    }
  }

  if (pairs.length === 0 && res2.teams.length > 0) {
    for (const t2 of res2.teams.slice(0, 8)) {
      const excl = new Set(t2.team.map((c) => c.id));
      const sub1 = recommendTeams({
        inventory,
        enemy: enemy1,
        allCharacters,
        reacciones,
        options: { ...options, topK: 5, excludedIds: excl },
      });
      for (const t1 of sub1.teams) {
        tryCombine(t1, t2);
      }
    }
  }

  pairs.sort((a, b) => b.combinedTie - a.combinedTie);

  return {
    pairs: pairs.slice(0, 5),
    warning:
      pairs.length === 0
        ? 'No fue posible formar 2 equipos válidos sin repetir personajes para estas dos cámaras.'
        : res1.relaxedSurvival || res2.relaxedSurvival
          ? 'Aviso: se relajó la exigencia de Healer/Escudero por falta de opciones en el inventario.'
          : null,
  };
}
