import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import { LeadModel, type Lead, type LeadInput, type LeadStatus } from '../models/Lead.js';

interface LeadStorage {
  readonly kind: 'mongodb' | 'file';
  create(input: LeadInput): Promise<Lead>;
  /** All leads, newest first. */
  list(): Promise<Lead[]>;
  /** The updated lead, or null when no lead has this id. */
  updateStatus(id: string, status: LeadStatus): Promise<Lead | null>;
  /** Whether a lead with this id existed (and was deleted). */
  delete(id: string): Promise<boolean>;
}

// ---------- MongoDB ----------

interface LeadDoc extends LeadInput {
  _id: unknown;
  status: LeadStatus;
  createdAt: Date;
}

function toLead(doc: LeadDoc): Lead {
  return {
    id: String(doc._id),
    fullName: doc.fullName,
    phone: doc.phone,
    ...(doc.email && { email: doc.email }),
    ...(doc.project && { project: doc.project }),
    ...(doc.topic && { topic: doc.topic }),
    message: doc.message,
    status: doc.status,
    createdAt: new Date(doc.createdAt).toISOString(),
  };
}

const mongoStorage: LeadStorage = {
  kind: 'mongodb',
  async create(input) {
    const doc = await LeadModel.create(input);
    return toLead(doc.toObject() as unknown as LeadDoc);
  },
  async list() {
    const docs = await LeadModel.find().sort({ createdAt: -1 }).lean();
    return (docs as unknown as LeadDoc[]).map(toLead);
  },
  async updateStatus(id, status) {
    if (!mongoose.isValidObjectId(id)) return null;
    const doc = await LeadModel.findByIdAndUpdate(id, { status }, { new: true, runValidators: true }).lean();
    return doc ? toLead(doc as unknown as LeadDoc) : null;
  },
  async delete(id) {
    if (!mongoose.isValidObjectId(id)) return false;
    return (await LeadModel.findByIdAndDelete(id)) !== null;
  },
};

// ---------- Local JSON file ----------

// server/data/leads.json, resolved from this file so it works from src/ (tsx) and dist/ (node)
const DATA_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../data');
const LEADS_FILE = path.join(DATA_DIR, 'leads.json');

async function readLeadsFile(): Promise<Lead[]> {
  try {
    return JSON.parse(await readFile(LEADS_FILE, 'utf8')) as Lead[];
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return [];
    throw error;
  }
}

async function writeLeadsFile(leads: Lead[]): Promise<void> {
  await mkdir(DATA_DIR, { recursive: true });
  // Write a temp file and rename it, so a crash mid-write never leaves a half-written file
  const tmp = `${LEADS_FILE}.tmp`;
  await writeFile(tmp, JSON.stringify(leads, null, 2), 'utf8');
  await rename(tmp, LEADS_FILE);
}

// Read-modify-write operations run one at a time, so concurrent requests can't overwrite each other
let writeQueue: Promise<unknown> = Promise.resolve();

function queued<T>(task: () => Promise<T>): Promise<T> {
  const result = writeQueue.then(task);
  writeQueue = result.catch(() => {});
  return result;
}

const fileStorage: LeadStorage = {
  kind: 'file',
  create(input) {
    return queued(async () => {
      const lead: Lead = { id: randomUUID(), ...input, status: 'חדש', createdAt: new Date().toISOString() };
      const leads = await readLeadsFile();
      leads.push(lead);
      await writeLeadsFile(leads);
      return lead;
    });
  },
  async list() {
    await writeQueue;
    const leads = await readLeadsFile();
    return leads.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },
  updateStatus(id, status) {
    return queued(async () => {
      const leads = await readLeadsFile();
      const lead = leads.find((item) => item.id === id);
      if (!lead) return null;
      lead.status = status;
      await writeLeadsFile(leads);
      return lead;
    });
  },
  delete(id) {
    return queued(async () => {
      const leads = await readLeadsFile();
      const remaining = leads.filter((item) => item.id !== id);
      if (remaining.length === leads.length) return false;
      await writeLeadsFile(remaining);
      return true;
    });
  },
};

// ---------- Selection ----------

let storage: LeadStorage = fileStorage;

/**
 * Picks the storage backend once, at startup: MongoDB when MONGODB_URI is set and reachable,
 * otherwise the local JSON file. Never throws, so the API always starts.
 */
export async function initLeadStorage(): Promise<LeadStorage['kind']> {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    console.log(`[leads] MONGODB_URI not set: saving leads to ${LEADS_FILE}`);
    storage = fileStorage;
    return storage.kind;
  }

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    console.log('[leads] Connected to MongoDB: saving leads to the database');
    storage = mongoStorage;
  } catch (error) {
    console.warn(
      `[leads] WARNING: could not connect to MongoDB (${(error as Error).message}). ` +
        `Falling back to ${LEADS_FILE}`,
    );
    storage = fileStorage;
  }
  return storage.kind;
}

export const createLead = (input: LeadInput) => storage.create(input);
export const listLeads = () => storage.list();
export const updateLeadStatus = (id: string, status: LeadStatus) => storage.updateStatus(id, status);
export const deleteLead = (id: string) => storage.delete(id);
