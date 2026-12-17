import defaultPersonajes from '../data/personajes.json';
import defaultReacciones from '../data/reacciones.json';
import defaultEnemigos from '../data/enemigos.json';

const STORAGE_KEYS = {
  INVENTORY: 'teyvat_armador_inventory_v1',
  SAVED_TEAMS: 'teyvat_armador_saved_teams_v1',
  PREFERENCES: 'teyvat_armador_prefs_v1',
  CUSTOM_DB: 'teyvat_armador_custom_db_v1',
};

export const FREE_STARTER_IDS = [
  'viajero_anemo',
  'viajero_geo',
  'viajero_electro',
  'viajero_dendro',
  'viajero_hydro',
  'viajero_pyro',
  'viajero_cryo',
  'amber',
  'kaeya',
  'lisa',
  'barbara',
  'noelle',
  'xiangling',
  'collei',
  'lynette',
  'kachina',
  'aino',
];

export const DEFAULT_PREFERENCES = {
  requerirSupervivencia: true,
  priorizarBateria: true,
};

function safeReadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function safeWriteJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function loadInventory() {
  const data = safeReadJSON(STORAGE_KEYS.INVENTORY, {});
  return data && typeof data === 'object' && !Array.isArray(data) ? data : {};
}

export function saveInventory(inventory) {
  return safeWriteJSON(STORAGE_KEYS.INVENTORY, inventory);
}

export function loadSavedTeams() {
  const data = safeReadJSON(STORAGE_KEYS.SAVED_TEAMS, []);
  return Array.isArray(data) ? data : [];
}

export function saveSavedTeams(teams) {
  return safeWriteJSON(STORAGE_KEYS.SAVED_TEAMS, teams);
}

export function loadPreferences() {
  const prefs = safeReadJSON(STORAGE_KEYS.PREFERENCES, {});
  return {
    ...DEFAULT_PREFERENCES,
    ...(prefs && typeof prefs === 'object' ? prefs : {}),
  };
}

export function savePreferences(prefs) {
  return safeWriteJSON(STORAGE_KEYS.PREFERENCES, prefs);
}

export function loadDatabases() {
  const custom = safeReadJSON(STORAGE_KEYS.CUSTOM_DB, {});
  return {
    personajes:
      Array.isArray(custom?.personajes) && custom.personajes.length > 0
        ? custom.personajes
        : defaultPersonajes,
    reacciones:
      Array.isArray(custom?.reacciones) && custom.reacciones.length > 0
        ? custom.reacciones
        : defaultReacciones,
    enemigos:
      Array.isArray(custom?.enemigos) && custom.enemigos.length > 0
        ? custom.enemigos
        : defaultEnemigos,
    overrides: {
      personajes: Boolean(custom?.personajes?.length),
      reacciones: Boolean(custom?.reacciones?.length),
      enemigos: Boolean(custom?.enemigos?.length),
    },
  };
}

export function validateDatabasePayload(type, data) {
  if (!Array.isArray(data) || data.length === 0) {
    return { ok: false, error: 'El archivo JSON debe contener un arreglo no vacío.' };
  }
  const sample = data[0];
  if (!sample || typeof sample !== 'object' || !sample.id || !sample.nombre) {
    return { ok: false, error: 'Cada registro debe incluir al menos "id" y "nombre".' };
  }
  if (type === 'personajes') {
    const valid = data.every(
      (c) => c.id && c.nombre && c.elemento && c.arma && Array.isArray(c.roles)
    );
    if (!valid) {
      return {
        ok: false,
        error: 'Formato inválido para personajes.json (requiere id, nombre, elemento, arma, roles).',
      };
    }
  } else if (type === 'reacciones') {
    const valid = data.every(
      (r) => r.id && r.nombre && Array.isArray(r.elementos_requeridos)
    );
    if (!valid) {
      return {
        ok: false,
        error: 'Formato inválido para reacciones.json (requiere id, nombre, elementos_requeridos).',
      };
    }
  } else if (type === 'enemigos') {
    const valid = data.every(
      (e) =>
        e.id &&
        e.nombre &&
        Array.isArray(e.inmunidades) &&
        Array.isArray(e.elementos_contador)
    );
    if (!valid) {
      return {
        ok: false,
        error: 'Formato inválido para enemigos.json (requiere id, nombre, inmunidades, elementos_contador).',
      };
    }
  }
  return { ok: true };
}

export function saveCustomDatabase(type, data) {
  const validation = validateDatabasePayload(type, data);
  if (!validation.ok) return validation;
  const current = safeReadJSON(STORAGE_KEYS.CUSTOM_DB, {});
  const next = { ...(current && typeof current === 'object' ? current : {}), [type]: data };
  const ok = safeWriteJSON(STORAGE_KEYS.CUSTOM_DB, next);
  return ok
    ? { ok: true }
    : { ok: false, error: 'No se pudo guardar en el almacenamiento local.' };
}

export function resetCustomDatabases() {
  try {
    localStorage.removeItem(STORAGE_KEYS.CUSTOM_DB);
    return true;
  } catch {
    return false;
  }
}

export function exportFullBackup() {
  return {
    app: 'Armador Teyvat',
    version: 1,
    exportedAt: new Date().toISOString(),
    inventory: loadInventory(),
    savedTeams: loadSavedTeams(),
    preferences: loadPreferences(),
  };
}

export function importFullBackup(payload) {
  if (!payload || typeof payload !== 'object') {
    return { ok: false, error: 'El respaldo no tiene un formato JSON válido.' };
  }
  if (!payload.inventory || typeof payload.inventory !== 'object') {
    return { ok: false, error: 'El respaldo no contiene la clave "inventory".' };
  }
  saveInventory(payload.inventory);
  if (Array.isArray(payload.savedTeams)) {
    saveSavedTeams(payload.savedTeams);
  }
  if (payload.preferences && typeof payload.preferences === 'object') {
    savePreferences({ ...DEFAULT_PREFERENCES, ...payload.preferences });
  }
  return { ok: true };
}
