import React from 'react';
import { ELEMENTOS, ELEMENT_COLORS } from '../utils/constants';
import { ElementIcon } from './GenshinIcons';

const SHIELD_OPTIONS = ['Pyro', 'Hydro', 'Cryo', 'Electro', 'Geo', 'Dendro', 'Abismo', 'Velo Oscuro'];

export function FreeFilterPanel({ filter, onChange, reacciones, compact = false }) {
  const toggleItem = (field, value) => {
    const arr = filter[field] || [];
    const next = arr.includes(value) ? arr.filter((v) => v !== value) : [...arr, value];
    onChange({ ...filter, [field]: next });
  };

  return (
    <div className="rounded-2xl bg-[#121828] border border-[#242f4b] p-3.5 space-y-3 text-xs">
      <div>
        <p className="font-semibold text-[#d3bc8e] mb-1.5">Escudos enemigos a romper</p>
        <div className="flex flex-wrap gap-1.5">
          {SHIELD_OPTIONS.map((sh) => {
            const active = (filter.escudos || []).includes(sh);
            return (
              <button
                key={sh}
                type="button"
                onClick={() => toggleItem('escudos', sh)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border transition ${
                  active
                    ? 'bg-[#d3bc8e]/20 text-[#f0d79c] border-[#d3bc8e]/55 font-semibold'
                    : 'bg-[#0e1422] text-slate-400 border-[#25314f]'
                }`}
              >
                {ELEMENT_COLORS[sh] && <ElementIcon elemento={sh} size={12} />}
                {sh}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <p className="font-semibold text-rose-300 mb-1.5">Inmunidades a evitar</p>
        <div className="flex flex-wrap gap-1.5">
          {ELEMENTOS.map((el) => {
            const active = (filter.inmunidades || []).includes(el);
            return (
              <button
                key={el}
                type="button"
                onClick={() => toggleItem('inmunidades', el)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border transition ${
                  active
                    ? 'bg-rose-500/20 text-rose-200 border-rose-400/55 font-semibold'
                    : 'bg-[#0e1422] text-slate-400 border-[#25314f]'
                }`}
              >
                <ElementIcon elemento={el} size={12} />
                {el}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <p className="font-semibold text-indigo-300 mb-1.5">Reacción / Arquetipo deseado</p>
        <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto pr-1">
          {reacciones.map((r) => {
            const active = (filter.arquetipos || []).includes(r.nombre);
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => toggleItem('arquetipos', r.nombre)}
                className={`px-2.5 py-1 rounded-full border text-[11px] transition ${
                  active
                    ? 'bg-indigo-500/25 text-indigo-200 border-indigo-400/55 font-semibold'
                    : 'bg-[#0e1422] text-slate-400 border-[#25314f]'
                }`}
              >
                {r.nombre}
              </button>
            );
          })}
        </div>
      </div>

      {!compact && (
        <div>
          <p className="font-semibold text-amber-300 mb-1.5">Requisitos mecánicos especiales</p>
          <div className="grid grid-cols-2 gap-1.5">
            {[
              { key: 'requerirNoctambula', label: 'Bendición Noctámbula' },
              { key: 'requerirLunar', label: 'Reacciones Lunares' },
              { key: 'requerirEstelar', label: 'Destello Estelar' },
              { key: 'requerirArquero', label: 'Arquero / Aéreo' },
              { key: 'requerirHealer', label: 'Healer grupal' },
            ].map((item) => (
              <label
                key={item.key}
                className="flex items-center gap-2 rounded-xl bg-[#0e1422] border border-[#25314f] px-2.5 py-1.5 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={Boolean(filter[item.key])}
                  onChange={(e) => onChange({ ...filter, [item.key]: e.target.checked })}
                  className="accent-[#d3bc8e]"
                />
                <span className="text-slate-200">{item.label}</span>
              </label>
            ))}
            <select
              aria-label="Alineación Arjé"
              value={filter.requerirArje || ''}
              onChange={(e) => onChange({ ...filter, requerirArje: e.target.value })}
              className="rounded-xl bg-[#0e1422] border border-[#25314f] px-2.5 py-1.5 text-slate-200"
            >
              <option value="">Sin requisito Arjé</option>
              <option value="Pneuma">Requiere Pneuma</option>
              <option value="Ousía">Requiere Ousía</option>
              <option value="Cualquiera">Pneuma u Ousía</option>
            </select>
          </div>
        </div>
      )}
    </div>
  );
}
