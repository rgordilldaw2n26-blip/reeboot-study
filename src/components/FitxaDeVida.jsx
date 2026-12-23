import { useMemo } from 'react';
import provesData from '../data/proves.json';
import AiSuggestion from './AiSuggestion';

const getDefaultSpecsForType = (tipus) => {
  switch (tipus) {
    case 'Portàtil':
      return {
        cpu: 'Intel i5-1135G7',
        gpu: 'Iris Xe Graphics',
        ram: '16GB DDR4',
        disc: '512GB NVMe SSD',
      };
    case 'Ordinador de sobretaula':
      return {
        cpu: 'Ryzen 5 5600X',
        gpu: 'RTX 3060 12GB',
        ram: '32GB DDR4 3600',
        disc: '1TB NVMe Gen4',
      };
    case 'Servidor':
      return {
        cpu: 'Xeon Silver 4210R',
        gpu: 'Matrox G200',
        ram: '64GB ECC DDR4',
        disc: '2x 2TB RAID1',
      };
    case 'Tauleta':
      return {
        cpu: 'Snapdragon 870',
        gpu: 'Adreno 650',
        ram: '8GB LPDDR5',
        disc: '128GB UFS 3.1',
      };
    case 'Monitor':
      return {
        cpu: '165Hz IPS Panel',
        gpu: '1ms Response time',
        ram: 'DisplayPort 1.4',
        disc: 'HDR400 Ready',
      };
    default:
      return {
        cpu: 'Processador estàndard',
        gpu: 'Gràfics integrats',
        ram: '16GB RAM',
        disc: '512GB SSD',
      };
  }
};

const getDeviceIcon = (tipus) => {
  switch (tipus) {
    case 'Portàtil':
      return 'laptop_chromebook';
    case 'Ordinador de sobretaula':
      return 'desktop_windows';
    case 'Servidor':
      return 'dns';
    case 'Tauleta':
      return 'tablet_mac';
    case 'Monitor':
      return 'tv';
    default:
      return 'developer_board';
  }
};

