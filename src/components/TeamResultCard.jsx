import React, { useState } from 'react';
import { CharacterAvatar, ElementIcon } from './GenshinIcons';
import { ELEMENT_COLORS } from '../utils/constants';

export function TeamResultCard({
  scored,
  rank,
  inventory,
  onSaveTeam,
  isSaved = false,
  compact = false,
  titleOverride = null,
}) {
  const [expanded, setExpanded] = useState(rank === 1 && !compact);
  const { team, score, archetype, breakdown, reasons, replacements } = scored;

  const breakdownItems = [
    { label: 'Counter', val: breakdown.counter, color: 'text-sky-300' },
    { label: 'Mecánicas', val: breakdown.mecanicas, color: 'text-amber-300' },
    { label: 'Arquetipo', val: breakdown.arquetipo, color: 'text-indigo-300' },
    { label: 'Consonancia', val: breakdown.consonancia, color: 'text-purple-300' },
    { label: 'Supervivencia', val: breakdown.supervivencia, color: 'text-emerald-300' },
    { label: 'Energía', val: breakdown.energia, color: 'text-lime-300' },
    { label: 'Penalización', val: breakdown.penalizaciones, color: 'text-rose-400' },
  ];

  return (
    <article className="rounded-2xl bg-[#141b2d] border border-[#283452] shadow-lg overflow-hidden">
      {/* Cabecera de la recomendación */}
      <div className="px-3.5 py-2.5 bg-[#192238] border-b border-[#25304c] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          {rank != null && (
            <span className="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-[#d3bc8e]/15 text-[#f0d79c] border border-[#d3bc8e]/40 text-xs font-bold shrink-0">
              #{rank}
            </span>
          )}
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-white truncate">
              {titleOverride || archetype?.nombre || 'Composición adaptable'}
            </h3>
            {titleOverride && archetype && (
              <p className="text-[11px] text-[#d3bc8e] truncate">{archetype.nombre}</p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="px-2.5 py-1 rounded-full bg-[#0f1524] border border-[#d3bc8e]/40 text-xs font-bold text-[#f0d79c]">
            {score} pts
          </span>
          {onSaveTeam && (
            <button
              type="button"
              onClick={() => onSaveTeam(scored)}
              disabled={isSaved}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition ${
                isSaved
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : 'bg-[#d3bc8e]/20 hover:bg-[#d3bc8e]/30 text-[#f0d79c] border border-[#d3bc8e]/45 active:scale-95'
              }`}
            >
              {isSaved ? 'Guardado' : 'Guardar'}
            </button>
          )}
        </div>
      </div>

      {/* 4 slots de personajes */}
      <div className="p-3 grid grid-cols-2 sm:grid-cols-4 gap-2">
        {team.map((char) => {
          const meta = inventory[char.id] || {};
          const elStyle = ELEMENT_COLORS[char.elemento] || ELEMENT_COLORS.Geo;
          return (
            <div
              key={char.id}
              className="rounded-xl p-2 bg-[#0f1524] border border-[#242f4b] flex items-center gap-2 min-w-0"
              style={{ borderColor: elStyle.border }}
            >
              <CharacterAvatar character={char} size="sm" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1">
                  <p className="text-xs font-semibold text-white truncate">{char.nombre}</p>
                  {meta.priority && (
                    <span className="text-[10px] text-[#f3cf7a]" title="Subido / Prioritario">
                      ★
                    </span>
                  )}
                </div>
                <p className="text-[10px] text-slate-400 truncate">{char.roles[0]}</p>
                <div className="flex items-center gap-1 mt-0.5">
                  <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-800/90 text-slate-300 border border-slate-700">
                    C{meta.constellation ?? 0}
                  </span>
                  <span
                    className="text-[10px] font-medium"
                    style={{ color: elStyle.text }}
                  >
                    {char.elemento}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Desglose y explicación */}
      <div className="px-3.5 pb-3">
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="w-full flex items-center justify-between text-xs text-slate-300 hover:text-white py-1.5 border-t border-[#222c46]"
        >
          <span>{expanded ? 'Ocultar desglose táctico' : 'Ver por qué funciona y desglose'}</span>
          <span className="text-[#d3bc8e] font-semibold">{expanded ? '▲' : '▼'}</span>
        </button>

        {expanded && (
          <div className="mt-2 space-y-2.5 text-xs">
            {/* Puntuación por vector */}
            <div className="flex flex-wrap gap-1.5">
              {breakdownItems
                .filter((it) => it.val !== 0)
                .map((it) => (
                  <span
                    key={it.label}
                    className="px-2 py-0.5 rounded-md bg-[#0e1422] border border-[#25314f] text-[11px]"
                  >
                    <span className="text-slate-400">{it.label}: </span>
                    <span className={`font-semibold ${it.color}`}>
                      {it.val > 0 ? `+${it.val}` : it.val}
                    </span>
                  </span>
                ))}
            </div>

            {/* Por qué funciona */}
            <div className="space-y-1 text-slate-300 bg-[#0e1422]/80 rounded-xl p-2.5 border border-[#222c46]">
              {reasons.counter.length > 0 && (
                <p>
                  <strong className="text-sky-300">Counter elemental:</strong>{' '}
                  {reasons.counter.join(', ')}.
                </p>
              )}
              {reasons.mecanicas.map((m, idx) => (
                <p key={idx} className={m.ok ? 'text-emerald-300' : 'text-amber-300'}>
                  {m.ok ? '✓' : '⚠'} {m.label} ({m.pts > 0 ? `+${m.pts}` : m.pts} pts)
                </p>
              ))}
              {archetype && (
                <p>
                  <strong className="text-indigo-300">Sinergia ({archetype.nombre}):</strong>{' '}
                  {archetype.fortalezas_y_debilidades?.fortalezas ||
                    'Composición alineada con las reacciones recomendadas.'}
                </p>
              )}
              {reasons.consonancia.length > 0 && (
                <p>
                  <strong className="text-purple-300">Consonancias y bonos:</strong>{' '}
                  {reasons.consonancia.join(' · ')}.
                </p>
              )}
              {reasons.supervivencia.length > 0 && (
                <p className="text-emerald-300">
                  <strong>Supervivencia:</strong> {reasons.supervivencia.join(' · ')}.
                </p>
              )}
              {reasons.energia.length > 0 && (
                <p>
                  <strong className="text-lime-300">Energía:</strong>{' '}
                  {reasons.energia.join(' · ')}.
                </p>
              )}
              {reasons.penalizaciones.length > 0 && (
                <p className="text-rose-300">
                  <strong>Advertencias:</strong> {reasons.penalizaciones.join(' · ')}.
                </p>
              )}
            </div>

            {/* Reemplazos F2P */}
            {replacements && replacements.length > 0 && (
              <div className="rounded-xl p-2.5 bg-[#192238]/70 border border-[#d3bc8e]/30 space-y-1">
                <p className="text-[11px] font-semibold text-[#f0d79c]">
                  Reemplazos F2P disponibles en tu inventario:
                </p>
                {replacements.map((rep) => (
                  <div
                    key={rep.replacement.id}
                    className="flex items-center gap-1.5 text-[11px] text-slate-200"
                  >
                    <ElementIcon elemento={rep.replacement.elemento} size={13} />
                    <span>
                      Si te falta <strong>{rep.missingName}</strong>, usa a{' '}
                      <strong className="text-[#f0d79c]">{rep.replacement.nombre}</strong>{' '}
                      {rep.inCurrentTeam ? '(ya incluido en este equipo)' : '(disponible en tu inventario)'}.
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
