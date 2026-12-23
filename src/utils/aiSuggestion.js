export const AI_DESTINATIONS = [
  'Reutilitzar',
  'Reparar',
  'Aprofitar peces',
  'Reciclar',
  'Cal revisar-ho',
];

export const FALLBACK_DESTINATION = 'Cal revisar-ho';
export const AI_REQUEST_TIMEOUT_MS = 90_000;
export const AI_ENDPOINT = '/ia/chat/completions';
export const AI_LOG_STORAGE_KEY = 'reboot-ai-log';

export function getDestinationBadgeClass(destination) {
  switch (destination) {
    case 'Reutilitzar':
      return 'bg-primary-container/15 text-primary-container border-primary-container/40';
    case 'Reparar':
      return 'bg-secondary/15 text-secondary border-secondary/40';
    case 'Aprofitar peces':
      return 'bg-secondary-container/30 text-secondary-fixed border-secondary-container/60';
    case 'Reciclar':
      return 'bg-error-container/20 text-error border-error/40';
    case 'Cal revisar-ho':
    default:
      return 'bg-surface-overlay text-on-surface-variant border-border-active';
  }
}

export function loadAiDecisionLog() {
  try {
    const raw = localStorage.getItem(AI_LOG_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error('Error reading AI decision log from localStorage:', err);
    return [];
  }
}

export function saveAiDecisionLog(entries) {
  try {
    localStorage.setItem(AI_LOG_STORAGE_KEY, JSON.stringify(entries));
  } catch (err) {
    console.error('Error saving AI decision log to localStorage:', err);
  }
}

const normalizeText = (value) =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();

const NORMALIZED_DESTINATIONS = AI_DESTINATIONS.map((label) => ({
  label,
  normalized: normalizeText(label),
}));

const stripFormatting = (text) =>
  text
    .replace(/^[>\-*\s\d.)]+/, '')
    .replace(/^\*+|\*+$/g, '')
    .replace(/^`+|`+$/g, '')
    .replace(/^[«"']+|[»"'.!;:,]+$/g, '')
    .trim();

const matchDestination = (rawValue) => {
  const cleaned = stripFormatting(rawValue);
  const normalized = normalizeText(cleaned);

  if (!normalized) return null;

  const exactMatch = NORMALIZED_DESTINATIONS.find((item) => item.normalized === normalized);
  if (exactMatch) return exactMatch.label;

  const prefixMatch = NORMALIZED_DESTINATIONS.find((item) =>
    normalized.startsWith(item.normalized)
  );
  if (prefixMatch) {
    const rest = normalized.slice(prefixMatch.normalized.length);
    if (!rest || /^[\s.,;:!?()[\]{}\-–—/]/.test(rest)) {
      return prefixMatch.label;
    }
  }

  return null;
};

const extractFieldValue = (line, fieldPattern) => {
  const cleanedLine = line
    .trim()
    .replace(/^[>\-*•\s]+/, '')
    .replace(/\*\*/g, '')
    .replace(/__/g, '');

  const match = cleanedLine.match(fieldPattern);
  return match ? match[1].trim() : null;
};

export function buildAiPrompt(device, tests = []) {
  const deviceId = String(device?.id ?? '').trim() || 'Sense ID';
  const deviceType = String(device?.tipus ?? '').trim() || 'No especificat';

  const sanitizedTests = (Array.isArray(tests) ? tests : []).map((entry) => {
    const reasonsList =
      Array.isArray(entry.reasons) && entry.reasons.length > 0
        ? entry.reasons.join(', ')
        : 'Cap';

    return [
      `Prova #${entry.test ?? '?'}`,
      `maxTempC=${entry.maxTempC ?? 'N/D'} °C`,
      `batteryPct=${entry.batteryPct ?? 'N/D'} %`,
      `result=${entry.result ?? 'N/D'}`,
      `reasons=${reasonsList}`,
    ].join(' | ');
  });

  const testsBlock =
    sanitizedTests.length > 0
      ? sanitizedTests.map((line) => `- ${line}`).join('\n')
      : '- Cap prova registrada al banc.';

  return [
    "Ets un assistent tècnic de reutilització d'equips informàtics (REBOOT).",
    'Analitza només les dades següents del dispositiu i proposa una única destinació.',
    '',
    'Dades del dispositiu:',
    `- ID: ${deviceId}`,
    `- Tipus: ${deviceType}`,
    '',
    'Proves del banc (ordenades de la més recent a la més antiga):',
    testsBlock,
    '',
    'Regla del banc de proves:',
    '- Un equip és «Apte» si la temperatura màxima ≤ 60 °C i la bateria ≥ 80 %.',
    '- La prova més recent és la que compta més.',
    '- La decisió final sempre la pren un tècnic; tu només fas un suggeriment.',
    '',
    `Destinacions possibles (tria'n exactament una): ${AI_DESTINATIONS.join(', ')}.`,
    '',
    'Respon en català amb exactament dues línies, sense text addicional:',
    'Destinació: <una de les cinc destinacions>',
    'Motiu: <explicació breu basada en les proves>',
  ].join('\n');
}

export function parseAiResponse(rawText) {
  const text = typeof rawText === 'string' ? rawText : '';
  const lines = text.split(/\r?\n/);

  let destinationLineValue = null;
  let reasonLineValue = null;

  for (const line of lines) {
    if (destinationLineValue === null) {
      const value = extractFieldValue(line, /^destinaci[oó]\s*:\s*(.*)$/i);
      if (value !== null) {
        destinationLineValue = value;
        continue;
      }
    }

    if (reasonLineValue === null) {
      const value = extractFieldValue(line, /^motiu\s*:\s*(.*)$/i);
      if (value !== null) {
        reasonLineValue = value;
      }
    }
  }

  const matchedDestination =
    destinationLineValue !== null ? matchDestination(destinationLineValue) : null;
  const understood = matchedDestination !== null;

  return {
    destination: understood ? matchedDestination : FALLBACK_DESTINATION,
    reason: reasonLineValue || '',
    understood,
    rawText: text.trim(),
  };
}

const parseJsonBody = (rawBody) => {
  if (!rawBody || !rawBody.trim()) return null;
  try {
    const parsed = JSON.parse(rawBody);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
};

export function getHttpErrorMessage(status, rawBody) {
  if (status === 401) {
    return "Error 401: FreeLLMAPI no accepta la clau configurada al fitxer .env. Revisa-la o utilitza el mode manual.";
  }

  if (status === 429) {
    return "Error 429: S'han fet massa peticions seguides. Espera una estona i torna-ho a provar, o utilitza el mode manual.";
  }

  const jsonBody = parseJsonBody(rawBody);

  if ((status === 502 || status === 503) && jsonBody) {
    return `Error ${status}: Tots els proveïdors gratuïts han fallat o han arribat al seu límit. Torna-ho a provar més tard o utilitza el mode manual.`;
  }

  if (!jsonBody) {
    return `Error ${status} sense resposta JSON: sembla que FreeLLMAPI no està en marxa al port 3001. Comprova el servei o utilitza el mode manual.`;
  }

  return `Error ${status} en consultar la IA. Torna-ho a provar o utilitza el mode manual.`;
}

export async function requestAiSuggestion(prompt, externalSignal) {
  const controller = new AbortController();
  let didTimeout = false;

  const handleExternalAbort = () => {
    controller.abort();
  };

  if (externalSignal) {
    if (externalSignal.aborted) {
      const abortError = new Error('Petició cancel·lada.');
      abortError.name = 'AbortError';
      throw abortError;
    }
    externalSignal.addEventListener('abort', handleExternalAbort, { once: true });
  }

  const timeoutId = setTimeout(() => {
    didTimeout = true;
    controller.abort();
  }, AI_REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(AI_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'auto',
        messages: [{ role: 'user', content: prompt }],
      }),
      signal: controller.signal,
    });

    const rawBody = await response.text();

    if (!response.ok) {
      throw new Error(getHttpErrorMessage(response.status, rawBody));
    }

    const data = parseJsonBody(rawBody);
    if (!data) {
      throw new Error(
        "La resposta del servidor no és un JSON vàlid: sembla que FreeLLMAPI no està en marxa al port 3001. Comprova el servei o utilitza el mode manual."
      );
    }

    const content = data?.choices?.[0]?.message?.content;
    const providerHeader = response.headers.get('X-Routed-Via');

    return {
      content: typeof content === 'string' ? content : '',
      provider: providerHeader && providerHeader.trim() ? providerHeader.trim() : 'No indicat',
    };
  } catch (err) {
    if (didTimeout) {
      throw new Error(
        "Temps d'espera exhaurit (90 segons): el proveïdor d'IA no ha respost a temps. Torna-ho a provar o utilitza el mode manual.",
        { cause: err }
      );
    }

    if (err?.name === 'AbortError') {
      throw err;
    }

    if (err instanceof TypeError) {
      throw new Error(
        "No hi ha connexió amb el servidor. Comprova la xarxa i torna-ho a provar, o utilitza el mode manual.",
        { cause: err }
      );
    }

    throw err instanceof Error
      ? err
      : new Error("S'ha produït un error inesperat en consultar la IA. Utilitza el mode manual.");
  } finally {
    clearTimeout(timeoutId);
    if (externalSignal) {
      externalSignal.removeEventListener('abort', handleExternalAbort);
    }
  }
}
