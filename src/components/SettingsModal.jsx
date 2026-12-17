import React, { useRef, useState } from 'react';
import { exportFullBackup, importFullBackup } from '../utils/storage';

export function SettingsModal({
  dialogRef,
  databases,
  preferences,
  onUpdatePreferences,
  onImportDatabase,
  onResetDatabases,
  onBackupRestored,
}) {
  const [statusMsg, setStatusMsg] = useState(null);
  const pointerDownOutsideRef = useRef(false);

  const showMessage = (text, isError = false) => {
    setStatusMsg({ text, isError });
  };

  const handleExportBackup = () => {
    const payload = exportFullBackup();
    const json = JSON.stringify(payload, null, 2);
    const date = new Date().toISOString().slice(0, 10);
    try {
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `armador-teyvat-respaldo-${date}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showMessage('Respaldo exportado en JSON correctamente.');
    } catch {
      showMessage('No se pudo iniciar la descarga directa; usa «Copiar respaldo».', true);
    }
  };

  const handleCopyBackup = async () => {
    const json = JSON.stringify(exportFullBackup(), null, 2);
    try {
      await navigator.clipboard.writeText(json);
      showMessage('Respaldo copiado al portapapeles.');
    } catch {
      showMessage('El navegador no permitió copiar al portapapeles.', true);
    }
  };

  const handleImportBackupFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const res = importFullBackup(parsed);
      if (!res.ok) {
        showMessage(res.error, true);
        return;
      }
      onBackupRestored();
      showMessage('Inventario y equipos guardados restaurados desde el respaldo.');
    } catch {
      showMessage('El archivo de respaldo no es un JSON válido.', true);
    }
  };

  const handleImportDbFile = async (type, e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const res = onImportDatabase(type, parsed);
      if (!res.ok) {
        showMessage(res.error, true);
        return;
      }
      showMessage(`Base de datos «${type}» actualizada (${parsed.length} registros).`);
    } catch {
      showMessage(`Error al leer ${type}.json: verifica que sea JSON válido.`, true);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="settings-modal-title"
      closedby="any"
      className="w-[94vw] max-w-lg rounded-2xl bg-[#111727] text-[#eceff5] border border-[#2d3b5e] p-0 shadow-2xl"
      onPointerDown={(e) => {
        const r = dialogRef.current?.getBoundingClientRect();
        pointerDownOutsideRef.current =
          Boolean(r) &&
          (e.clientX < r.left ||
            e.clientX > r.right ||
            e.clientY < r.top ||
            e.clientY > r.bottom);
      }}
      onPointerUp={(e) => {
        const r = dialogRef.current?.getBoundingClientRect();
        const upOutside =
          Boolean(r) &&
          (e.clientX < r.left ||
            e.clientX > r.right ||
            e.clientY < r.top ||
            e.clientY > r.bottom);
        if (pointerDownOutsideRef.current && upOutside) {
          dialogRef.current?.close();
        }
      }}
    >
      <div className="p-4 border-b border-[#25314f] flex items-center justify-between">
        <h1 id="settings-modal-title" className="text-base font-bold text-[#f0d79c]">
          Ajustes y Datos Offline
        </h1>
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          className="px-3 py-1 rounded-lg bg-[#1c253d] text-slate-300 hover:text-white text-xs font-semibold"
        >
          Cerrar
        </button>
      </div>

      <div className="p-4 space-y-4 max-h-[76vh] overflow-y-auto text-xs">
        {statusMsg && (
          <div
            className={`rounded-xl px-3 py-2 border ${
              statusMsg.isError
                ? 'bg-rose-500/15 border-rose-500/40 text-rose-200'
                : 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200'
            }`}
          >
            {statusMsg.text}
          </div>
        )}

        {/* Preferencias del motor */}
        <section className="space-y-2">
          <h2 className="font-bold text-[#d3bc8e] uppercase tracking-wider text-[11px]">
            Reglas del recomendador
          </h2>
          <label className="flex items-center justify-between rounded-xl bg-[#161e33] border border-[#25314f] px-3 py-2.5 cursor-pointer">
            <span>Exigir Healer o Escudero por defecto</span>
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
          <label className="flex items-center justify-between rounded-xl bg-[#161e33] border border-[#25314f] px-3 py-2.5 cursor-pointer">
            <span>Priorizar Batería / Recarga de Energía</span>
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
        </section>

        {/* Exportar / Importar respaldo */}
        <section className="space-y-2 pt-2 border-t border-[#222c46]">
          <h2 className="font-bold text-[#d3bc8e] uppercase tracking-wider text-[11px]">
            Respaldo de tu inventario y equipos
          </h2>
          <p className="text-slate-400">
            Guarda una copia local con tus personajes marcados, constelaciones y equipos
            guardados.
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleExportBackup}
              className="px-3 py-2 rounded-xl bg-[#d3bc8e] text-[#0b0f19] font-bold"
            >
              Exportar respaldo (.json)
            </button>
            <button
              type="button"
              onClick={handleCopyBackup}
              className="px-3 py-2 rounded-xl bg-[#1a233b] border border-[#2d3b5e] text-slate-200 font-semibold"
            >
              Copiar JSON
            </button>
            <label className="px-3 py-2 rounded-xl bg-[#1a233b] border border-[#2d3b5e] text-[#f0d79c] font-semibold cursor-pointer">
              Importar respaldo
              <input
                type="file"
                accept=".json,application/json"
                onChange={handleImportBackupFile}
                className="sr-only"
              />
            </label>
          </div>
        </section>

        {/* Actualizar bases JSON sin recompilar APK */}
        <section className="space-y-2.5 pt-2 border-t border-[#222c46]">
          <h2 className="font-bold text-[#d3bc8e] uppercase tracking-wider text-[11px]">
            Actualizar base de datos (.json)
          </h2>
          <p className="text-slate-400">
            Carga nuevos archivos JSON desde tu móvil cuando salgan personajes o jefes
            nuevos sin necesidad de recompilar el APK.
          </p>

          {[
            {
              key: 'personajes',
              label: 'Personajes',
              count: databases.personajes.length,
              overridden: databases.overrides.personajes,
            },
            {
              key: 'enemigos',
              label: 'Enemigos / Jefes',
              count: databases.enemigos.length,
              overridden: databases.overrides.enemigos,
            },
            {
              key: 'reacciones',
              label: 'Reacciones',
              count: databases.reacciones.length,
              overridden: databases.overrides.reacciones,
            },
          ].map((item) => (
            <div
              key={item.key}
              className="flex items-center justify-between gap-2 rounded-xl bg-[#161e33] border border-[#25314f] px-3 py-2"
            >
              <div>
                <p className="font-semibold text-white">
                  {item.label} ({item.count})
                </p>
                <p className="text-[11px] text-slate-400">
                  Origen:{' '}
                  <span className={item.overridden ? 'text-amber-300' : 'text-emerald-300'}>
                    {item.overridden ? 'Personalizado (localStorage)' : 'Base interna v7.3'}
                  </span>
                </p>
              </div>
              <label className="px-2.5 py-1.5 rounded-lg bg-[#202b47] hover:bg-[#283659] text-[#f0d79c] font-semibold cursor-pointer shrink-0">
                Cargar .json
                <input
                  type="file"
                  accept=".json,application/json"
                  onChange={(e) => handleImportDbFile(item.key, e)}
                  className="sr-only"
                />
              </label>
            </div>
          ))}

          {(databases.overrides.personajes ||
            databases.overrides.enemigos ||
            databases.overrides.reacciones) && (
            <button
              type="button"
              onClick={() => {
                onResetDatabases();
                showMessage('Bases de datos restauradas a la versión original v7.3.');
              }}
              className="w-full py-2 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-200 font-semibold"
            >
              Restaurar datos originales
            </button>
          )}
        </section>
      </div>
    </dialog>
  );
}