export default function FitxaDeVida({
  device,
  devices = [],
  onSelectDevice,
  onTornar,
  onApplyResult,
  onSaveDecision,
}) {
  const specs = device?.specs || (device ? getDefaultSpecsForType(device.tipus) : {});

  // Filtrat i ordenació de proves: coincidència per deviceId, les més recents primer (per número de prova descendent)
  const deviceTests = useMemo(() => {
    if (!device) return [];
    const targetId = String(device.id || device.deviceId || '').trim();
    return (provesData || [])
      .filter((p) => {
        const pId = String(p.deviceId || '').trim();
        return pId === targetId || pId.toLowerCase() === targetId.toLowerCase();
      })
      .sort((a, b) => (Number(b.test) || 0) - (Number(a.test) || 0));
  }, [device]);

  // Última prova (número de prova més alt)
  const latestTest = deviceTests.length > 0 ? deviceTests[0] : null;

  if (!device) {
    return (
      <div className="flex flex-col gap-space-md px-gutter-sm pt-space-md pb-space-xl">
        <div className="bg-surface-raised rounded-xl p-6 text-center text-text-muted border border-border-hairline">
          <p className="font-body-md text-base mb-4">No s'ha seleccionat cap equip.</p>
          <button
            type="button"
            onClick={onTornar}
            className="inline-flex items-center gap-2 bg-primary-container text-on-primary-container px-4 py-2 rounded-lg font-headline-sm text-sm font-bold"
          >
            <span className="material-symbols-outlined text-[18px]">arrow_back</span>
            <span>Tornar a l'inventari</span>
          </button>
        </div>
      </div>
    );
  }

  const isApte = device.estat === 'Apte';
  const isEnProva = device.estat === 'En prova';

  const badgeClass = isApte
    ? 'bg-primary-container/15 text-primary-container border-primary-container/40'
    : isEnProva
    ? 'bg-secondary/15 text-secondary border-secondary/40'
    : 'bg-secondary-container/30 text-secondary-fixed-dim border-secondary-container/50';

  return (
    <div className="flex flex-col gap-space-md px-gutter-sm pt-space-md pb-space-xl" id="fitxa-de-vida-view" data-id={device.id}>
      {/* BARRA SUPERIOR DE NAVEGACIÓ */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border-hairline pb-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onTornar}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-overlay text-text-primary hover:text-primary-container transition-colors border border-border-hairline font-headline-sm text-xs font-bold"
            title="Tornar a l'inventari d'equips"
          >
            <span className="material-symbols-outlined text-[18px]">arrow_back</span>
            <span>Tornar a l'inventari</span>
          </button>

          <span className="font-mono-data-sm text-xs text-text-dim">/</span>

          <span className="font-mono-data-sm text-xs text-primary-container uppercase tracking-wider">
            FITXA DE VIDA
          </span>
        </div>

        {/* SELECTOR RÀPID PER CANVIAR D'EQUIP DIRECTAMENT */}
        {devices.length > 1 && onSelectDevice && (
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <label htmlFor="select-canvi-fitxa" className="font-label-caps text-label-caps text-text-muted text-[10px]">
              CANVIAR D'EQUIP:
            </label>
            <select
              id="select-canvi-fitxa"
              value={device.id}
              onChange={(e) => onSelectDevice(e.target.value)}
              className="bg-surface-overlay text-text-primary font-mono-data-sm text-xs px-2.5 py-1.5 rounded-lg border border-border-hairline focus:outline-none focus:border-primary-container cursor-pointer"
            >
              {devices.map((d) => (
                <option key={d.id} value={d.id} className="bg-surface-raised text-on-surface">
                  {d.id} - {d.tipus} ({d.estat})
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* CAPÇALERA DE L'EQUIP */}
      <div className="bg-surface-raised rounded-xl p-space-sm sm:p-space-md flex flex-col gap-space-sm border border-border-hairline shadow-sm">
        <div className="flex items-start justify-between gap-space-xs">
          <div className="flex items-center gap-space-xs min-w-0">
            <div className="w-12 h-12 rounded-lg bg-surface-overlay flex items-center justify-center flex-shrink-0 text-primary-container border border-border-hairline">
              <span className="material-symbols-outlined text-[26px]">
                {getDeviceIcon(device.tipus)}
              </span>
            </div>
            <div className="flex flex-col min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="font-headline-lg text-xl sm:text-2xl text-text-primary font-bold">
                  {device.id}
                </h1>
                <span className={`border px-2 py-0.5 rounded-full font-label-caps text-label-caps text-[11px] ${badgeClass}`}>
                  {device.estat}
                </span>
              </div>
              <span className="font-body-md text-text-muted truncate">
                {device.model || `${device.tipus} - Casal REBOOT`}
              </span>
            </div>
          </div>

          <div className="text-right hidden sm:flex flex-col items-end">
            <span className="font-label-caps text-label-caps text-text-muted text-[10px]">
              CATEGORIA
            </span>
            <span className="font-mono-data-sm text-text-primary">
              {device.tipus}
            </span>
          </div>
        </div>

        {/* ESPECIFICACIONS TÈCNIQUES DE L'EQUIP */}
        <div className="flex flex-col gap-1.5 mt-1">
          <span className="font-label-caps text-label-caps text-text-muted text-[10px] uppercase">
            ESPECIFICACIONS TÈCNIQUES DE L'EQUIP
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 bg-surface-base/80 p-3 rounded-lg border border-border-hairline">
            <div className="flex items-center gap-2 min-w-0">
              <span className="material-symbols-outlined text-[16px] text-text-dim flex-shrink-0">
                memory
              </span>
              <div className="flex flex-col min-w-0">
                <span className="font-label-caps text-[10px] text-text-muted leading-tight">Processador (CPU)</span>
                <span className="font-mono-data-sm text-sm text-on-surface truncate">{specs.cpu || '—'}</span>
              </div>
            </div>
            <div className="flex items-center gap-2 min-w-0">
              <span className="material-symbols-outlined text-[16px] text-text-dim flex-shrink-0">
                videogame_asset
              </span>
              <div className="flex flex-col min-w-0">
                <span className="font-label-caps text-[10px] text-text-muted leading-tight">Targeta gràfica (GPU)</span>
                <span className="font-mono-data-sm text-sm text-on-surface truncate">{specs.gpu || '—'}</span>
              </div>
            </div>
            <div className="flex items-center gap-2 min-w-0">
              <span className="material-symbols-outlined text-[16px] text-text-dim flex-shrink-0">
                storage
              </span>
              <div className="flex flex-col min-w-0">
                <span className="font-label-caps text-[10px] text-text-muted leading-tight">Memòria RAM</span>
                <span className="font-mono-data-sm text-sm text-on-surface truncate">{specs.ram || '—'}</span>
              </div>
            </div>
            <div className="flex items-center gap-2 min-w-0">
              <span className="material-symbols-outlined text-[16px] text-text-dim flex-shrink-0">
                hard_drive
              </span>
              <div className="flex flex-col min-w-0">
                <span className="font-label-caps text-[10px] text-text-muted leading-tight">Emmagatzematge (Disc)</span>
                <span className="font-mono-data-sm text-sm text-on-surface truncate">{specs.disc || '—'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* RESULTAT DE L'ÚLTIMA PROVA I ACCIÓ PER APLICAR EL RESULTAT */}
        {latestTest && (
          <div className="mt-2 pt-3 border-t border-border-hairline flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-surface-base/60 p-3 rounded-lg">
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className={`material-symbols-outlined text-[24px] flex-shrink-0 ${
                  latestTest.result === 'Apte' ? 'text-primary-container' : 'text-error'
                }`}
              >
                {latestTest.result === 'Apte' ? 'check_circle' : 'warning'}
              </span>
              <div className="flex flex-col min-w-0">
                <span className="font-label-caps text-[10px] text-text-muted uppercase">
                  RESULTAT DE L'ÚLTIMA PROVA (#{latestTest.test})
                </span>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-headline-sm text-sm text-text-primary font-bold">
                    Resultat: {latestTest.result}
                  </span>
                  <span className="font-mono-data-sm text-[11px] text-text-dim">
                    (Estat actual de l'equip: {device.estat})
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onApplyResult && onApplyResult(latestTest.result)}
              disabled={device.estat === latestTest.result}
              className={`px-3.5 py-2 rounded-lg font-headline-sm text-xs font-bold transition-all flex items-center justify-center gap-1.5 whitespace-nowrap ${
                device.estat === latestTest.result
                  ? 'bg-surface-overlay text-text-dim border border-border-hairline cursor-not-allowed opacity-50'
                  : 'bg-primary-container text-on-primary-container hover:brightness-105 active:scale-95 cursor-pointer shadow-md'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">
                {device.estat === latestTest.result ? 'check' : 'sync'}
              </span>
              <span>Aplica el resultat</span>
            </button>
          </div>
        )}
      </div>

      {/* SECCIÓ DE PROVES DEL BANC REBOOT */}
      <div className="flex flex-col gap-space-sm mt-2">
        <div className="flex items-center justify-between border-b border-border-hairline pb-2">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary-container text-[20px]">
              biotech
            </span>
            <h2 className="font-headline-sm text-headline-sm text-text-primary text-base">
              Proves del banc de treball REBOOT
            </h2>
          </div>
          <span className="font-mono-data-sm text-xs text-text-muted">
            {deviceTests.length === 1 ? '1 prova trobada' : `${deviceTests.length} proves trobades`}
          </span>
        </div>

        {/* COMPROVACIÓ D'EXISTÈNCIA DE PROVES */}
        {deviceTests.length === 0 ? (
          <div className="bg-surface-raised rounded-xl p-8 text-center text-text-muted border border-border-hairline shadow-sm">
            <span className="material-symbols-outlined text-[36px] text-text-dim mb-2">
              assignment_late
            </span>
            <p className="font-headline-sm text-base text-text-primary mb-1">
              Encara no té proves
            </p>
            <p className="font-body-md text-xs text-text-muted">
              Aquest dispositiu no disposa de cap registre al banc de proves REBOOT.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {deviceTests.map((t, index) => {
              const testApte = t.result === 'Apte';
              const resultBadgeClass = testApte
                ? 'bg-primary-container/15 text-primary-container border-primary-container/40'
                : 'bg-error-container/20 text-error border-error/40';

              return (
                <div
                  key={t.test ?? index}
                  data-test-id={t.test}
                  data-device-id={t.deviceId}
                  className="bg-surface-raised rounded-xl p-space-sm sm:p-space-md flex flex-col gap-3 border border-border-hairline shadow-sm hover:border-border-active transition-all"
                >
                  {/* Capçalera de la Prova */}
                  <div className="flex items-center justify-between flex-wrap gap-2 border-b border-border-hairline pb-2.5">
                    <div className="flex items-center gap-2">
                      <span className="w-7 h-7 rounded-md bg-surface-overlay flex items-center justify-center font-mono-data-sm text-xs font-bold text-primary-container border border-border-hairline">
                        #{t.test}
                      </span>
                      <span className="font-headline-sm text-sm text-text-primary font-bold">
                        Número de prova: {t.test}
                      </span>
                      {index === 0 && (
                        <span className="bg-primary-container/10 text-primary-container font-label-caps text-[9px] px-1.5 py-0.5 rounded uppercase">
                          MÉS RECENT
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="font-mono-data-sm text-xs text-text-muted">
                        Banc: {t.bench || 'REBOOT'}
                      </span>
                      <span className={`border px-2.5 py-0.5 rounded-full font-label-caps text-label-caps text-xs font-bold ${resultBadgeClass}`}>
                        Resultat: {t.result}
                      </span>
                    </div>
                  </div>

                  {/* Mètriques de la Prova: Temperatura màxima i Bateria */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {/* Temperatura Màxima */}
                    <div className="bg-surface-base/80 p-3 rounded-lg border border-border-hairline flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-[20px] text-secondary">
                          device_thermostat
                        </span>
                        <div className="flex flex-col">
                          <span className="font-label-caps text-[10px] text-text-muted">TEMPERATURA MÀXIMA</span>
                          <span className="font-mono-data-lg text-base text-text-primary font-bold">
                            {t.maxTempC !== undefined ? `${t.maxTempC} °C` : '—'}
                          </span>
                        </div>
                      </div>
                      <span className="font-mono-data-sm text-[11px] text-text-dim">
                        Temperatura màxima
                      </span>
                    </div>

                    {/* Bateria */}
                    <div className="bg-surface-base/80 p-3 rounded-lg border border-border-hairline flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-[20px] text-primary-container">
                          battery_charging_full
                        </span>
                        <div className="flex flex-col">
                          <span className="font-label-caps text-[10px] text-text-muted">NIVELL DE BATERIA</span>
                          <span className="font-mono-data-lg text-base text-text-primary font-bold">
                            {t.batteryPct !== undefined ? `${t.batteryPct}%` : '—'}
                          </span>
                        </div>
                      </div>
                      <span className="font-mono-data-sm text-[11px] text-text-dim">
                        Bateria
                      </span>
                    </div>
                  </div>

                  {/* Motius (Reasons) */}
                  <div className="bg-surface-base/60 p-2.5 rounded-lg border border-border-hairline flex flex-col gap-1.5">
                    <span className="font-label-caps text-[10px] text-text-muted uppercase">
                      Motius:
                    </span>
                    {t.reasons && t.reasons.length > 0 ? (
                      <div className="flex items-center gap-2 flex-wrap">
                        {t.reasons.map((motiu, mIdx) => (
                          <span
                            key={mIdx}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-mono-data-sm bg-error-container/20 text-error border border-error/30"
                          >
                            <span className="material-symbols-outlined text-[14px]">warning</span>
                            <span>{motiu}</span>
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="font-body-md text-xs text-text-muted italic">
                        Cap (Sense incidències reportades)
                      </span>
                    )}
                  </div>

                  {/* Seqüència de temperatures mesurades */}
                  {Array.isArray(t.tempC) && t.tempC.length > 0 && (
                    <div className="flex items-center justify-between text-[11px] font-mono-data-sm text-text-dim pt-1 border-t border-border-hairline/60">
                      <span>Lectures del cicle tèrmic:</span>
                      <span>{t.tempC.map((val) => `${val}°C`).join(' → ')}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* SECCIÓ SUGGERIMENT IA */}
      <AiSuggestion
        key={device.id}
        device={device}
        tests={deviceTests}
        onSaveDecision={onSaveDecision}
      />

      {/* BOTÓ INFERIOR PER TORNAR */}
      <div className="flex items-center justify-center pt-2">
        <button
          type="button"
          onClick={onTornar}
          className="inline-flex items-center gap-2 bg-surface-overlay hover:bg-surface-container text-text-primary hover:text-primary-container px-4 py-2.5 rounded-lg border border-border-hairline transition-all font-headline-sm text-sm font-bold active:scale-95"
        >
          <span className="material-symbols-outlined text-[18px]">arrow_back</span>
          <span>Tornar a l'inventari</span>
        </button>
      </div>
    </div>
  );
}
