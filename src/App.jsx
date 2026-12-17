import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  FREE_STARTER_IDS,
  loadDatabases,
  loadInventory,
  loadPreferences,
  loadSavedTeams,
  resetCustomDatabases,
  saveCustomDatabase,
  saveInventory,
  savePreferences,
  saveSavedTeams,
} from './utils/storage';
import { RecommenderTab } from './components/RecommenderTab';
import { AbyssTab } from './components/AbyssTab';
import { InventoryTab } from './components/InventoryTab';
import { GuideSavedTab } from './components/GuideSavedTab';
import { SettingsModal } from './components/SettingsModal';

const TABS = [
  { id: 'inicio', label: 'Inicio' },
  { id: 'abismo', label: 'Abismo' },
  { id: 'personajes', label: 'Personajes' },
  { id: 'guia', label: 'Guía' },
];

function NavIcon({ id, active }) {
  const stroke = active ? '#f0d79c' : '#94a3b8';
  switch (id) {
    case 'inicio':
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M12 3L14.8 9.2L21 12L14.8 14.8L12 21L9.2 14.8L3 12L9.2 9.2L12 3Z"
            stroke={stroke}
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="12" r="2.2" fill={stroke} />
        </svg>
      );
    case 'abismo':
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M12 3.5L19 7.5V16.5L12 20.5L5 16.5V7.5L12 3.5Z"
            stroke={stroke}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M12 3.5V20.5M5 7.5L19 16.5M19 7.5L5 16.5" stroke={stroke} strokeWidth="1.4" />
        </svg>
      );
    case 'personajes':
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="9.5" cy="8.5" r="3.5" stroke={stroke} strokeWidth="1.8" />
          <path
            d="M3.5 19.5C3.5 16.2 6.2 14 9.5 14C12.8 14 15.5 16.2 15.5 19.5"
            stroke={stroke}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M16.5 6.5C18 6.8 19 8 19 9.5C19 11 18 12.2 16.5 12.5M18 15C19.6 15.7 20.5 17.3 20.5 19.5"
            stroke={stroke}
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'guia':
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M5 4.5H17C18.1 4.5 19 5.4 19 6.5V19.5L12 16L5 19.5V4.5Z"
            stroke={stroke}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </svg>
      );
    default:
      return null;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState('inicio');
  const [databases, setDatabases] = useState(() => loadDatabases());
  const [inventory, setInventory] = useState(() => loadInventory());
  const [savedTeams, setSavedTeams] = useState(() => loadSavedTeams());
  const [preferences, setPreferences] = useState(() => loadPreferences());
  const [toast, setToast] = useState(null);

  const settingsDialogRef = useRef(null);
  const toastTimerRef = useRef(null);

  const showToast = useCallback((msg) => {
    setToast(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 2600);
  }, []);

  const updateInventory = useCallback((updater) => {
    setInventory((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      saveInventory(next);
      return next;
    });
  }, []);

  const handleToggleOwned = useCallback(
    (charId) => {
      updateInventory((prev) => {
        const cur = prev[charId] || { constellation: 0, priority: false };
        return {
          ...prev,
          [charId]: { ...cur, owned: !cur.owned },
        };
      });
    },
    [updateInventory]
  );

  const handleSetConstellation = useCallback(
    (charId, constellation) => {
      updateInventory((prev) => ({
        ...prev,
        [charId]: {
          ...(prev[charId] || { owned: true, priority: false }),
          constellation,
        },
      }));
    },
    [updateInventory]
  );

  const handleTogglePriority = useCallback(
    (charId) => {
      updateInventory((prev) => {
        const cur = prev[charId] || { owned: true, constellation: 0, priority: false };
        return {
          ...prev,
          [charId]: { ...cur, priority: !cur.priority },
        };
      });
    },
    [updateInventory]
  );

  const handleBatchSetOwned = useCallback(
    (ids, value) => {
      updateInventory((prev) => {
        const next = { ...prev };
        for (const id of ids) {
          next[id] = {
            ...(next[id] || { constellation: 0, priority: false }),
            owned: value,
          };
        }
        return next;
      });
      showToast(
        value
          ? `${ids.length} personajes marcados en tu inventario.`
          : `${ids.length} personajes desmarcados.`
      );
    },
    [updateInventory, showToast]
  );

  const handleLoadStarters = useCallback(() => {
    updateInventory((prev) => {
      const next = { ...prev };
      for (const id of FREE_STARTER_IDS) {
        if (databases.personajes.some((c) => c.id === id)) {
          next[id] = {
            ...(next[id] || { constellation: 0, priority: false }),
            owned: true,
          };
        }
      }
      return next;
    });
    showToast('Personajes gratuitos iniciales añadidos a tu inventario.');
  }, [updateInventory, databases.personajes, showToast]);

  const handleClearInventory = useCallback(() => {
    updateInventory({});
    showToast('Inventario limpiado por completo.');
  }, [updateInventory, showToast]);

  const handleUpdatePreferences = useCallback((nextPrefs) => {
    setPreferences(nextPrefs);
    savePreferences(nextPrefs);
  }, []);

  const handleSaveTeam = useCallback(
    (scored, enemy) => {
      const charIds = scored.team.map((c) => c.id);
      const entry = {
        id: `team_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        name: `${scored.archetype?.nombre || 'Equipo'} vs ${enemy.nombre}`,
        enemyId: enemy.id,
        enemyName: enemy.nombre,
        archetypeName: scored.archetype?.nombre || 'Flexible',
        score: scored.score,
        characterIds: charIds,
        createdAt: new Date().toISOString(),
      };
      setSavedTeams((prev) => {
        const next = [entry, ...prev];
        saveSavedTeams(next);
        return next;
      });
      showToast('Equipo guardado en Guía / Guardados.');
    },
    [showToast]
  );

  const handleRenameTeam = useCallback((id, newName) => {
    setSavedTeams((prev) => {
      const next = prev.map((t) => (t.id === id ? { ...t, name: newName } : t));
      saveSavedTeams(next);
      return next;
    });
  }, []);

  const handleDeleteTeam = useCallback(
    (id) => {
      setSavedTeams((prev) => {
        const next = prev.filter((t) => t.id !== id);
        saveSavedTeams(next);
        return next;
      });
      showToast('Equipo eliminado de guardados.');
    },
    [showToast]
  );

  const handleImportDatabase = useCallback((type, data) => {
    const res = saveCustomDatabase(type, data);
    if (res.ok) {
      setDatabases(loadDatabases());
    }
    return res;
  }, []);

  const handleResetDatabases = useCallback(() => {
    resetCustomDatabases();
    setDatabases(loadDatabases());
  }, []);

  const handleBackupRestored = useCallback(() => {
    setInventory(loadInventory());
    setSavedTeams(loadSavedTeams());
    setPreferences(loadPreferences());
  }, []);

  const ownedCount = useMemo(
    () => databases.personajes.filter((c) => inventory[c.id]?.owned).length,
    [databases.personajes, inventory]
  );

  return (
    <div className="min-h-screen bg-[#0b0f19] text-[#eceff5] flex flex-col">
      {/* Cabecera superior fija */}
      <header className="sticky top-0 z-30 bg-[#0d1220]/95 backdrop-blur border-b border-[#222d4a] pt-safe">
        <div className="max-w-3xl mx-auto px-4 py-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#d3bc8e] to-[#9b7b3e] flex items-center justify-center text-[#0b0f19] shadow shrink-0">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M12 2L14.9 9.1L22 12L14.9 14.9L12 22L9.1 14.9L2 12L9.1 9.1L12 2Z"
                  fill="currentColor"
                />
              </svg>
            </div>
            <div className="min-w-0">
              <h1 className="text-sm font-extrabold tracking-tight text-[#f0d79c] truncate">
                Armador Teyvat
              </h1>
              <p className="text-[11px] text-slate-400 truncate">
                Offline v7.3 · {ownedCount}/{databases.personajes.length} personajes
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => settingsDialogRef.current?.showModal()}
            aria-label="Abrir ajustes y copias de seguridad"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#161f35] hover:bg-[#1e2a47] border border-[#2b3859] text-xs font-semibold text-slate-200 shrink-0"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.9" />
              <path
                d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"
                stroke="currentColor"
                strokeWidth="1.6"
              />
            </svg>
            <span className="hidden sm:inline">Ajustes</span>
          </button>
        </div>
      </header>

      {/* Contenido principal */}
      <main className="flex-1 w-full max-w-3xl mx-auto px-3.5 pt-3.5 pb-nav-safe">
        {activeTab === 'inicio' && (
          <RecommenderTab
            personajes={databases.personajes}
            reacciones={databases.reacciones}
            enemigos={databases.enemigos}
            inventory={inventory}
            preferences={preferences}
            onUpdatePreferences={handleUpdatePreferences}
            savedTeams={savedTeams}
            onSaveTeam={handleSaveTeam}
            onGoToInventory={() => setActiveTab('personajes')}
            onLoadStarters={handleLoadStarters}
          />
        )}

        {activeTab === 'abismo' && (
          <AbyssTab
            personajes={databases.personajes}
            reacciones={databases.reacciones}
            enemigos={databases.enemigos}
            inventory={inventory}
            preferences={preferences}
            savedTeams={savedTeams}
            onSaveTeam={handleSaveTeam}
            onGoToInventory={() => setActiveTab('personajes')}
          />
        )}

        {activeTab === 'personajes' && (
          <InventoryTab
            personajes={databases.personajes}
            inventory={inventory}
            onToggleOwned={handleToggleOwned}
            onSetConstellation={handleSetConstellation}
            onTogglePriority={handleTogglePriority}
            onBatchSetOwned={handleBatchSetOwned}
            onLoadStarters={handleLoadStarters}
            onClearAll={handleClearInventory}
          />
        )}

        {activeTab === 'guia' && (
          <GuideSavedTab
            reacciones={databases.reacciones}
            personajes={databases.personajes}
            savedTeams={savedTeams}
            inventory={inventory}
            onRenameTeam={handleRenameTeam}
            onDeleteTeam={handleDeleteTeam}
          />
        )}
      </main>

      {/* Toast flotante */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 left-1/2 -translate-x-1/2 z-40 px-4 py-2 rounded-full bg-[#1b2642] border border-[#d3bc8e]/50 text-xs font-semibold text-[#f0d79c] shadow-xl whitespace-nowrap"
        >
          {toast}
        </div>
      )}

      {/* Barra de navegación inferior fija con área segura */}
      <nav
        aria-label="Navegación principal"
        className="fixed bottom-0 inset-x-0 z-30 bg-[#0d1220]/95 backdrop-blur border-t border-[#222d4a] pb-safe"
      >
        <ul className="max-w-3xl mx-auto grid grid-cols-4">
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <li key={tab.id}>
                <button
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`w-full py-2 flex flex-col items-center justify-center gap-0.5 transition ${
                    active ? 'text-[#f0d79c]' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <NavIcon id={tab.id} active={active} />
                  <span className="text-[11px] font-semibold">{tab.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Modal Ajustes */}
      <SettingsModal
        dialogRef={settingsDialogRef}
        databases={databases}
        preferences={preferences}
        onUpdatePreferences={handleUpdatePreferences}
        onImportDatabase={handleImportDatabase}
        onResetDatabases={handleResetDatabases}
        onBackupRestored={handleBackupRestored}
      />
    </div>
  );
}
