// Számlafeldolgozás Claude-dal. A kulcs (ANTHROPIC_API_KEY, secret) csak a szerveren van;
// a végpontot a functions/_middleware.js jelszavas kapuja védi.

const MODEL = 'claude-opus-5-5';
const MAX_BYTES = 30 * 1024 * 1024; // az Anthropic kérés-limitje 32 MB
const MIME_OK = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];

const SYSTEM = `Te egy precíz magyar adójogi és számlaellenőrző szakértő vagy.
Elemezd a számlát a Cinext Kft. (Adószám: 25591451-2-42, 1082 Budapest, Futó utca 47-53. VII. em.) szempontjából (cinextRole: "issuer" | "recipient" | "none") és a magyar Áfa tv. 55. § / 58. § szabályai szerint. Ha bármely adat nem szerepel a számlán, hagyj üres stringet (""). A dátumokat ISO (ÉÉÉÉ-HH-NN) formátumban add meg.`;

const str = { type: 'string' };
const party = {
  type: 'object',
  properties: { name: str, address: str, taxNumber: str, representative: str, contact: str },
  required: ['name', 'address', 'taxNumber', 'representative', 'contact'],
  additionalProperties: false,
};
const props = {
  cinextRole: { type: 'string', enum: ['issuer', 'recipient', 'none'] },
  cinextRoleExplanation: str,
  issuer: party,
  recipient: party,
  invoiceNumber: str, orderId: str, paymentMethod: str,
  invoiceDate: str, performanceDate: str, dueDate: str,
  billingPeriodStart: str, billingPeriodEnd: str,
  performanceType: { type: 'string', enum: ['one_time', 'continuous'] },
  performanceTypeLabel: str, performanceTypeReason: str,
  isPerformanceValid: { type: 'boolean' },
  validationSeverity: { type: 'string', enum: ['ok', 'warning', 'error'] },
  validationIssues: { type: 'array', items: str },
  recommendedPerformanceDate: str, partnerCorrectionDraft: str,
  items: {
    type: 'array',
    items: {
      type: 'object',
      properties: { description: str, quantity: { type: 'number' }, unit: str, unitPriceNet: { type: 'number' }, vatRate: { type: 'number', description: 'ÁFA-kulcs törtként: 27% = 0.27, 5% = 0.05, 0% = 0' } },
      required: ['description', 'quantity', 'unit', 'unitPriceNet', 'vatRate'],
      additionalProperties: false,
    },
  },
};
const SCHEMA = { type: 'object', properties: props, required: Object.keys(props), additionalProperties: false };

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

export async function onRequestPost({ request, env }) {
  if (!env.ANTHROPIC_API_KEY) return json({ error: 'Az ANTHROPIC_API_KEY nincs beállítva a szerveren.' }, 503);

  let body;
  try { body = await request.json(); } catch { return json({ error: 'Érvénytelen kérés.' }, 400); }
  const { data, mimeType } = body || {};
  if (typeof data !== 'string' || !MIME_OK.includes(mimeType)) return json({ error: 'Nem támogatott fájltípus.' }, 400);
  if (data.length * 0.75 > MAX_BYTES) return json({ error: 'A fájl túl nagy.' }, 413);

  const block = mimeType === 'application/pdf'
    ? { type: 'document', source: { type: 'base64', media_type: mimeType, data } }
    : { type: 'image', source: { type: 'base64', media_type: mimeType, data } };

  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'x-api-key': env.ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01',
      'anthropic-beta': 'server-side-fallback-2026-07-01',
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 16000,
      fallbacks: 'default',
      system: SYSTEM,
      output_config: { effort: 'low', format: { type: 'json_schema', schema: SCHEMA } },
      messages: [{ role: 'user', content: [block, { type: 'text', text: 'Elemezd a csatolt számlát!' }] }],
    }),
  });

  if (!res.ok) {
    const detail = (await res.text()).slice(0, 400);
    console.error('Anthropic hiba', res.status, detail);
    return json({ error: `Az AI szolgáltatás hibát adott (${res.status}): ${detail}` }, 502);
  }
  const msg = await res.json();
  if (msg.stop_reason === 'refusal' || msg.stop_reason === 'max_tokens') return json({ error: `Az AI nem tudta feldolgozni (${msg.stop_reason}).` }, 422);
  const text = (msg.content || []).find((b) => b.type === 'text')?.text;
  try {
    const out = JSON.parse(text);
    // Biztonsági háló: a 27 / 27% értéket tört formára (0.27) alakítjuk.
    for (const it of out.items || []) if (it.vatRate > 1) it.vatRate = it.vatRate / 100;
    return json(out);
  } catch { return json({ error: 'Érvénytelen AI válasz.' }, 502); }
}
