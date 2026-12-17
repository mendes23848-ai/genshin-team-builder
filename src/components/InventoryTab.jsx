import React, { useMemo, useRef, useState } from 'react';
import { ARMAS, ELEMENTOS, ELEMENT_COLORS, RARITY_STYLES, ROLES } from '../utils/constants';
import { CharacterAvatar, ElementIcon, WeaponIcon } from './GenshinIcons';

export function InventoryTab({
  personajes,
  inventory,
  onToggleOwned,
  onSetConstellation,
  onTogglePriority,
  onBatchSetOwned,
  onLoadStarters,
  onClearAll,
}) {
  const [search, setSearch] = useState('');
  const [ownedFilter, setOwnedFilter] = useState('all'); // 'all' | 'owned' | 'missing'
  const [elementFilter, setElementFilter] = useState('Todos');
  const [weaponFilter, setWeaponFilter] = useState('Todas');
  const [rarityFilter, setRarityFilter] = useState('Todas');
  const [roleFilter, setRoleFilter] = useState('Todos');
  const [detailChar, setDetailChar] = useState(null);
  const [confirmClear, setConfirmClear] = useState(false);

  const detailDialogRef = useRef(null);
  const pointerDownOutsideRef = useRef(false);

  const ownedCount = useMemo(
    () => personajes.filter((c) => inventory[c.id]?.owned).length,
    [personajes, inventory]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return personajes.filter((c) => {
      const isOwned = Boolean(inventory[c.id]?.owned);
      if (ownedFilter === 'owned' && !isOwned) return false;
      if (ownedFilter === 'missing' && isOwned) return false;
      if (elementFilter !== 'Todos' && c.elemento !== elementFilter) return false;
      if (weaponFilter !== 'Todas' && c.arma !== weaponFilter) return false;
      if (rarityFilter !== 'Todas' && c.rareza !== Number(rarityFilter)) return false;
      if (roleFilter !== 'Todos' && !c.roles.includes(roleFilter)) return false;
      if (q && !c.nombre.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [
    personajes,
    inventory,
    search,
    ownedFilter,
    elementFilter,
    weaponFilter,
    rarityFilter,
    roleFilter,
  ]);

  const hasActiveFilters =
    search !== '' ||
    ownedFilter !== 'all' ||
    elementFilter !== 'Todos' ||
    weaponFilter !== 'Todas' ||
    rarityFilter !== 'Todas' ||
    roleFilter !== 'Todos';

  const clearFilters = () => {
    setSearch('');
    setOwnedFilter('all');
    setElementFilter('Todos');
    setWeaponFilter('Todas');
    setRarityFilter('Todas');
    setRoleFilter('Todos');
  };

  const openDetails = (char, e) => {
    e.stopPropagation();
    setDetailChar(char);
    detailDialogRef.current?.showModal();
  };

  const charById = useMemo(
    () => new Map(personajes.map((c) => [c.id, c])),
    [personajes]
  );

  return (
    <div className="space-y-3">
      {/* Cabecera contador y acciones rápidas */}
      <div className="rounded-2xl bg-[#121828] border border-[#242f4b] p-3.5 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-white">Mi Inventario</h2>
            <p className="text-xs text-slate-400">
              Toca una tarjeta para marcar «Lo tengo» · ★ Subido/Prioritario
            </p>
          </div>
          <span className="px-3 py-1 rounded-full bg-[#d3bc8e]/15 text-[#f0d79c] border border-[#d3bc8e]/45 text-xs font-bold shrink-0">
            {ownedCount} / {personajes.length} personajes
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() =>
              onBatchSetOwned(
                filtered.map((c) => c.id),
                true
              )
            }
            className="px-2.5 py-1.5 rounded-xl bg-emerald-500/15 text-emerald-200 border border-emerald-500/35 text-[11px] font-semibold"
          >
            Marcar filtrados ({filtered.length})
          </button>
          <button
            type="button"
            onClick={() =>
              onBatchSetOwned(
                filtered.map((c) => c.id),
                false
              )
            }
            className="px-2.5 py-1.5 rounded-xl bg-[#1a2236] text-slate-300 border border-[#2a3654] text-[11px] font-semibold"
          >
            Desmarcar filtrados
          </button>
          <button
            type="button"
            onClick={onLoadStarters}
            className="px-2.5 py-1.5 rounded-xl bg-[#d3bc8e]/15 text-[#f0d79c] border border-[#d3bc8e]/35 text-[11px] font-semibold"
          >
            + Gratuitos F2P
          </button>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="px-2.5 py-1.5 rounded-xl bg-sky-500/15 text-sky-200 border border-sky-500/35 text-[11px] font-semibold"
            >
              Limpiar filtros
            </button>
          )}
          {ownedCount > 0 && !confirmClear && (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="px-2.5 py-1.5 rounded-xl bg-rose-500/12 text-rose-300 border border-rose-500/30 text-[11px] font-semibold ml-auto"
            >
              Vaciar todo
            </button>
          )}
          {confirmClear && (
            <div className="flex items-center gap-1 ml-auto">
              <button
                type="button"
                onClick={() => {
                  onClearAll();
                  setConfirmClear(false);
                }}
                className="px-2.5 py-1 rounded-lg bg-rose-600 text-white text-[11px] font-bold"
              >
                Confirmar vaciado
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="px-2 py-1 rounded-lg bg-slate-700 text-slate-200 text-[11px]"
              >
                Cancelar
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Buscador y filtros */}
      <div className="rounded-2xl bg-[#121828] border border-[#242f4b] p-3 space-y-2.5">
        <search>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar personaje por nombre..."
            className="w-full rounded-xl bg-[#0b0f19] border border-[#2b3859] px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#d3bc8e]"
          />
        </search>

        {/* Elementos */}
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setElementFilter('Todos')}
            className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] border font-medium ${
              elementFilter === 'Todos'
                ? 'bg-[#d3bc8e]/20 text-[#f0d79c] border-[#d3bc8e]/50'
                : 'bg-[#0e1422] text-slate-400 border-[#25314f]'
            }`}
          >
            Todos
          </button>
          {ELEMENTOS.map((el) => {
            const active = elementFilter === el;
            const st = ELEMENT_COLORS[el];
            return (
              <button
                key={el}
                type="button"
                onClick={() => setElementFilter(active ? 'Todos' : el)}
                className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] border font-medium transition"
                style={{
                  backgroundColor: active ? st.bg : '#0e1422',
                  borderColor: active ? st.border : '#25314f',
                  color: active ? st.text : '#94a3b8',
                }}
              >
                <ElementIcon elemento={el} size={12} />
                {el}
              </button>
            );
          })}
        </div>

        {/* Estado, Rareza, Arma y Rol */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
          <select
            aria-label="Filtrar por posesión"
            value={ownedFilter}
            onChange={(e) => setOwnedFilter(e.target.value)}
            className="rounded-xl bg-[#0b0f19] border border-[#25314f] px-2.5 py-1.5 text-slate-200"
          >
            <option value="all">Estado: Todos</option>
            <option value="owned">Solo «Los tengo»</option>
            <option value="missing">Solo faltantes</option>
          </select>

          <select
            aria-label="Filtrar por rareza"
            value={rarityFilter}
            onChange={(e) => setRarityFilter(e.target.value)}
            className="rounded-xl bg-[#0b0f19] border border-[#25314f] px-2.5 py-1.5 text-slate-200"
          >
            <option value="Todas">Rareza: Todas</option>
            <option value="5">5★ (Dorado)</option>
            <option value="4">4★ (Violeta)</option>
          </select>

          <select
            aria-label="Filtrar por arma"
            value={weaponFilter}
            onChange={(e) => setWeaponFilter(e.target.value)}
            className="rounded-xl bg-[#0b0f19] border border-[#25314f] px-2.5 py-1.5 text-slate-200"
          >
            <option value="Todas">Arma: Todas</option>
            {ARMAS.map((w) => (
              <option key={w} value={w}>
                {w}
              </option>
            ))}
          </select>

          <select
            aria-label="Filtrar por rol"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="rounded-xl bg-[#0b0f19] border border-[#25314f] px-2.5 py-1.5 text-slate-200"
          >
            <option value="Todos">Rol: Todos</option>
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Cuadrícula de personajes */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
        {filtered.map((char) => {
          const meta = inventory[char.id] || {};
          const isOwned = Boolean(meta.owned);
          const elStyle = ELEMENT_COLORS[char.elemento] || ELEMENT_COLORS.Geo;
          const rarStyle = RARITY_STYLES[char.rareza] || RARITY_STYLES[4];

          return (
            <div
              key={char.id}
              onClick={() => onToggleOwned(char.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onToggleOwned(char.id);
                }
              }}
              aria-pressed={isOwned}
              className={`relative rounded-2xl p-2.5 border transition cursor-pointer select-none flex flex-col justify-between gap-2 ${
                isOwned
                  ? 'bg-[#172038] shadow-md'
                  : 'bg-[#0f1422]/85 border-[#212a42] opacity-65 hover:opacity-90'
              }`}
              style={isOwned ? { borderColor: elStyle.hex } : undefined}
            >
              {/* Fila superior */}
              <div className="flex items-start gap-2">
                <CharacterAvatar character={char} size="sm" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <span
                      className={`text-[10px] font-bold px-1.5 rounded border ${rarStyle.badgeBg}`}
                    >
                      {char.rareza}★
                    </span>
                    <button
                      type="button"
                      onClick={(e) => openDetails(char, e)}
                      aria-label={`Detalles de ${char.nombre}`}
                      className="w-5 h-5 rounded-full bg-[#0b0f19]/80 text-slate-300 hover:text-white text-[10px] font-bold flex items-center justify-center border border-[#2c3858]"
                    >
                      i
                    </button>
                  </div>
                  <p className="text-xs font-bold text-white leading-tight mt-1 line-clamp-2">
                    {char.nombre}
                  </p>
                </div>
              </div>

              <p className="text-[10px] text-slate-400 truncate">{char.roles[0]}</p>

              {/* Controles inferiores */}
              <div
                className="pt-1.5 border-t border-[#232e4a] flex items-center justify-between gap-1"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  onClick={() => onToggleOwned(char.id)}
                  className={`px-2 py-0.5 rounded-lg text-[10px] font-bold transition ${
                    isOwned
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : 'bg-[#1c243b] text-slate-400 border border-[#2a3654]'
                  }`}
                >
                  {isOwned ? '✓ Lo tengo' : '+ Marcar'}
                </button>

                {isOwned && (
                  <div className="flex items-center gap-1">
                    <select
                      aria-label={`Constelación de ${char.nombre}`}
                      value={meta.constellation ?? 0}
                      onChange={(e) =>
                        onSetConstellation(char.id, Number(e.target.value))
                      }
                      className="bg-[#0b0f19] border border-[#2c3959] rounded-md px-1 py-0.5 text-[10px] font-bold text-slate-200"
                    >
                      {[0, 1, 2, 3, 4, 5, 6].map((c) => (
                        <option key={c} value={c}>
                          C{c}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={() => onTogglePriority(char.id)}
                      title="Subido / Prioritario para desempatar"
                      aria-pressed={Boolean(meta.priority)}
                      className={`w-6 h-6 rounded-md flex items-center justify-center border text-xs transition ${
                        meta.priority
                          ? 'bg-[#d3bc8e]/25 text-[#f3cf7a] border-[#d3bc8e]/60'
                          : 'bg-[#0b0f19] text-slate-500 border-[#26324f]'
                      }`}
                    >
                      ★
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="rounded-2xl bg-[#121828] border border-[#242f4b] p-6 text-center text-xs text-slate-400">
          Ningún personaje coincide con los filtros actuales.
        </div>
      )}

      {/* Modal de detalles del personaje */}
      <dialog
        ref={detailDialogRef}
        aria-labelledby="char-detail-title"
        closedby="any"
        className="w-[92vw] max-w-md rounded-2xl bg-[#111727] text-[#eceff5] border border-[#2d3b5e] p-0 shadow-2xl"
        onPointerDown={(e) => {
          const r = detailDialogRef.current?.getBoundingClientRect();
          pointerDownOutsideRef.current =
            Boolean(r) &&
            (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom);
        }}
        onPointerUp={(e) => {
          const r = detailDialogRef.current?.getBoundingClientRect();
          const upOutside =
            Boolean(r) &&
            (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom);
          if (pointerDownOutsideRef.current && upOutside) {
            detailDialogRef.current?.close();
          }
        }}
      >
        {detailChar && (
          <div>
            <div className="p-4 border-b border-[#25314f] flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <CharacterAvatar character={detailChar} size="md" />
                <div className="min-w-0">
                  <h1 id="char-detail-title" className="text-base font-bold text-white truncate">
                    {detailChar.nombre}
                  </h1>
                  <p className="text-xs text-slate-400 flex items-center gap-1.5 mt-0.5">
                    <ElementIcon elemento={detailChar.elemento} size={13} />
                    <span>{detailChar.elemento}</span>
                    <span>·</span>
                    <WeaponIcon arma={detailChar.arma} size={12} />
                    <span>{detailChar.arma}</span>
                    <span>· {detailChar.rareza}★</span>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => detailDialogRef.current?.close()}
                className="px-3 py-1 rounded-lg bg-[#1c253d] text-slate-300 text-xs font-semibold"
              >
                Cerrar
              </button>
            </div>

            <div className="p-4 space-y-3 text-xs">
              <div>
                <p className="font-semibold text-[#d3bc8e] mb-1">Roles</p>
                <div className="flex flex-wrap gap-1">
                  {detailChar.roles.map((r) => (
                    <span
                      key={r}
                      className="px-2 py-0.5 rounded-md bg-[#182138] border border-[#2a3859] text-slate-200"
                    >
                      {r}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <p className="font-semibold text-[#d3bc8e] mb-1">
                  Aplicación elemental:{' '}
                  <span className="text-white capitalize">
                    {detailChar.aplicacion_elemental}
                  </span>
                </p>
              </div>

              <div>
                <p className="font-semibold text-[#d3bc8e] mb-1">Especialidades</p>
                <ul className="list-disc pl-4 space-y-0.5 text-slate-300">
                  {detailChar.especialidades.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="font-semibold text-[#d3bc8e] mb-1">Arquetipos compatibles</p>
                <div className="flex flex-wrap gap-1">
                  {detailChar.arquetipos.map((a) => (
                    <span
                      key={a}
                      className="px-2 py-0.5 rounded-full bg-indigo-500/15 border border-indigo-400/35 text-indigo-200"
                    >
                      {a}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <p className="font-semibold text-[#d3bc8e] mb-1">Reemplazos F2P (4★)</p>
                <div className="flex flex-wrap gap-1.5">
                  {(detailChar.reemplazos_f2p || []).map((rid) => {
                    const rep = charById.get(rid);
                    if (!rep) return null;
                    const own = Boolean(inventory[rid]?.owned);
                    return (
                      <span
                        key={rid}
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border ${
                          own
                            ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200'
                            : 'bg-[#171f34] border-[#293654] text-slate-400'
                        }`}
                      >
                        <ElementIcon elemento={rep.elemento} size={11} />
                        {rep.nombre} {own ? '✓' : ''}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
