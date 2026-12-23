import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AI_DESTINATIONS,
  buildAiPrompt,
  getDestinationBadgeClass,
  parseAiResponse,
  requestAiSuggestion,
} from '../utils/aiSuggestion';

export default function AiSuggestion({ device, tests = [], onSaveDecision }) {
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [suggestion, setSuggestion] = useState(null);
  const [isManualOpen, setIsManualOpen] = useState(false);
  const [manualAnswer, setManualAnswer] = useState('');
  const [copyStatus, setCopyStatus] = useState('');

  const [selectedDestination, setSelectedDestination] = useState('');
  const [changeNote, setChangeNote] = useState('');
  const [decisionError, setDecisionError] = useState('');
  const [savedDecision, setSavedDecision] = useState(null);

  const abortControllerRef = useRef(null);
  const promptTextareaRef = useRef(null);
  const copyFeedbackTimerRef = useRef(null);

  const prompt = useMemo(() => buildAiPrompt(device, tests), [device, tests]);

  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      if (copyFeedbackTimerRef.current) {
        clearTimeout(copyFeedbackTimerRef.current);
      }
    };
  }, []);

  const showTemporaryCopyStatus = (message) => {
    setCopyStatus(message);
    if (copyFeedbackTimerRef.current) {
      clearTimeout(copyFeedbackTimerRef.current);
    }
    copyFeedbackTimerRef.current = setTimeout(() => {
      setCopyStatus('');
    }, 3000);
  };

  const resetDecisionForm = () => {
    setSelectedDestination('');
    setChangeNote('');
    setDecisionError('');
    setSavedDecision(null);
  };

  const handleRequestSuggestion = async () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;

    setIsLoading(true);
    setErrorMessage('');
    setSuggestion(null);
    resetDecisionForm();

    try {
      const { content, provider } = await requestAiSuggestion(prompt, controller.signal);
      if (controller.signal.aborted) return;

      const parsed = parseAiResponse(content);
      setSuggestion({
        ...parsed,
        provider,
        mode: 'connectat',
      });
    } catch (err) {
      if (err?.name === 'AbortError' || controller.signal.aborted) return;
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "S'ha produït un error en consultar la IA. Utilitza el mode manual."
      );
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
        setIsLoading(false);
      }
    }
  };

  const handleCopyPrompt = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(prompt);
        showTemporaryCopyStatus('Prompt copiat al porta-retalls.');
        return;
      }
    } catch {
      // Fallback amb selecció del textarea
    }

    try {
      const textarea = promptTextareaRef.current;
      if (textarea) {
        textarea.focus();
        textarea.select();
        const copied = document.execCommand('copy');
        if (copied) {
          showTemporaryCopyStatus('Prompt copiat al porta-retalls.');
          return;
        }
      }
    } catch {
      // Mostrem missatge manual si falla també el fallback
    }

    showTemporaryCopyStatus("No s'ha pogut copiar automàticament. Selecciona el text i copia'l manualment.");
  };

  const handleReadManualAnswer = () => {
    const parsed = parseAiResponse(manualAnswer);
    setErrorMessage('');
    resetDecisionForm();
    setSuggestion({
      ...parsed,
      provider: 'Mode manual',
      mode: 'manual',
    });
  };

  const otherDestinations = useMemo(() => {
    if (!suggestion) return [];
    return AI_DESTINATIONS.filter((dest) => dest !== suggestion.destination);
  }, [suggestion]);

  const recordDecision = (decision, accepted, note) => {
    if (!suggestion) return;
    const entry = {
      date: new Date().toISOString(),
      deviceId: device?.id ?? '',
      mode: suggestion.mode,
      provider: suggestion.provider,
      suggestion: suggestion.destination,
      reason: suggestion.reason,
      decision,
      accepted,
      note,
    };

    if (onSaveDecision) {
      onSaveDecision(entry);
    }

    setDecisionError('');
    setSavedDecision(entry);
    setSelectedDestination('');
    setChangeNote('');
  };

  const handleAcceptDecision = () => {
    if (!suggestion) return;
    recordDecision(suggestion.destination, true, '');
  };

  const handleChangeDecision = () => {
    if (!suggestion) return;
    const trimmedNote = changeNote.trim();

    if (!selectedDestination && !trimmedNote) {
      setDecisionError('Cal triar una destinació i explicar per què la canvieu.');
      return;
    }

    if (!selectedDestination) {
      setDecisionError('Cal triar una nova destinació a «Canvia a…».');
      return;
    }

    if (!trimmedNote) {
      setDecisionError('Cal indicar el motiu al camp «Per què el canvieu».');
      return;
    }

    recordDecision(selectedDestination, false, trimmedNote);
  };

  return (
    <section
      className="flex flex-col gap-space-sm mt-2"
      aria-labelledby="ai-suggestion-title"
    >
      <div className="flex items-center justify-between border-b border-border-hairline pb-2">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-primary-container text-[20px]">
            auto_awesome
          </span>
          <h2
            id="ai-suggestion-title"
            className="font-headline-sm text-headline-sm text-text-primary text-base"
          >
            Suggeriment IA
          </h2>
        </div>
        <span className="font-mono-data-sm text-[11px] text-text-muted">
          Només orientatiu
        </span>
      </div>

      <div className="bg-surface-raised rounded-xl p-space-sm sm:p-space-md flex flex-col gap-3 border border-border-hairline shadow-sm">
        <p className="font-body-md text-xs text-text-muted">
          La IA només fa un suggeriment a partir de l&apos;ID, el tipus i les proves del banc
          d&apos;aquest equip (mai dades personals). La destinació només es desa quan el tècnic
          accepta o canvia la proposta.
        </p>

        {/* Botons principals */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleRequestSuggestion}
            disabled={isLoading}
            className={`px-3.5 py-2 rounded-lg font-headline-sm text-xs font-bold transition-all inline-flex items-center gap-1.5 ${
              isLoading
                ? 'bg-surface-overlay text-text-muted border border-border-hairline cursor-wait opacity-80'
                : 'bg-primary-container text-on-primary-container hover:brightness-105 active:scale-95 cursor-pointer shadow-md'
            }`}
          >
            <span
              className={`material-symbols-outlined text-[16px] ${
                isLoading ? 'animate-spin' : ''
              }`}
            >
              {isLoading ? 'progress_activity' : 'bolt'}
            </span>
            <span>{isLoading ? 'Consultant la IA...' : 'Demana suggeriment'}</span>
          </button>

          <button
            type="button"
            onClick={() => setIsManualOpen((prev) => !prev)}
            aria-expanded={isManualOpen}
            className="px-3.5 py-2 rounded-lg font-headline-sm text-xs font-bold transition-all inline-flex items-center gap-1.5 bg-surface-overlay text-text-primary hover:text-primary-container border border-border-hairline cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]">
              {isManualOpen ? 'expand_less' : 'content_paste'}
            </span>
            <span>Mode manual</span>
          </button>
        </div>

        {/* Missatge d'error */}
        {errorMessage && (
          <div
            role="alert"
            className="flex flex-col gap-2 p-3 bg-error-container/20 border border-error/40 rounded-lg text-error font-body-md text-xs"
          >
            <div className="flex items-start gap-2">
              <span className="material-symbols-outlined text-[18px] flex-shrink-0">
                error
              </span>
              <span>{errorMessage}</span>
            </div>
            {!isManualOpen && (
              <div className="pl-6">
                <button
                  type="button"
                  onClick={() => setIsManualOpen(true)}
                  className="underline font-bold hover:text-text-primary cursor-pointer"
                >
                  Obre el mode manual
                </button>
              </div>
            )}
          </div>
        )}

        {/* Resultat del suggeriment */}
        {suggestion && (
          <div className="bg-surface-base/80 border border-border-active rounded-lg p-3 flex flex-col gap-2.5">
            {!suggestion.understood && (
              <div
                role="alert"
                className="flex items-start gap-2 p-2.5 rounded-md bg-secondary-container/25 border border-secondary/40 text-secondary-fixed text-xs font-body-md"
              >
                <span className="material-symbols-outlined text-[18px] flex-shrink-0">
                  warning
                </span>
                <span>
                  No s&apos;ha entès la resposta perquè no inclou cap de les cinc destinacions
                  vàlides a la línia «Destinació:». Es mostra «Cal revisar-ho».
                </span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-label-caps text-[10px] text-text-muted uppercase">
                  Destinació:
                </span>
                <span
                  className={`border px-2.5 py-0.5 rounded-full font-label-caps text-xs font-bold ${getDestinationBadgeClass(
                    suggestion.destination
                  )}`}
                >
                  {suggestion.destination}
                </span>
              </div>

              <div className="flex items-center gap-1.5 text-text-muted font-mono-data-sm text-[11px]">
                <span className="material-symbols-outlined text-[14px]">router</span>
                <span>Proveïdor: {suggestion.provider}</span>
              </div>
            </div>

            <div className="flex flex-col gap-1 border-t border-border-hairline/60 pt-2">
              <span className="font-label-caps text-[10px] text-text-muted uppercase">
                Motiu:
              </span>
              <p className="font-body-md text-xs text-on-surface">
                {suggestion.reason || 'No indicat a la resposta.'}
              </p>
            </div>

            {!suggestion.understood && suggestion.rawText && (
              <div className="flex flex-col gap-1 border-t border-border-hairline/60 pt-2">
                <span className="font-label-caps text-[10px] text-text-muted uppercase">
                  Resposta rebuda:
                </span>
                <pre className="font-mono-data-sm text-[11px] text-text-muted whitespace-pre-wrap break-words m-0 bg-surface-raised p-2 rounded border border-border-hairline">
                  {suggestion.rawText}
                </pre>
              </div>
            )}

            {/* Decisió humana */}
            <div className="flex flex-col gap-2.5 border-t border-border-hairline pt-3 mt-1">
              <span className="font-label-caps text-[10px] text-text-muted uppercase">
                Decisió del tècnic
              </span>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleAcceptDecision}
                  className="px-3.5 py-2 rounded-lg font-headline-sm text-xs font-bold transition-all inline-flex items-center gap-1.5 bg-primary-container text-on-primary-container hover:brightness-105 active:scale-95 cursor-pointer shadow-md"
                >
                  <span className="material-symbols-outlined text-[16px]">
                    check_circle
                  </span>
                  <span>Accepta</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-end">
                <div className="flex flex-col gap-1 sm:col-span-4">
                  <label
                    htmlFor="ai-change-destination"
                    className="font-label-caps text-[10px] text-text-muted uppercase"
                  >
                    Canvia a…
                  </label>
                  <select
                    id="ai-change-destination"
                    value={selectedDestination}
                    onChange={(e) => {
                      setSelectedDestination(e.target.value);
                      if (decisionError) setDecisionError('');
                    }}
                    className="bg-surface-raised text-on-surface font-body-md text-xs px-2.5 py-2 rounded-lg border border-border-hairline focus:outline-none focus:border-primary-container cursor-pointer"
                  >
                    <option value="">-- Tria destinació --</option>
                    {otherDestinations.map((dest) => (
                      <option key={dest} value={dest} className="bg-surface-raised text-on-surface">
                        {dest}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1 sm:col-span-5">
                  <label
                    htmlFor="ai-change-note"
                    className="font-label-caps text-[10px] text-text-muted uppercase"
                  >
                    Per què el canvieu
                  </label>
                  <input
                    id="ai-change-note"
                    type="text"
                    value={changeNote}
                    onChange={(e) => {
                      setChangeNote(e.target.value);
                      if (decisionError) setDecisionError('');
                    }}
                    placeholder="Motiu del canvi..."
                    className="bg-surface-raised text-on-surface font-body-md text-xs px-2.5 py-2 rounded-lg border border-border-hairline placeholder-text-dim focus:outline-none focus:border-primary-container"
                  />
                </div>

                <div className="sm:col-span-3">
                  <button
                    type="button"
                    onClick={handleChangeDecision}
                    className="w-full px-3 py-2 rounded-lg font-headline-sm text-xs font-bold transition-all inline-flex items-center justify-center gap-1.5 bg-surface-overlay text-text-primary hover:text-primary-container border border-border-active cursor-pointer active:scale-95"
                  >
                    <span className="material-symbols-outlined text-[16px]">
                      swap_horiz
                    </span>
                    <span>Canvia</span>
                  </button>
                </div>
              </div>

              {decisionError && (
                <div
                  role="alert"
                  className="flex items-center gap-2 p-2.5 bg-error-container/20 border border-error/40 rounded-lg text-error font-body-md text-xs"
                >
                  <span className="material-symbols-outlined text-[16px] flex-shrink-0">
                    error
                  </span>
                  <span>{decisionError}</span>
                </div>
              )}

              {savedDecision && (
                <div
                  role="status"
                  className="flex items-center gap-2 p-2.5 bg-primary-container/15 border border-primary-container/40 rounded-lg text-primary-container font-body-md text-xs"
                >
                  <span className="material-symbols-outlined text-[16px] flex-shrink-0">
                    task_alt
                  </span>
                  <span>
                    Decisió desada per a {savedDecision.deviceId}:{' '}
                    <strong>{savedDecision.decision}</strong>{' '}
                    ({savedDecision.accepted ? 'acceptada' : 'canviada'}).
                  </span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Panell del mode manual */}
        {isManualOpen && (
          <div className="flex flex-col gap-3 pt-3 border-t border-border-hairline">
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <label
                  htmlFor="ai-manual-prompt"
                  className="font-label-caps text-[10px] text-text-muted uppercase"
                >
                  Prompt preparat (només lectura)
                </label>
                <div className="flex items-center gap-2">
                  {copyStatus && (
                    <span className="font-mono-data-sm text-[11px] text-primary-container">
                      {copyStatus}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={handleCopyPrompt}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-surface-overlay text-text-primary hover:text-primary-container border border-border-hairline font-headline-sm text-xs font-bold cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[15px]">
                      content_copy
                    </span>
                    <span>Copia el prompt</span>
                  </button>
                </div>
              </div>
              <textarea
                id="ai-manual-prompt"
                ref={promptTextareaRef}
                readOnly
                value={prompt}
                rows={8}
                className="w-full bg-surface-base text-on-surface font-mono-data-sm text-xs p-2.5 rounded-lg border border-border-hairline focus:outline-none focus:border-primary-container resize-y"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="ai-manual-response"
                className="font-label-caps text-[10px] text-text-muted uppercase"
              >
                Enganxa la resposta de Gemini o Copilot
              </label>
              <textarea
                id="ai-manual-response"
                value={manualAnswer}
                onChange={(e) => setManualAnswer(e.target.value)}
                rows={4}
                placeholder={'Destinació: Reutilitzar\nMotiu: ...'}
                className="w-full bg-surface-base text-on-surface font-mono-data-sm text-xs p-2.5 rounded-lg border border-border-hairline placeholder-text-dim focus:outline-none focus:border-primary-container resize-y"
              />
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleReadManualAnswer}
                  disabled={!manualAnswer.trim()}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg font-headline-sm text-xs font-bold transition-all ${
                    !manualAnswer.trim()
                      ? 'bg-surface-overlay text-text-dim border border-border-hairline cursor-not-allowed opacity-60'
                      : 'bg-primary-container text-on-primary-container hover:brightness-105 active:scale-95 cursor-pointer shadow-md'
                  }`}
                >
                  <span className="material-symbols-outlined text-[16px]">
                    fact_check
                  </span>
                  <span>Llegeix la resposta</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
