/**
 * SQLite storage for shop orders.
 *
 * Kept intentionally simple: two tables in a single file. Persisted via a
 * docker volume at /var/lib/fitotech-shop/orders.db so it survives container
 * recreations. The CRM Postgres is never touched by this file — orders are
 * mirrored into the CRM via HTTP (see lib/crm.ts pushOrder).
 */

import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';

const DB_PATH =
  process.env.SHOP_DB_PATH ??
  '/var/lib/fitotech-shop/orders.db';

// In dev / test where /var/lib/... isn't writable, fall back to a local file.
function resolvePath(): string {
  try {
    const dir = path.dirname(DB_PATH);
    fs.mkdirSync(dir, { recursive: true });
    fs.accessSync(dir, fs.constants.W_OK);
    return DB_PATH;
  } catch {
    const local = path.resolve(process.cwd(), '.shop-data/orders.db');
    fs.mkdirSync(path.dirname(local), { recursive: true });
    return local;
  }
}

let _db: Database.Database | null = null;
export function db(): Database.Database {
  if (_db) return _db;
  _db = new Database(resolvePath());
  _db.pragma('journal_mode = WAL');
  _db.pragma('foreign_keys = ON');
  migrate(_db);
  return _db;
}

function migrate(d: Database.Database) {
  d.exec(`
    CREATE TABLE IF NOT EXISTS orders (
      id                 TEXT PRIMARY KEY,
      status             TEXT NOT NULL DEFAULT 'pending',
      email              TEXT NOT NULL,
      name               TEXT NOT NULL,
      phone              TEXT,
      address_line1      TEXT NOT NULL,
      address_line2      TEXT,
      city               TEXT NOT NULL,
      postcode           TEXT NOT NULL,
      country_code       TEXT NOT NULL,
      country_name       TEXT NOT NULL,
      note               TEXT,
      subtotal_cents     INTEGER NOT NULL,
      shipping_cents     INTEGER NOT NULL DEFAULT 0,
      vat_cents          INTEGER NOT NULL,
      total_cents        INTEGER NOT NULL,
      currency           TEXT NOT NULL DEFAULT 'EUR',
      revolut_order_id   TEXT,
      revolut_checkout   TEXT,
      language           TEXT NOT NULL DEFAULT 'en',
      client_ip          TEXT,
      created_at         TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at         TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id                 INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id           TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      sku                TEXT NOT NULL,
      name               TEXT NOT NULL,
      quantity           INTEGER NOT NULL,
      unit_price_cents   INTEGER NOT NULL,
      total_price_cents  INTEGER NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_orders_email ON orders(email);
    CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
    CREATE INDEX IF NOT EXISTS idx_orders_revolut ON orders(revolut_order_id);
    CREATE INDEX IF NOT EXISTS idx_items_order ON order_items(order_id);
  `);

  /*
   * Follow-up bookkeeping, added after the first release.
   *
   * Marking an order 'paid' and telling people about it are two different
   * things. Without these, a transient Resend outage left an order paid and
   * silent: Revolut's retry hit the "already paid" short-circuit and the
   * emails were never sent. Each side effect now records its own completion,
   * so a retry does exactly the part that failed and no more.
   */
  addColumn(d, 'orders', 'crm_pushed_at', 'TEXT');
  addColumn(d, 'orders', 'notified_at', 'TEXT');

  /*
   * The module an order was placed from, when the buyer came in through an
   * M30's QR page (see lib/fitoapp.ts). A snapshot, like the address: the
   * module may be renamed or change hands later, and the order should still
   * say what it said on the day.
   */
  addColumn(d, 'orders', 'device_ref', 'TEXT');
  addColumn(d, 'orders', 'device_id', 'INTEGER');
  addColumn(d, 'orders', 'device_name', 'TEXT');
  addColumn(d, 'orders', 'device_client', 'TEXT');
  addColumn(d, 'orders', 'device_pushed_at', 'TEXT');
}

