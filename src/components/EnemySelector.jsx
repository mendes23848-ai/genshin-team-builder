import React, { useMemo, useRef, useState } from 'react';
import { ElementIcon } from './GenshinIcons';
import { ELEMENT_COLORS } from '../utils/constants';

const CATEGORIES = ['Todos', 'Jefe Semanal', 'Jefe de Mundo', 'Enemigo de Abismo / Élite'];

export function EnemySelector({
  enemigos,
  selectedEnemyId,
  onSelectEnemy,
  compact = false,
  label = 'Seleccionar enemigo o jefe',
}) {
  const dialogRef = useRef(null);
  const pointerDownOutsideRef = useRef(false);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('Todos');

  const selectedEnemy = useMemo(
    () => enemigos.find((e) => e.id === selectedEnemyId) || enemigos[0],
    [enemigos, selectedEnemyId]
  );

  const filteredEnemies = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enemigos.filter((e) => {
      if (category !== 'Todos' && e.categoria !== category) return false;
      if (!q) return true;
      return (
        e.nombre.toLowerCase().includes(q) ||
        e.categoria.toLowerCase().includes(q) ||
        (e.arquetipos_recomendados || []).some((a) => a.toLowerCase().includes(q))
      );
    });
  }, [enemigos, search, category]);

  const openModal = () => {
    dialogRef.current?.showModal();
  };

  const closeModal = () => {
    dialogRef.current?.close();
  };

  return (
    <div>
      <button
        type="button"
        onClick={openModal}
        className="w-full text-left rounded-2xl bg-[#141b2d] hover:bg-[#192238] border border-[#2d3b5e] px-3.5 py-3 transition flex items-center justify-between gap-3"
      >
        <div className="min-w-0">
          <span className="block text-[11px] uppercase tracking-wider text-[#d3bc8e] font-semibold">
            {label}
          </span>
          <span className="block text-sm font-bold text-white truncate mt-0.5">
            {selectedEnemy?.nombre || 'Elegir enemigo'}
          </span>
          <span className="block text-xs text-slate-400 truncate">
            {selectedEnemy?.categoria}
            {selectedEnemy?.escudos_elementales?.length > 0
              ? ` · Escudos: ${selectedEnemy.escudos_elementales.join(', ')}`
              : ''}
          </span>
        </div>
        <span className="shrink-0 px-2.5 py-1 rounded-xl bg-[#d3bc8e]/15 text-[#f0d79c] border border-[#d3bc8e]/35 text-xs font-semibold">
          Cambiar
        </span>
      </button>

      {/* Resumen táctico del enemigo */}
      {!compact && selectedEnemy && (
        <div className="mt-2.5 rounded-2xl bg-[#121828] border border-[#242f4b] p-3.5 space-y-2.5 text-xs">
          <div className="flex flex-wrap gap-1.5">
            {selectedEnemy.inmunidades.map((el) => (
              <span
                key={`imm-${el}`}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-300 border border-rose-500/40 font-medium"
              >
                <ElementIcon elemento={el} size={12} /> Inmune {el}
              </span>
            ))}
            {selectedEnemy.resistencias_altas.map((el) => (
              <span
                key={`res-${el}`}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/35"
              >
                {el !== 'Físico' && <ElementIcon elemento={el} size={12} />} RES alta {el}
              </span>
            ))}
            {selectedEnemy.escudos_elementales.map((sh) => (
              <span
                key={`sh-${sh}`}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-200 border border-indigo-400/40"
              >
                Escudo {sh}
              </span>
            ))}
          </div>

          {selectedEnemy.elementos_contador.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-slate-400 font-medium">Contadores:</span>
              {selectedEnemy.elementos_contador.map((el, idx) => (
                <span
                  key={el}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[11px] font-medium"
                  style={{
                    backgroundColor: ELEMENT_COLORS[el]?.bg,
                    borderColor: ELEMENT_COLORS[el]?.border,
                    color: ELEMENT_COLORS[el]?.text,
                  }}
                >
                  <ElementIcon elemento={el} size={12} />
                  {idx === 0 ? `${el} ★` : el}
                </span>
              ))}
            </div>
          )}

          {selectedEnemy.requisitos_mecanicos.length > 0 && (
            <ul className="space-y-1 text-slate-300 list-disc pl-4">
              {selectedEnemy.requisitos_mecanicos.map((req, i) => (
                <li key={i}>{req}</li>
              ))}
            </ul>
          )}

          {selectedEnemy.consejo_tactico && (
            <p className="text-slate-400 leading-relaxed border-t border-[#202a45] pt-2">
              <strong className="text-[#d3bc8e]">Consejo táctico:</strong>{' '}
              {selectedEnemy.consejo_tactico}
            </p>
          )}
        </div>
      )}

      {/* Modal nativo <dialog> para buscar enemigo */}
      <dialog
        ref={dialogRef}
        aria-labelledby="enemy-modal-title"
        closedby="any"
        className="w-[94vw] max-w-xl rounded-2xl bg-[#111727] text-[#eceff5] border border-[#2d3b5e] p-0 shadow-2xl"
        onPointerDown={(e) => {
          const rect = dialogRef.current?.getBoundingClientRect();
          pointerDownOutsideRef.current =
            Boolean(rect) &&
            (e.clientX < rect.left ||
              e.clientX > rect.right ||
              e.clientY < rect.top ||
              e.clientY > rect.bottom);
        }}
        onPointerUp={(e) => {
          const rect = dialogRef.current?.getBoundingClientRect();
          const upOutside =
            Boolean(rect) &&
            (e.clientX < rect.left ||
              e.clientX > rect.right ||
              e.clientY < rect.top ||
              e.clientY > rect.bottom);
          if (pointerDownOutsideRef.current && upOutside) {
            closeModal();
          }
        }}
      >
        <div className="p-4 border-b border-[#25314f] flex items-center justify-between gap-2">
          <h1 id="enemy-modal-title" className="text-base font-bold text-[#f0d79c]">
            Seleccionar enemigo ({enemigos.length})
          </h1>
          <button
            type="button"
            onClick={closeModal}
            className="px-3 py-1 rounded-lg bg-[#1c253d] text-slate-300 hover:text-white text-xs font-semibold"
          >
            Cerrar
          </button>
        </div>

        <div className="p-3.5 space-y-2.5 border-b border-[#202b47]">
          <search>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar jefe, enemigo élite o arquetipo..."
              autoFocus
              className="w-full rounded-xl bg-[#0b0f19] border border-[#2b3859] px-3.5 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#d3bc8e]"
            />
          </search>
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`shrink-0 px-2.5 py-1 rounded-full text-xs font-medium border transition ${
                  category === cat
                    ? 'bg-[#d3bc8e]/20 text-[#f0d79c] border-[#d3bc8e]/50'
                    : 'bg-[#172036] text-slate-400 border-[#283452]'
                }`}
              >
                {cat === 'Enemigo de Abismo / Élite' ? 'Abismo / Élite' : cat}
              </button>
            ))}
          </div>
        </div>

        <ul className="max-h-[58vh] overflow-y-auto divide-y divide-[#1e2740]">
          {filteredEnemies.map((enemy) => {
            const active = enemy.id === selectedEnemyId;
            return (
              <li key={enemy.id}>
                <button
                  type="button"
                  onClick={() => {
                    onSelectEnemy(enemy.id);
                    closeModal();
                  }}
                  className={`w-full text-left px-4 py-3 transition flex items-start justify-between gap-2 ${
                    active ? 'bg-[#d3bc8e]/12' : 'hover:bg-[#182137]'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white">{enemy.nombre}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{enemy.categoria}</p>
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {enemy.elementos_contador.slice(0, 4).map((el) => (
                        <span
                          key={el}
                          className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#0c111d] text-[10px] text-slate-300 border border-[#242f4b]"
                        >
                          <ElementIcon elemento={el} size={10} /> {el}
                        </span>
                      ))}
                    </div>
                  </div>
                  {active && (
                    <span className="shrink-0 text-xs font-bold text-[#f0d79c]">✓</span>
                  )}
                </button>
              </li>
            );
          })}
          {filteredEnemies.length === 0 && (
            <li className="p-6 text-center text-sm text-slate-400">
              No se encontraron enemigos con ese filtro.
            </li>
          )}
        </ul>
      </dialog>
    </div>
  );
}
