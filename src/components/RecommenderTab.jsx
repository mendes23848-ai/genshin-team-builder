import React, { useMemo, useRef, useState } from 'react';
import { buildFreeFilterEnemy, recommendTeams } from '../utils/teamBuilder';
import { EnemySelector } from './EnemySelector';
import { FreeFilterPanel } from './FreeFilterPanel';
import { TeamResultCard } from './TeamResultCard';
import { CharacterAvatar, ElementIcon } from './GenshinIcons';

export function RecommenderTab({
  personajes,
  reacciones,
  enemigos,
  inventory,
  preferences,
  onUpdatePreferences,
  savedTeams,
  onSaveTeam,
  onGoToInventory,
  onLoadStarters,
}) {
  const [mode, setMode] = useState('enemy'); // 'enemy' | 'free'
  const [selectedEnemyId, setSelectedEnemyId] = useState(enemigos[0]?.id || 'asimon');
  const [freeFilter, setFreeFilter] = useState({
    escudos: [],
    inmunidades: [],
    resistencias: [],
    arquetipos: [],
    requerirNoctambula: false,
    requerirLunar: false,
    requerirEstelar: false,
    requerirArje: '',
    requerirArquero: false,
    requerirHealer: false,
  });
  const [pinnedIds, setPinnedIds] = useState([]);
  const [pinSearch, setPinSearch] = useState('');
  const pinDialogRef = useRef(null);
  const pointerDownOutsideRef = useRef(false);

  const ownedChars = useMemo(
    () => personajes.filter((c) => inventory[c.id]?.owned),
    [personajes, inventory]
  );

  const activePinnedIds = useMemo(
    () => pinnedIds.filter((id) => inventory[id]?.owned).slice(0, 2),
    [pinnedIds, inventory]
  );

  const targetEnemy = useMemo(() => {
    if (mode === 'free') {
      return buildFreeFilterEnemy(freeFilter);
    }
    return enemigos.find((e) => e.id === selectedEnemyId) || enemigos[0];
  }, [mode, freeFilter, enemigos, selectedEnemyId]);

  const recommendation = useMemo(() => {
    if (!targetEnemy) return { teams: [], warning: null, evaluatedCount: 0 };
    return recommendTeams({
      inventory,
      enemy: targetEnemy,
      allCharacters: personajes,
      reacciones,
      options: {
        requerirSupervivencia: preferences.requerirSupervivencia,
        priorizarBateria: preferences.priorizarBateria,
        pinnedIds: activePinnedIds,
        topK: 5,
      },
    });
  }, [
    targetEnemy,
    inventory,
    personajes,
    reacciones,
    preferences.requerirSupervivencia,
    preferences.priorizarBateria,
    activePinnedIds,
  ]);

  const pinnedChars = useMemo(
    () => activePinnedIds.map((id) => personajes.find((c) => c.id === id)).filter(Boolean),
    [activePinnedIds, personajes]
  );

  const filteredOwnedForPin = useMemo(() => {
    const q = pinSearch.trim().toLowerCase();
    return ownedChars.filter((c) => {
      if (!q) return true;
      return c.nombre.toLowerCase().includes(q) || c.elemento.toLowerCase().includes(q);
    });
  }, [ownedChars, pinSearch]);

  const togglePin = (id) => {
    if (activePinnedIds.includes(id)) {
      setPinnedIds(activePinnedIds.filter((p) => p !== id));
    } else if (activePinnedIds.length < 2) {
      setPinnedIds([...activePinnedIds, id]);
    }
  };

  const savedKeys = useMemo(
    () =>
      new Set(
        savedTeams.map(
          (st) =>
            `${st.enemyId || ''}:${[...(st.characterIds || [])].sort().join(',')}`
        )
      ),
    [savedTeams]
  );

  return (
    <div className="space-y-4">
      {/* Selector de modo: Jefe vs Filtro Libre */}
      <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-[#121828] border border-[#25314f]">
        <button
          type="button"
          onClick={() => setMode('enemy')}
          className={`py-2 px-3 rounded-xl text-xs font-semibold transition ${
            mode === 'enemy'
              ? 'bg-[#d3bc8e] text-[#0b0f19] shadow'
              : 'text-slate-300 hover:text-white'
          }`}
        >
          Jefe o Enemigo
        </button>
        <button
          type="button"
          onClick={() => setMode('free')}
          className={`py-2 px-3 rounded-xl text-xs font-semibold transition ${
            mode === 'free'
              ? 'bg-[#d3bc8e] text-[#0b0f19] shadow'
              : 'text-slate-300 hover:text-white'
          }`}
        >
          Filtro Libre (Abismo)
        </button>
      </div>

      {mode === 'enemy' ? (
        <EnemySelector
          enemigos={enemigos}
          selectedEnemyId={selectedEnemyId}
          onSelectEnemy={setSelectedEnemyId}
        />
      ) : (
        <FreeFilterPanel
          filter={freeFilter}
          onChange={setFreeFilter}
          reacciones={reacciones}
        />
      )}

      {/* Opciones del motor y personajes fijados */}
      <section className="rounded-2xl bg-[#121828] border border-[#242f4b] p-3.5 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <label className="flex items-center justify-between gap-2 rounded-xl bg-[#0d1320] border border-[#232f4c] px-3 py-2 cursor-pointer">
            <div>
              <span className="block text-xs font-semibold text-white">
                Exigir supervivencia
              </span>
              <span className="block text-[11px] text-slate-400">
                Al menos 1 Healer o Escudero
              </span>
            </div>
            <input
              type="checkbox"
              checked={preferences.requerirSupervivencia}
              onChange={(e) =>
                onUpdatePreferences({
                  ...preferences,
                  requerirSupervivencia: e.target.checked,
                })
              }
              className="w-4 h-4 accent-[#d3bc8e]"
            />
          </label>

          <label className="flex items-center justify-between gap-2 rounded-xl bg-[#0d1320] border border-[#232f4c] px-3 py-2 cursor-pointer">
            <div>
              <span className="block text-xs font-semibold text-white">
                Priorizar Batería / Recarga
              </span>
              <span className="block text-[11px] text-slate-400">
                Penaliza carries sin batería afín
              </span>
            </div>
            <input
              type="checkbox"
              checked={preferences.priorizarBateria}
              onChange={(e) =>
                onUpdatePreferences({
                  ...preferences,
                  priorizarBateria: e.target.checked,
                })
              }
              className="w-4 h-4 accent-[#d3bc8e]"
            />
          </label>
        </div>

        {/* Fijar 1-2 personajes */}
        <div className="pt-1 border-t border-[#202a45]">
          <div className="flex items-center justify-between gap-2 mb-2">
            <div>
              <p className="text-xs font-semibold text-white">
                Fijar personajes favoritos ({pinnedChars.length}/2)
              </p>
              <p className="text-[11px] text-slate-400">
                Bloquea hasta 2 integrantes y completa los huecos con tu inventario.
              </p>
            </div>
            <button
              type="button"
              onClick={() => pinDialogRef.current?.showModal()}
              disabled={ownedChars.length === 0}
              className="shrink-0 px-3 py-1.5 rounded-xl bg-[#d3bc8e]/15 hover:bg-[#d3bc8e]/25 text-[#f0d79c] border border-[#d3bc8e]/40 text-xs font-semibold disabled:opacity-40"
            >
              + Fijar
            </button>
          </div>

          {pinnedChars.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {pinnedChars.map((c) => (
                <span
                  key={c.id}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#1a243c] border border-[#d3bc8e]/45 text-xs text-white"
                >
                  <ElementIcon elemento={c.elemento} size={13} />
                  {c.nombre}
                  <button
                    type="button"
                    aria-label={`Quitar a ${c.nombre}`}
                    onClick={() => togglePin(c.id)}
                    className="ml-1 text-slate-400 hover:text-rose-300 font-bold"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Estado vacío / Inventario insuficiente */}
      {ownedChars.length < 4 ? (
        <div className="rounded-2xl bg-[#141b2d] border border-[#d3bc8e]/35 p-5 text-center space-y-3">
          <h2 className="text-base font-bold text-[#f0d79c]">
            Marca tus personajes para comenzar
          </h2>
          <p className="text-xs text-slate-300 max-w-md mx-auto leading-relaxed">
            Actualmente tienes <strong>{ownedChars.length}</strong> personajes marcados. El
            motor solo recomienda composiciones con personajes reales de tu cuenta (mínimo 4).
          </p>
          <div className="flex flex-wrap justify-center gap-2 pt-1">
            <button
              type="button"
              onClick={onGoToInventory}
              className="px-4 py-2 rounded-xl bg-[#d3bc8e] text-[#0b0f19] text-xs font-bold"
            >
              Ir a Mis Personajes
            </button>
            <button
              type="button"
              onClick={onLoadStarters}
              className="px-4 py-2 rounded-xl bg-[#1c2640] text-[#f0d79c] border border-[#d3bc8e]/40 text-xs font-semibold"
            >
              Cargar iniciales gratuitos (F2P)
            </button>
          </div>
        </div>
      ) : (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#f0d79c]">
              Top {recommendation.teams.length} equipos recomendados
            </h2>
            <span className="text-[11px] text-slate-400">
              {recommendation.evaluatedCount} combinaciones evaluadas
            </span>
          </div>

          {recommendation.warning && (
            <div className="rounded-xl bg-amber-500/12 border border-amber-500/40 px-3.5 py-2.5 text-xs text-amber-200">
              {recommendation.warning}
            </div>
          )}

          {recommendation.teams.map((scored, idx) => {
            const key = `${targetEnemy.id}:${scored.team
              .map((c) => c.id)
              .sort()
              .join(',')}`;
            return (
              <TeamResultCard
                key={key}
                scored={scored}
                rank={idx + 1}
                inventory={inventory}
                isSaved={savedKeys.has(key)}
                onSaveTeam={(teamObj) => onSaveTeam(teamObj, targetEnemy)}
              />
            );
          })}
        </section>
      )}

      {/* Dialog para fijar personajes del inventario */}
      <dialog
        ref={pinDialogRef}
        aria-labelledby="pin-modal-title"
        closedby="any"
        className="w-[92vw] max-w-md rounded-2xl bg-[#111727] text-[#eceff5] border border-[#2d3b5e] p-0 shadow-2xl"
        onPointerDown={(e) => {
          const r = pinDialogRef.current?.getBoundingClientRect();
          pointerDownOutsideRef.current =
            Boolean(r) &&
            (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom);
        }}
        onPointerUp={(e) => {
          const r = pinDialogRef.current?.getBoundingClientRect();
          const upOutside =
            Boolean(r) &&
            (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom);
          if (pointerDownOutsideRef.current && upOutside) {
            pinDialogRef.current?.close();
          }
        }}
      >
        <div className="p-4 border-b border-[#25314f] flex items-center justify-between">
          <h1 id="pin-modal-title" className="text-sm font-bold text-[#f0d79c]">
            Fijar del inventario ({activePinnedIds.length}/2)
          </h1>
          <button
            type="button"
            onClick={() => pinDialogRef.current?.close()}
            className="px-3 py-1 rounded-lg bg-[#1c253d] text-slate-300 text-xs font-semibold"
          >
            Listo
          </button>
        </div>
        <div className="p-3 border-b border-[#202b47]">
          <search>
            <input
              type="search"
              value={pinSearch}
              onChange={(e) => setPinSearch(e.target.value)}
              placeholder="Buscar en tus personajes..."
              autoFocus
              className="w-full rounded-xl bg-[#0b0f19] border border-[#2b3859] px-3 py-2 text-xs text-white placeholder-slate-500"
            />
          </search>
        </div>
        <ul className="max-h-[55vh] overflow-y-auto p-2 space-y-1.5">
          {filteredOwnedForPin.map((c) => {
            const isPinned = activePinnedIds.includes(c.id);
            const disabled = !isPinned && activePinnedIds.length >= 2;
            return (
              <li key={c.id}>
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => togglePin(c.id)}
                  className={`w-full flex items-center justify-between gap-2 p-2 rounded-xl border text-left transition ${
                    isPinned
                      ? 'bg-[#d3bc8e]/15 border-[#d3bc8e]/55'
                      : 'bg-[#161e33] border-[#25314f] disabled:opacity-40'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <CharacterAvatar character={c} size="sm" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-white truncate">{c.nombre}</p>
                      <p className="text-[11px] text-slate-400 truncate">
                        {c.elemento} · {c.roles[0]}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`text-xs font-bold px-2 py-0.5 rounded-lg ${
                      isPinned ? 'bg-[#d3bc8e] text-[#0b0f19]' : 'text-slate-400'
                    }`}
                  >
                    {isPinned ? 'Fijado' : 'Elegir'}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </dialog>
    </div>
  );
}
