import 'dotenv/config';
import { createHash, timingSafeEqual } from 'node:crypto';
import express, { type ErrorRequestHandler, type RequestHandler } from 'express';
import cors from 'cors';
import { LEAD_STATUSES, type LeadInput, type LeadStatus } from './models/Lead.js';
import {
  createLead,
  deleteLead,
  initLeadStorage,
  listLeads,
  updateLeadStatus,
} from './services/leadStorage.js';

const app = express();
const PORT = Number(process.env.PORT) || 5000;

// Demo default only. Set a strong ADMIN_KEY in .env before going live.
const ADMIN_KEY = process.env.ADMIN_KEY?.trim() || 'marom2026';
if (!process.env.ADMIN_KEY?.trim()) {
  console.warn('[admin] WARNING: ADMIN_KEY not set, using the demo key. Set ADMIN_KEY in .env before going live.');
}

const sha256 = (value: string) => createHash('sha256').update(value).digest();
const ADMIN_KEY_HASH = sha256(ADMIN_KEY);

/** Allows the request only with the correct x-admin-key header. */
const requireAdmin: RequestHandler = (req, res, next) => {
  const provided = req.get('x-admin-key') ?? '';
  // Compare hashes in constant time, so response timing doesn't reveal the key
  if (!provided || !timingSafeEqual(sha256(provided), ADMIN_KEY_HASH)) {
    res.status(401).json({ error: 'קוד גישה שגוי' });
    return;
  }
  next();
};

const isLeadStatus = (value: unknown): value is LeadStatus =>
  typeof value === 'string' && (LEAD_STATUSES as readonly string[]).includes(value);

// Which frontends may call the API: CLIENT_URL, comma-separated for several
// (e.g. "https://marom-nadlan.co.il,http://localhost:5173"). Unset = any origin.
const allowedOrigins = (process.env.CLIENT_URL || '*')
  .split(',')
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean);
app.use(cors({ origin: allowedOrigins.includes('*') ? '*' : allowedOrigins }));
console.log(`[cors] Allowed origins: ${allowedOrigins.join(', ')}`);
app.use(express.json({ limit: '20kb' }));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', message: 'Marom Real Estate API is running' });
});

// Hebrew label and max length per field; required fields must also be non-empty
const FIELDS: Record<keyof LeadInput, { label: string; required: boolean; max: number }> = {
  fullName: { label: 'שם מלא', required: true, max: 100 },
  phone: { label: 'טלפון', required: true, max: 30 },
  email: { label: 'אימייל', required: false, max: 200 },
  project: { label: 'פרויקט', required: false, max: 200 },
  topic: { label: 'נושא הפנייה', required: false, max: 100 },
  message: { label: 'הודעה', required: true, max: 5000 },
};

app.post('/api/contact', async (req, res, next) => {
  const body: Record<string, unknown> = req.body && typeof req.body === 'object' ? req.body : {};
  const input: Partial<LeadInput> = {};
  const fieldErrors: Partial<Record<keyof LeadInput, string>> = {};

  for (const field of Object.keys(FIELDS) as (keyof LeadInput)[]) {
    const { label, required, max } = FIELDS[field];
    const raw = body[field];
    const value = typeof raw === 'string' ? raw.trim() : '';
    if (!value) {
      if (required) fieldErrors[field] = `השדה "${label}" הוא שדה חובה`;
    } else if (value.length > max) {
      fieldErrors[field] = `השדה "${label}" ארוך מדי`;
    } else {
      input[field] = value;
    }
  }

  if (Object.keys(fieldErrors).length > 0) {
    res.status(400).json({ error: 'חלק מהשדות חסרים או אינם תקינים', fields: fieldErrors });
    return;
  }

  try {
    const lead = await createLead(input as LeadInput);
    console.log(`[leads] New lead ${lead.id}`);
    res.status(201).json(lead);
  } catch (error) {
    next(error);
  }
});

// ---------- Admin (CRM) routes: require x-admin-key ----------

app.get('/api/leads', requireAdmin, async (_req, res, next) => {
  try {
    res.json(await listLeads());
  } catch (error) {
    next(error);
  }
});

app.patch('/api/leads/:id', requireAdmin, async (req, res, next) => {
  const status: unknown = req.body?.status;
  if (!isLeadStatus(status)) {
    res.status(400).json({ error: `סטטוס לא תקין. ערכים אפשריים: ${LEAD_STATUSES.join(', ')}` });
    return;
  }
  try {
    const lead = await updateLeadStatus(String(req.params.id), status);
    if (!lead) {
      res.status(404).json({ error: 'הפנייה לא נמצאה' });
      return;
    }
    res.json(lead);
  } catch (error) {
    next(error);
  }
});

app.delete('/api/leads/:id', requireAdmin, async (req, res, next) => {
  try {
    if (!(await deleteLead(String(req.params.id)))) {
      res.status(404).json({ error: 'הפנייה לא נמצאה' });
      return;
    }
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// JSON errors instead of Express's default HTML error page
const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error?.type === 'entity.parse.failed') {
    res.status(400).json({ error: 'Invalid JSON body' });
    return;
  }
  if (error?.type === 'entity.too.large') {
    res.status(413).json({ error: 'Request body too large' });
    return;
  }
  console.error('[server] Unhandled error:', error);
  res.status(500).json({ error: 'Internal server error' });
};
app.use(errorHandler);

await initLeadStorage();

app.listen(PORT, () => {
  console.log(`Marom Real Estate API listening on http://localhost:${PORT}`);
});