/** ALTER TABLE … ADD COLUMN, but only when the column is missing. */
function addColumn(d: Database.Database, table: string, column: string, type: string) {
  const cols = d.prepare(`PRAGMA table_info(${table})`).all() as { name: string }[];
  if (cols.some((c) => c.name === column)) return;
  d.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${type}`);
}

export type OrderStatus = 'pending' | 'paid' | 'failed' | 'cancelled' | 'shipped' | 'delivered';

export interface OrderRow {
  id: string;
  status: OrderStatus;
  email: string;
  name: string;
  phone: string | null;
  address_line1: string;
  address_line2: string | null;
  city: string;
  postcode: string;
  country_code: string;
  country_name: string;
  note: string | null;
  subtotal_cents: number;
  shipping_cents: number;
  vat_cents: number;
  total_cents: number;
  currency: string;
  revolut_order_id: string | null;
  revolut_checkout: string | null;
  language: string;
  client_ip: string | null;
  created_at: string;
  updated_at: string;
  /** Set once the order has been mirrored into the CRM. */
  crm_pushed_at: string | null;
  /** Set once both confirmation emails have gone out. */
  notified_at: string | null;
  /** The pass the buyer arrived with from a module's QR page, if any. */
  device_ref: string | null;
  device_id: number | null;
  device_name: string | null;
  /** Who the module belongs to, as the equipment app names them. */
  device_client: string | null;
  /** Set once the paid order has been reported back to the equipment app. */
  device_pushed_at: string | null;
}

export interface OrderItemRow {
  id: number;
  order_id: string;
  sku: string;
  name: string;
  quantity: number;
  unit_price_cents: number;
  total_price_cents: number;
}

/** Short human-friendly ID e.g. "F-8H3XK9". */
export function newOrderId(): string {
  const alphabet = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // no I/O/0/1
  let s = '';
  for (let i = 0; i < 6; i++) s += alphabet[Math.floor(Math.random() * alphabet.length)];
  return `F-${s}`;
}

export function insertOrder(
  order: Omit<OrderRow, 'created_at' | 'updated_at' | 'crm_pushed_at' | 'notified_at' | 'device_pushed_at'>,
): void {
  db()
    .prepare(
      `INSERT INTO orders (
        id, status, email, name, phone, address_line1, address_line2,
        city, postcode, country_code, country_name, note,
        subtotal_cents, shipping_cents, vat_cents, total_cents, currency,
        revolut_order_id, revolut_checkout, language, client_ip,
        device_ref, device_id, device_name, device_client
      ) VALUES (
        @id, @status, @email, @name, @phone, @address_line1, @address_line2,
        @city, @postcode, @country_code, @country_name, @note,
        @subtotal_cents, @shipping_cents, @vat_cents, @total_cents, @currency,
        @revolut_order_id, @revolut_checkout, @language, @client_ip,
        @device_ref, @device_id, @device_name, @device_client
      )`,
    )
    .run(order);
}

export function insertItems(items: Omit<OrderItemRow, 'id'>[]): void {
  const stmt = db().prepare(
    `INSERT INTO order_items (order_id, sku, name, quantity, unit_price_cents, total_price_cents)
     VALUES (@order_id, @sku, @name, @quantity, @unit_price_cents, @total_price_cents)`,
  );
  const tx = db().transaction((rows: typeof items) => {
    for (const r of rows) stmt.run(r);
  });
  tx(items);
}

export function getOrder(id: string): OrderRow | undefined {
  return db().prepare(`SELECT * FROM orders WHERE id = ?`).get(id) as OrderRow | undefined;
}

export function getOrderByRevolutId(revolutId: string): OrderRow | undefined {
  return db()
    .prepare(`SELECT * FROM orders WHERE revolut_order_id = ?`)
    .get(revolutId) as OrderRow | undefined;
}

export function getOrderItems(orderId: string): OrderItemRow[] {
  return db()
    .prepare(`SELECT * FROM order_items WHERE order_id = ? ORDER BY id`)
    .all(orderId) as OrderItemRow[];
}

/** Record that a follow-up step finished, so a retry does not repeat it. */
export function markDone(id: string, field: 'crm_pushed_at' | 'notified_at' | 'device_pushed_at'): void {
  db()
    .prepare(`UPDATE orders SET ${field} = datetime('now'), updated_at = datetime('now') WHERE id = ?`)
    .run(id);
}

export function updateOrderStatus(
  id: string,
  status: OrderStatus,
  extras: Partial<Pick<OrderRow, 'revolut_order_id' | 'revolut_checkout'>> = {},
): void {
  const sets = ['status = ?', "updated_at = datetime('now')"];
  const params: any[] = [status];
  if (extras.revolut_order_id !== undefined) {
    sets.push('revolut_order_id = ?');
    params.push(extras.revolut_order_id);
  }
  if (extras.revolut_checkout !== undefined) {
    sets.push('revolut_checkout = ?');
    params.push(extras.revolut_checkout);
  }
  params.push(id);
  db().prepare(`UPDATE orders SET ${sets.join(', ')} WHERE id = ?`).run(...params);
}
