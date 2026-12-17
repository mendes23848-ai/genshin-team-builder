import React, { useMemo, useState } from 'react';
import { buildFreeFilterEnemy, recommendAbyssPair } from '../utils/teamBuilder';
import { EnemySelector } from './EnemySelector';
import { FreeFilterPanel } from './FreeFilterPanel';
import { TeamResultCard } from './TeamResultCard';

const DEFAULT_FILTER = {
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
};

export function AbyssTab({
  personajes,
  reacciones,
  enemigos,
  inventory,
  preferences,
  savedTeams,
  onSaveTeam,
  onGoToInventory,
}) {
  const [half1Mode, setHalf1Mode] = useState('enemy');
  const [half2Mode, setHalf2Mode] = useState('enemy');
  const [enemy1Id, setEnemy1Id] = useState('senor_nochescarcha');
  const [enemy2Id, setEnemy2Id] = useState('asimon');
  const [filter1, setFilter1] = useState(DEFAULT_FILTER);
  const [filter2, setFilter2] = useState(DEFAULT_FILTER);

  const ownedCount = useMemo(
    () => personajes.filter((c) => inventory[c.id]?.owned).length,
    [personajes, inventory]
  );

  const enemy1 = useMemo(
    () =>
      half1Mode === 'free'
        ? buildFreeFilterEnemy(filter1)
        : enemigos.find((e) => e.id === enemy1Id) || enemigos[0],
    [half1Mode, filter1, enemigos, enemy1Id]
  );

  const enemy2 = useMemo(
    () =>
      half2Mode === 'free'
        ? buildFreeFilterEnemy(filter2)
        : enemigos.find((e) => e.id === enemy2Id) || enemigos[1] || enemigos[0],
    [half2Mode, filter2, enemigos, enemy2Id]
  );

  const result = useMemo(() => {
    if (!enemy1 || !enemy2) return { pairs: [], warning: null };
    return recommendAbyssPair({
      inventory,
      enemy1,
      enemy2,
      allCharacters: personajes,
      reacciones,
      options: {
        requerirSupervivencia: preferences.requerirSupervivencia,
        priorizarBateria: preferences.priorizarBateria,
      },
    });
  }, [
    inventory,
    enemy1,
    enemy2,
    personajes,
    reacciones,
    preferences.requerirSupervivencia,
    preferences.priorizarBateria,
  ]);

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
      <div className="rounded-2xl bg-[#121828] border border-[#242f4b] p-3.5">
        <h2 className="text-sm font-bold text-[#f0d79c]">
          Modo Espiral del Abismo (2 equipos disjuntos)
        </h2>
        <p className="text-xs text-slate-300 mt-1">
          Calcula simultáneamente Primera y Segunda Mitad garantizando que ningún
          personaje de tu inventario se repita entre ambos equipos.
        </p>
      </div>

      {/* Primera Mitad */}
      <section className="rounded-2xl bg-[#111727] border border-[#283452] p-3 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-sky-300">
            Primera Mitad
          </span>
          <div className="flex gap-1 bg-[#0b0f19] p-0.5 rounded-lg border border-[#242f4b]">
            <button
              type="button"
              onClick={() => setHalf1Mode('enemy')}
              className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                half1Mode === 'enemy' ? 'bg-[#d3bc8e] text-[#0b0f19]' : 'text-slate-400'
              }`}
            >
              Enemigo
            </button>
            <button
              type="button"
              onClick={() => setHalf1Mode('free')}
              className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                half1Mode === 'free' ? 'bg-[#d3bc8e] text-[#0b0f19]' : 'text-slate-400'
              }`}
            >
              Filtro Libre
            </button>
          </div>
        </div>
        {half1Mode === 'enemy' ? (
          <EnemySelector
            enemigos={enemigos}
            selectedEnemyId={enemy1Id}
            onSelectEnemy={setEnemy1Id}
            compact
            label="Cámara 1"
          />
        ) : (
          <FreeFilterPanel
            filter={filter1}
            onChange={setFilter1}
            reacciones={reacciones}
            compact
          />
        )}
      </section>

      {/* Segunda Mitad */}
      <section className="rounded-2xl bg-[#111727] border border-[#283452] p-3 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-purple-300">
            Segunda Mitad
          </span>
          <div className="flex gap-1 bg-[#0b0f19] p-0.5 rounded-lg border border-[#242f4b]">
            <button
              type="button"
              onClick={() => setHalf2Mode('enemy')}
              className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                half2Mode === 'enemy' ? 'bg-[#d3bc8e] text-[#0b0f19]' : 'text-slate-400'
              }`}
            >
              Enemigo
            </button>
            <button
              type="button"
              onClick={() => setHalf2Mode('free')}
              className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                half2Mode === 'free' ? 'bg-[#d3bc8e] text-[#0b0f19]' : 'text-slate-400'
              }`}
            >
              Filtro Libre
            </button>
          </div>
        </div>
        {half2Mode === 'enemy' ? (
          <EnemySelector
            enemigos={enemigos}
            selectedEnemyId={enemy2Id}
            onSelectEnemy={setEnemy2Id}
            compact
            label="Cámara 2"
          />
        ) : (
          <FreeFilterPanel
            filter={filter2}
            onChange={setFilter2}
            reacciones={reacciones}
            compact
          />
        )}
      </section>

      {ownedCount < 8 ? (
        <div className="rounded-2xl bg-[#141b2d] border border-[#d3bc8e]/35 p-5 text-center space-y-3">
          <h3 className="text-sm font-bold text-[#f0d79c]">
            Se necesitan al menos 8 personajes en tu inventario
          </h3>
          <p className="text-xs text-slate-300">
            Tienes {ownedCount} marcados. Marca 8 o más para generar 2 equipos sin repetir
            integrantes.
          </p>
          <button
            type="button"
            onClick={onGoToInventory}
            className="px-4 py-2 rounded-xl bg-[#d3bc8e] text-[#0b0f19] text-xs font-bold"
          >
            Ir a Mis Personajes
          </button>
        </div>
      ) : (
        <section className="space-y-4">
          {result.warning && (
            <div className="rounded-xl bg-amber-500/12 border border-amber-500/40 px-3.5 py-2.5 text-xs text-amber-200">
              {result.warning}
            </div>
          )}

          {result.pairs.map((pair, idx) => {
            const key1 = `${enemy1.id}:${pair.firstHalf.team
              .map((c) => c.id)
              .sort()
              .join(',')}`;
            const key2 = `${enemy2.id}:${pair.secondHalf.team
              .map((c) => c.id)
              .sort()
              .join(',')}`;
            return (
              <div
                key={`${key1}|${key2}`}
                className="rounded-2xl bg-[#101625] border border-[#d3bc8e]/35 p-3 space-y-3"
              >
                <div className="flex items-center justify-between border-b border-[#232e4a] pb-2">
                  <span className="text-xs font-bold text-[#f0d79c]">
                    Dúo recomendado #{idx + 1} (0 repetidos)
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#d3bc8e]/15 text-[#f0d79c] text-xs font-bold border border-[#d3bc8e]/35">
                    Total combinado: {pair.combinedScore} pts
                  </span>
                </div>

                <TeamResultCard
                  scored={pair.firstHalf}
                  inventory={inventory}
                  compact
                  titleOverride={`Mitad 1 · ${enemy1.nombre}`}
                  isSaved={savedKeys.has(key1)}
                  onSaveTeam={(t) => onSaveTeam(t, enemy1)}
                />

                <TeamResultCard
                  scored={pair.secondHalf}
                  inventory={inventory}
                  compact
                  titleOverride={`Mitad 2 · ${enemy2.nombre}`}
                  isSaved={savedKeys.has(key2)}
                  onSaveTeam={(t) => onSaveTeam(t, enemy2)}
                />
              </div>
            );
          })}
        </section>
      )}
    </div>
  );
}
