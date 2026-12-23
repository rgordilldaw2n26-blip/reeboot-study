import { useMemo } from 'react';
import { getDestinationBadgeClass } from '../utils/aiSuggestion';

const formatLogDate = (isoDate) => {
  if (!isoDate) return '—';
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleString('ca-ES', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export default function DecisionLog({ entries = [] }) {
  const sortedEntries = useMemo(() => {
    return [...entries].sort((a, b) => {
      const timeA = Date.parse(a?.date || '') || 0;
      const timeB = Date.parse(b?.date || '') || 0;
      return timeB - timeA;
    });
  }, [entries]);

  const totalDecisions = sortedEntries.length;
  const acceptedCount = sortedEntries.filter((entry) => entry.accepted === true).length;
  const changedCount = sortedEntries.filter((entry) => entry.accepted === false).length;

  const handleDownloadJson = () => {
    const blob = new Blob([JSON.stringify(sortedEntries, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'registre_ia.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <section
      className="px-gutter-sm pb-space-md"
      id="registre-decisions-ia"
      aria-labelledby="decision-log-title"
    >
      <div className="bg-surface-raised rounded-xl p-space-sm sm:p-space-md flex flex-col gap-space-sm border border-border-hairline shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-hairline pb-2">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary-container text-[20px]">
              history
            </span>
            <h2
              id="decision-log-title"
              className="font-headline-sm text-headline-sm text-text-primary text-base"
            >
              Registre de decisions
            </h2>
          </div>

          <button
            type="button"
            onClick={handleDownloadJson}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-headline-sm text-xs font-bold bg-surface-overlay text-text-primary hover:text-primary-container border border-border-hairline transition-all cursor-pointer active:scale-95"
          >
            <span className="material-symbols-outlined text-[16px]">download</span>
            <span>Descarrega el registre (JSON)</span>
          </button>
        </div>

        {/* Comptadors */}
        <div className="grid grid-cols-3 gap-2">
          <div className="bg-surface-base/80 rounded-lg p-3 border border-border-hairline flex flex-col gap-0.5">
            <span className="font-label-caps text-[10px] text-text-muted uppercase">
              Decisions
            </span>
            <span className="font-headline-lg text-2xl text-text-primary font-bold leading-tight">
              {totalDecisions}
            </span>
          </div>
          <div className="bg-surface-base/80 rounded-lg p-3 border border-border-hairline flex flex-col gap-0.5">
            <span className="font-label-caps text-[10px] text-primary-container uppercase">
              Acceptades
            </span>
            <span className="font-headline-lg text-2xl text-primary-container font-bold leading-tight">
              {acceptedCount}
            </span>
          </div>
          <div className="bg-surface-base/80 rounded-lg p-3 border border-border-hairline flex flex-col gap-0.5">
            <span className="font-label-caps text-[10px] text-secondary uppercase">
              Canviades
            </span>
            <span className="font-headline-lg text-2xl text-secondary font-bold leading-tight">
              {changedCount}
            </span>
          </div>
        </div>

        {/* Taula del registre */}
        {sortedEntries.length === 0 ? (
          <div className="bg-surface-base/60 rounded-lg p-6 text-center text-text-muted border border-border-hairline">
            <span className="material-symbols-outlined text-[28px] text-text-dim mb-1">
              inbox
            </span>
            <p className="font-body-md text-xs">
              Encara no hi ha decisions registrades.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto bg-surface-base/60 rounded-lg border border-border-hairline">
            <table className="w-full text-left border-collapse font-body-md text-xs">
              <thead>
                <tr className="border-b border-border-active/60 bg-surface-overlay/50">
                  <th className="p-2.5 font-label-caps text-[10px] text-text-muted whitespace-nowrap">
                    DATA
                  </th>
                  <th className="p-2.5 font-label-caps text-[10px] text-text-muted whitespace-nowrap">
                    EQUIP
                  </th>
                  <th className="p-2.5 font-label-caps text-[10px] text-text-muted whitespace-nowrap">
                    SUGGERIMENT IA
                  </th>
                  <th className="p-2.5 font-label-caps text-[10px] text-text-muted whitespace-nowrap">
                    DECISIÓ
                  </th>
                  <th className="p-2.5 font-label-caps text-[10px] text-text-muted whitespace-nowrap">
                    ACCEPTADA
                  </th>
                  <th className="p-2.5 font-label-caps text-[10px] text-text-muted">
                    MOTIU
                  </th>
                  <th className="p-2.5 font-label-caps text-[10px] text-text-muted whitespace-nowrap">
                    QUI HA RESPOST
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-hairline">
                {sortedEntries.map((entry, idx) => (
                  <tr
                    key={`${entry.date}-${entry.deviceId}-${idx}`}
                    className="hover:bg-surface-overlay/30 transition-colors"
                  >
                    <td
                      className="p-2.5 font-mono-data-sm text-[11px] text-text-muted whitespace-nowrap"
                      title={entry.date}
                    >
                      {formatLogDate(entry.date)}
                    </td>
                    <td className="p-2.5 font-mono-data-sm font-bold text-text-primary whitespace-nowrap">
                      {entry.deviceId}
                    </td>
                    <td className="p-2.5 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center border px-2 py-0.5 rounded-full font-label-caps text-[10px] ${getDestinationBadgeClass(
                          entry.suggestion
                        )}`}
                      >
                        {entry.suggestion}
                      </span>
                    </td>
                    <td className="p-2.5 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center border px-2 py-0.5 rounded-full font-label-caps text-[10px] ${getDestinationBadgeClass(
                          entry.decision
                        )}`}
                      >
                        {entry.decision}
                      </span>
                    </td>
                    <td className="p-2.5 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full font-label-caps text-[10px] border ${
                          entry.accepted
                            ? 'bg-primary-container/15 text-primary-container border-primary-container/40'
                            : 'bg-secondary/15 text-secondary border-secondary/40'
                        }`}
                      >
                        {entry.accepted ? 'Sí' : 'No'}
                      </span>
                    </td>
                    <td className="p-2.5 text-on-surface max-w-[200px] break-words">
                      {entry.note ? entry.note : '—'}
                    </td>
                    <td className="p-2.5 font-mono-data-sm text-[11px] text-text-muted whitespace-nowrap">
                      <div className="flex flex-col">
                        <span className="text-on-surface">{entry.provider || 'No indicat'}</span>
                        {entry.mode && (
                          <span className="text-[10px] text-text-dim">{entry.mode}</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
