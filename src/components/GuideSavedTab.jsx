import React, { useMemo, useState } from 'react';
import { CharacterAvatar, ElementIcon } from './GenshinIcons';
import { ELEMENT_COLORS } from '../utils/constants';

export function GuideSavedTab({
  reacciones,
  personajes,
  savedTeams,
  inventory,
  onRenameTeam,
  onDeleteTeam,
}) {
  const [subTab, setSubTab] = useState('reacciones'); // 'reacciones' | 'guardados'
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [draftName, setDraftName] = useState('');

  const charById = useMemo(
    () => new Map(personajes.map((c) => [c.id, c])),
    [personajes]
  );

  const filteredReactions = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return reacciones;
    return reacciones.filter(
      (r) =>
        r.nombre.toLowerCase().includes(q) ||
        r.elementos_requeridos.some((e) => e.toLowerCase().includes(q)) ||
        r.fortalezas_y_debilidades?.fortalezas?.toLowerCase().includes(q)
    );
  }, [reacciones, search]);

  const startEdit = (team) => {
    setEditingId(team.id);
    setDraftName(team.name);
  };

  const commitEdit = (id) => {
    const trimmed = draftName.trim();
    if (trimmed) onRenameTeam(id, trimmed);
    setEditingId(null);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-[#121828] border border-[#25314f]">
        <button
          type="button"
          onClick={() => setSubTab('reacciones')}
          className={`py-2 px-3 rounded-xl text-xs font-semibold transition ${
            subTab === 'reacciones'
              ? 'bg-[#d3bc8e] text-[#0b0f19] shadow'
              : 'text-slate-300 hover:text-white'
          }`}
        >
          Guía de Reacciones ({reacciones.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab('guardados')}
          className={`py-2 px-3 rounded-xl text-xs font-semibold transition ${
            subTab === 'guardados'
              ? 'bg-[#d3bc8e] text-[#0b0f19] shadow'
              : 'text-slate-300 hover:text-white'
          }`}
        >
          Equipos Guardados ({savedTeams.length})
        </button>
      </div>

      {subTab === 'reacciones' ? (
        <div className="space-y-3">
          <search>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar reacción elemental o arquetipo..."
              className="w-full rounded-xl bg-[#121828] border border-[#2b3859] px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#d3bc8e]"
            />
          </search>

          {filteredReactions.map((r) => (
            <article
              key={r.id}
              className="rounded-2xl bg-[#131a2c] border border-[#263250] p-3.5 space-y-3 text-xs"
            >
              <div className="flex items-start justify-between gap-2">
                <h2 className="text-sm font-bold text-[#f0d79c]">{r.nombre}</h2>
                <div className="flex flex-wrap gap-1 justify-end">
                  {r.elementos_requeridos.map((el) => (
                    <span
                      key={el}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10px] font-semibold"
                      style={{
                        backgroundColor: ELEMENT_COLORS[el]?.bg,
                        borderColor: ELEMENT_COLORS[el]?.border,
                        color: ELEMENT_COLORS[el]?.text,
                      }}
                    >
                      <ElementIcon elemento={el} size={11} />
                      {el}
                    </span>
                  ))}
                </div>
              </div>

              {/* Estructura ideal de 4 slots */}
              <div className="rounded-xl bg-[#0d1320] border border-[#202a45] p-2.5 space-y-1.5">
                <p className="text-[11px] font-semibold text-sky-300">
                  Estructura ideal de 4 slots
                </p>
                {Object.entries(r.estructura_equipo_ideal || {}).map(([slot, desc], i) => (
                  <p key={slot} className="text-slate-300 leading-snug">
                    <span className="font-bold text-[#d3bc8e]">Slot {i + 1}:</span> {desc}
                  </p>
                ))}
              </div>

              {/* Estadísticas prioritarias */}
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] text-slate-400 font-semibold">
                  Stats prioritarias:
                </span>
                {(r.estadisticas_prioritarias || []).map((st) => (
                  <span
                    key={st}
                    className="px-2 py-0.5 rounded-md bg-[#1a233a] border border-[#2c3a5c] text-[11px] text-slate-200"
                  >
                    {st}
                  </span>
                ))}
              </div>

              {/* Fortalezas y debilidades */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div className="rounded-xl bg-emerald-500/8 border border-emerald-500/25 p-2.5">
                  <p className="font-semibold text-emerald-300 mb-1">Fortalezas</p>
                  <p className="text-slate-300 leading-relaxed">
                    {r.fortalezas_y_debilidades?.fortalezas}
                  </p>
                </div>
                <div className="rounded-xl bg-rose-500/8 border border-rose-500/25 p-2.5">
                  <p className="font-semibold text-rose-300 mb-1">Debilidades</p>
                  <p className="text-slate-300 leading-relaxed">
                    {r.fortalezas_y_debilidades?.debilidades}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {savedTeams.length === 0 ? (
            <div className="rounded-2xl bg-[#131a2c] border border-[#263250] p-6 text-center space-y-2">
              <p className="text-sm font-bold text-[#f0d79c]">
                Aún no tienes equipos guardados
              </p>
              <p className="text-xs text-slate-400">
                Genera recomendaciones en Inicio o Abismo y pulsa «Guardar» para consultarlas
                cuando quieras.
              </p>
            </div>
          ) : (
            savedTeams.map((saved) => {
              const members = (saved.characterIds || [])
                .map((id) => charById.get(id))
                .filter(Boolean);
              const isEditing = editingId === saved.id;

              return (
                <article
                  key={saved.id}
                  className="rounded-2xl bg-[#141b2d] border border-[#283452] overflow-hidden"
                >
                  <div className="px-3.5 py-2.5 bg-[#192238] border-b border-[#25304c] flex items-center justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      {isEditing ? (
                        <div className="flex items-center gap-1.5">
                          <input
                            type="text"
                            value={draftName}
                            onChange={(e) => setDraftName(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') commitEdit(saved.id);
                              if (e.key === 'Escape') setEditingId(null);
                            }}
                            autoFocus
                            className="w-full rounded-lg bg-[#0b0f19] border border-[#d3bc8e] px-2 py-1 text-xs text-white"
                          />
                          <button
                            type="button"
                            onClick={() => commitEdit(saved.id)}
                            className="px-2 py-1 rounded-lg bg-[#d3bc8e] text-[#0b0f19] text-xs font-bold shrink-0"
                          >
                            OK
                          </button>
                        </div>
                      ) : (
                        <>
                          <h3 className="text-sm font-bold text-white truncate">
                            {saved.name}
                          </h3>
                          <p className="text-[11px] text-slate-400 truncate">
                            {saved.enemyName || 'Composición'} ·{' '}
                            {saved.archetypeName || 'Sin arquetipo'} · {saved.score} pts
                          </p>
                        </>
                      )}
                    </div>

                    {!isEditing && (
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => startEdit(saved)}
                          className="px-2.5 py-1 rounded-lg bg-[#202a46] text-slate-200 text-xs font-medium"
                        >
                          Renombrar
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteTeam(saved.id)}
                          className="px-2.5 py-1 rounded-lg bg-rose-500/15 text-rose-300 border border-rose-500/35 text-xs font-medium"
                        >
                          Eliminar
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="p-3 grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {members.map((char) => (
                      <div
                        key={char.id}
                        className="rounded-xl p-2 bg-[#0f1524] border border-[#242f4b] flex items-center gap-2 min-w-0"
                      >
                        <CharacterAvatar character={char} size="sm" />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-white truncate">
                            {char.nombre}
                          </p>
                          <p className="text-[10px] text-slate-400 truncate">
                            {char.elemento} · C{inventory[char.id]?.constellation ?? 0}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </article>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
