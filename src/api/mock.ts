// In-memory fake API for the example app — the stand-in for a real backend.
// Data lives in module state and every method returns clones, so routes can
// treat it like a network API (loaders, actions, TanStack queries). The
// clients endpoints are deliberately slow (~300ms) so pending states,
// prefetching and the deferred guard on /guarded/secret are visible in the
// UI and testable. Everything else resolves immediately.

export interface Invoice {
  id: string;
  status: 'draft' | 'sent' | 'paid' | 'overdue';
  priority: 'low' | 'normal' | 'high';
  amount: number;
  clientId: string;
  title: string;
}

export interface Client { id: string; name: string }
export interface Product { id: string; title: string; price: number }

let invoices: Invoice[] = [];
let clients: Client[] = [];
let products: Product[] = [];
let nextInvoiceNo = 7;

export function seedMockData() {
  nextInvoiceNo = 7;
  clients = [
    { id: 'c1', name: 'Acme' },
    { id: 'c2', name: 'Globex' },
    { id: 'c3', name: 'Initech' },
  ];
  invoices = [
    { id: 'inv-1', status: 'draft', priority: 'normal', amount: 100, clientId: 'c1', title: 'Alpha' },
    { id: 'inv-2', status: 'sent', priority: 'high', amount: 250, clientId: 'c1', title: 'Bravo' },
    { id: 'inv-3', status: 'paid', priority: 'low', amount: 75, clientId: 'c2', title: 'Charlie' },
    { id: 'inv-4', status: 'overdue', priority: 'high', amount: 420, clientId: 'c2', title: 'Delta' },
    { id: 'inv-5', status: 'draft', priority: 'low', amount: 60, clientId: 'c3', title: 'Echo' },
    { id: 'inv-6', status: 'sent', priority: 'normal', amount: 310, clientId: 'c3', title: 'Foxtrot' },
  ];
  products = [
    { id: 'p1', title: 'Widget', price: 10 },
    { id: 'p2', title: 'Gadget', price: 20 },
    { id: 'p3', title: 'Gizmo', price: 30 },
  ];
}

const delay = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

async function call<T>(produce: () => T, ms = 0): Promise<T> {
  if (ms > 0) await delay(ms);
  return produce();
}

export const api = {
  async listInvoices(filter: { q?: string; status?: string } = {}): Promise<Invoice[]> {
    return call(() => {
      let rows = invoices.slice();
      if (filter.q) rows = rows.filter(r => r.title.toLowerCase().includes(filter.q!.toLowerCase()) || r.id.includes(filter.q!));
      if (filter.status) rows = rows.filter(r => r.status === filter.status);
      return rows.map(r => ({ ...r }));
    });
  },
  async getInvoice(id: string): Promise<Invoice> {
    return call(() => {
      const r = invoices.find(x => x.id === id);
      if (!r) throw new Error(`Invoice ${id} not found`);
      return { ...r };
    });
  },
  async patchInvoice(id: string, patch: Partial<Invoice>): Promise<Invoice> {
    return call(() => {
      const r = invoices.find(x => x.id === id);
      if (!r) throw new Error(`Invoice ${id} not found`);
      Object.assign(r, patch);
      return { ...r };
    });
  },
  async createInvoice(data: Partial<Invoice>): Promise<Invoice> {
    return call(() => {
      const r: Invoice = { id: `inv-${nextInvoiceNo++}`, status: 'draft', priority: 'normal', amount: 0, clientId: 'c1', title: 'New', ...data } as Invoice;
      invoices.push(r);
      return { ...r };
    });
  },
  async deleteInvoice(id: string): Promise<{ id: string }> {
    return call(() => {
      invoices = invoices.filter(x => x.id !== id);
      return { id };
    });
  },
  // Clients endpoints are slow on purpose: pending UI, hover prefetch and
  // the async guard on /guarded/secret are all visible against them.
  async listClients(): Promise<Client[]> {
    return call(() => clients.map(c => ({ ...c })), 300);
  },
  async getClient(id: string): Promise<Client> {
    return call(() => {
      const c = clients.find(x => x.id === id);
      if (!c) throw new Error(`Client ${id} not found`);
      return { ...c };
    }, 300);
  },
  async listProducts(): Promise<Product[]> {
    return call(() => products.map(p => ({ ...p })));
  },
  async getProduct(id: string): Promise<Product> {
    return call(() => {
      const p = products.find(x => x.id === id);
      if (!p) throw new Error(`Product ${id} not found`);
      return { ...p };
    });
  },
  async patchProduct(id: string, patch: Partial<Product>): Promise<Product> {
    return call(() => {
      const p = products.find(x => x.id === id);
      if (!p) throw new Error(`Product ${id} not found`);
      Object.assign(p, patch);
      return { ...p };
    });
  },
};

// Login state for the guarded-area demo. Tests flip it via context instead.
let authed = false;
export const auth = {
  isAuthed: () => authed,
  set: (v: boolean) => { authed = v; },
};

/** Restore the seed data and log the demo user out (test isolation). */
export function resetMockData() {
  seedMockData();
  auth.set(false);
}

seedMockData();
