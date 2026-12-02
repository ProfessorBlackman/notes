**Source PRD:** [INVENTORY_PRD.md](INVENTORY_PRD.md) (v1.0)
**Target module:** Inventory Management
**Status:** Draft for review
**Branch base:** `production-readiness`

---
## 1. Where we are today
The inventory module already exists end to end, but it was built as a thin "SKU + stock counter" rather than the item-definition/movement split the PRD describes. The existing pieces:

  

| Layer | File | State |

| --- | --- | --- |

| Schema | [50_inventory.sql](../supabase/schemas/50_inventory.sql) | `inventory` + `stock_movements` tables, `apply_stock_movement` trigger, RLS policies |

| Types | [types.ts:125-167](../lib/types.ts#L125-L167) | `InventoryItem`, `StockMovement` |

| Data layer | [data-service.ts:630-675](../lib/data-service.ts#L630-L675) | `inventoryService` — `subscribe`/`add`/`update`/`recordMovement` |

| UI | [inventory/page.tsx](<../app/(protected)/inventory/page.tsx>) | Card grid, create modal, stock-adjust modal, bulk import |

| Import | [inventory-import.ts](../lib/inventory-import.ts), [inventory-import-validation.ts](../lib/inventory-import-validation.ts) | CSV/XLSX parse + validation |

| Donations link | [60_donations.sql:58](../supabase/schemas/60_donations.sql#L58), [donations/page.tsx:854](<../app/(protected)/donations/page.tsx#L854>) | `donation_items.mapped_inventory_item_id` → auto stock-in |

| Permissions | [permissions.ts:64-73](../lib/permissions.ts#L64-L73), [seed.sql:23-26](../supabase/seed.sql#L23-L26) | 9 `inventory.*` keys |

  

The movement/definition separation the PRD asks for in §19 and §29 is **already architecturally correct** — `stock_movements` is an append-only ledger with no update/delete grant, and `quantity_in_stock` is maintained by a trigger. That foundation does not need to change. The work is in the item-definition record, its lifecycle, and the UI around it.

  

### 1.1 Gap analysis

  

| PRD requirement | Today | Action |

| --- | --- | --- |

| Item Designation, unique among active items (normalized) | `name text not null`, no uniqueness at all | Add partial unique index on `lower(btrim(name)) where status='active'` + preflight duplicate check in UI |

| Category, required, controlled list | `category_id text` free-text tag, nullable, unused by the UI | New `inventory_categories` lookup table + required FK |

| SKU optional, unique if present | `sku text **not null**`, `unique (org_id, sku)` | **Bug:** two items with a blank SKU collide today. Make nullable, normalize `''`→`NULL`, partial unique index on `lower(sku)` |

| Measurement unit, controlled list of 8 | `unit text not null`, UI offers only 4 | Expand to the PRD vocabulary via CHECK + shared constant module |

| Storage Location, required, predefined, reusable | `location text`, nullable, free-text | New `storage_locations` lookup table + required FK |

| Default Unit Cost, required, ≥ 0 | `cost_price numeric default 0`, UI label "Cost Price" | Rename column → `default_unit_cost`, add `>= 0` check, relabel UI |

| Reorder Level, required, ≥ 0 | `reorder_level numeric` nullable | Make `not null`, add check |

| **Reorder Quantity, required, > 0** | **Missing entirely** | New column `reorder_quantity numeric not null check (> 0)` |

| Description with reasonable limit | `description text`, no limit, not in the form | Add `check (length(description) <= 1000)`, add to form |

| Status: Active \| Archived only | `active \| archived \| out_of_stock` | Drop `out_of_stock` from the lifecycle enum; derive stock status separately |

| Archive flow with confirmation + stock warning | No archive path at all | `archive_inventory_item()` RPC with a `p_force` escape hatch |

| No hard delete once referenced | `inventory_delete` policy permits it (FK then errors opaquely) | `BEFORE DELETE` trigger raising a readable error |

| Unit locked after transactions | Not enforced | `BEFORE UPDATE` trigger, custom SQLSTATE the client maps to PRD copy |

| Edit item | No edit UI at all | Edit modal reusing the create form |

| Audit: who created/modified/archived + when | `created_at`/`created_by`/`updated_at` only | Add `updated_by`, `archived_at`, `archived_by` (trigger-set) + `audit_logs` entries |

| Search by name **and SKU** | Name only, client-side | Extend search; add SKU |

| Filter by category / location / unit / status / stock status | None | Filter bar + generated `stock_status` column |

| Archived items excluded from selection lists | Donations item-mapping select lists everything | Filter to `status='active'` |

| Archive permission = admin only | No `inventory.archive` key exists | New permission key across `permissions.ts`, `seed.sql`, migration |

  

---

  

## 2. Design decisions

  

Three choices are worth stating up front because they shape the migration.

  

**2.1 Categories and storage locations become per-org lookup tables, not CHECK enums.**

§7.2 requires categories to be "extensible in the future" and §5 gives Administrators the right to "configure categories and storage locations where permitted". A CHECK constraint would make every new category a migration. Two small tables (`inventory_categories`, `storage_locations`) scoped by `org_id`, seeded with the PRD defaults when an org is created, cost one RLS boilerplate block each and directly serve the §7.5 future of multiple locations per item. Admin CRUD screens for them are deferred out of MVP — the seeded rows are enough to ship.

  

**2.2 Measurement unit stays a CHECK-constrained global vocabulary.**

Units are not org-specific, and a future unit-conversion feature (PRD §27 Future) needs a fixed vocabulary with known conversion factors. Keeping it a CHECK plus a shared TS constant keeps the form, the importer, and the validator reading from one list.

  

**2.3 Duplicate names are hard-blocked at the database, warned about in the UI.**

§14 asks for a warning; §25 specifies the error copy "An active inventory item with this name already exists." Both are satisfied by: a partial unique index that makes an exact normalized collision impossible, plus a debounced preflight lookup in the form that surfaces the warning *and a link to the existing item* before the user submits. The user never hits the raw constraint in the normal path.

  

---

  

## 3. Phase 1 — Data model

  

All schema edits go in [supabase/schemas/50_inventory.sql](../supabase/schemas/50_inventory.sql) (declarative source of truth), then `supabase db diff -f inventory_item_definition` to produce the migration. Because several changes need data backfill in a specific order, expect to **hand-augment the generated migration** with the backfill statements below — or split into `..._inventory_lookup_tables` and `..._inventory_item_definition` so the tables exist before the FKs are added.

  

### 3.1 New lookup tables

  

```sql

create table inventory_categories (

id uuid primary key default gen_random_uuid(),

org_id uuid not null references organizations(id),

name text not null,

sort_order int not null default 0,

created_at timestamptz not null default now(),

unique (org_id, lower(name))

);

  

create table storage_locations (

id uuid primary key default gen_random_uuid(),

org_id uuid not null references organizations(id),

name text not null,

created_at timestamptz not null default now(),

unique (org_id, lower(name))

);

```

  

- RLS on both: `select` for `inventory.read`, write for `inventory.update` (mirroring the existing `inventory_select`/`inventory_insert` shape).

- Seed defaults per org. The org bootstrap lives in [25_bootstrap.sql](../supabase/schemas/25_bootstrap.sql) / `claim_organization()` — extend it to insert the PRD's seven categories (Food, Toiletries, Clothing, School Supplies, Medical, Household, Other) and five locations (Main Store, Kitchen Store, Clothing Store, School Supplies Store, Medicine Cabinet).

- The migration must also backfill these rows for **existing** orgs, before adding the NOT NULL FKs below.

  

### 3.2 `inventory` table changes

  

```sql

-- new / changed columns

category_id uuid not null references inventory_categories(id), -- was: text, nullable

location_id uuid not null references storage_locations(id), -- replaces: location text

sku text, -- was: not null

default_unit_cost numeric(12,2) not null default 0 check (default_unit_cost >= 0), -- renamed from cost_price

reorder_level numeric(12,2) not null default 0 check (reorder_level >= 0), -- was: nullable

reorder_quantity numeric(12,2) not null check (reorder_quantity > 0), -- NEW

description text check (description is null or length(description) <= 1000),

status text not null default 'active' check (status in ('active','archived')),

updated_by uuid references profiles(id), -- NEW

archived_at timestamptz, -- NEW

archived_by uuid references profiles(id), -- NEW

  

unit text not null check (unit in ('pieces','bags','boxes','bottles','packs','kg','liters','dozens'))

```

  

Derived stock status, so §22's stock filter is indexable rather than computed client-side:

  

```sql

stock_status text generated always as (

case when quantity_in_stock <= 0 then 'out_of_stock'

when quantity_in_stock <= reorder_level then 'low_stock'

else 'in_stock' end

) stored

```

  

Indexes:

  

```sql

drop index inventory_org_name_idx; -- replaced

create unique index inventory_active_name_uniq on inventory (org_id, lower(btrim(name))) where status = 'active';

create unique index inventory_sku_uniq on inventory (org_id, lower(btrim(sku))) where sku is not null;

create index inventory_org_status_idx on inventory (org_id, status);

create index inventory_org_stock_status_idx on inventory (org_id, stock_status);

```

  

`selling_price` is not in the PRD's data model. Leave the column in place (out of scope to remove; the finance module may grow into it) but drop it from the form and the importer — see §9 open questions.

  

### 3.3 Backfill order (hand-written in the migration)

  

1. Insert default `inventory_categories` / `storage_locations` rows for every existing org.

2. `update inventory set sku = null where btrim(coalesce(sku,'')) = '';`

3. Drop `unique (org_id, sku)`, then create the partial unique indexes. **If existing data already has duplicate normalized names or SKUs the index creation will fail** — add a pre-flight query to the PR description and resolve collisions by hand or by appending a disambiguator.

4. `update inventory set status = 'active' where status = 'out_of_stock';` before tightening the CHECK.

5. `reorder_level`: `coalesce(reorder_level, 0)`.

6. `reorder_quantity`: backfill `greatest(coalesce(reorder_level,0), 1)` as a defensible starting suggestion, then drop the temporary default so new rows must supply it.

7. `category_id`: map old free-text `category_id` case-insensitively onto the new category rows where it matches; everything else → "Other".

8. `location_id`: map old free-text `location` similarly; everything else → "Main Store". Drop the `location` column afterwards.

  

### 3.4 Triggers and guards

  

**Unit lock (§16, §25).** A `BEFORE UPDATE` trigger that raises when `unit` changes and any `stock_movements` row references the item. Raise with a dedicated SQLSTATE (e.g. `IV001`) so the client maps it to the exact PRD message rather than string-matching:

  

```sql

raise exception 'measurement unit locked' using errcode = 'IV001';

```

  

**Delete guard (§18).** A `BEFORE DELETE` trigger raising `IV002` when a `stock_movements` or `donation_items` row references the item. The FKs already block it, but the raw FK error is unusable in the UI. Keep the existing `inventory_delete` RLS policy as the permission gate.

  

**Audit stamps (§23).** Extend the existing `set_updated_at` trigger path with `updated_by = auth.uid()` on update. `archived_at`/`archived_by` are set by the archive RPC only.

  

**Status guard.** `inventory_update` RLS currently passes for anyone holding `inventory.update` *or* `inventory.adjust_stock`, which would let staff archive by writing `status` directly. Add a `BEFORE UPDATE` trigger that rejects a `status` change unless the caller holds `inventory.archive` — the RPC below is the sanctioned path.

  

### 3.5 New RPCs

  

```sql

create or replace function public.archive_inventory_item(p_item_id uuid, p_force boolean default false)

create or replace function public.restore_inventory_item(p_item_id uuid)

```

  

Both `security definer`, `set search_path = ''`, granted to `authenticated`. They must:

- verify `org_id = private.current_org_id()`,

- verify `private.has_permission(auth.uid(), 'inventory.archive')`,

- for archive: raise `IV003` when `quantity_in_stock > 0` and `p_force` is false (§17's "warn, allow explicit confirm"),

- set/clear `status`, `archived_at`, `archived_by`,

- for restore: let the partial unique index naturally reject a restore that would collide with an active item of the same name, and translate that into readable copy.

  

### 3.6 Donation unit consistency

  

§7.4 requires stock movements to use the item's own unit. In `create_donation_with_effects()` ([60_donations.sql:149](../supabase/schemas/60_donations.sql#L149)), when `mapped_inventory_item_id` is present, take `unit` from the inventory row rather than the client-supplied string (today the donations form defaults it to `"pcs"`, which is not even in the unit vocabulary). Also reject mapping to an archived item.

  

### 3.7 Verification

  

`supabase db reset` → `supabase db advisors --local --type all` → `supabase gen types typescript --local > lib/database.types.ts`.

  

---

  

## 4. Phase 2 — Permissions

  

1. Add `"inventory.archive"` to `PERMISSIONS.inventory` in [permissions.ts:64](../lib/permissions.ts#L64) (this is also the compile-time `Permission` union).

2. Add `('inventory.archive', 'inventory')` to [seed.sql:23-26](../supabase/seed.sql#L23-L26). The `admin` role grant is category-wide so it picks this up automatically; `managing_director` bypasses via `system.full_access`; the `staff` array stays as-is, matching the PRD's permission table (§24: Archive = Administrator only).

3. Seed only runs on `db reset`, so the migration must also `insert into permissions ... on conflict do nothing` for existing environments.

4. Grant `inventory.create` to staff is listed as "Configurable" in §24 — leave the default staff grant unchanged (`read` + `update`); orgs can add it via custom roles.

  

---

  

## 5. Phase 3 — Types and data layer

  

**[lib/types.ts](../lib/types.ts)**

  

```ts

export const INVENTORY_UNITS = ['pieces','bags','boxes','bottles','packs','kg','liters','dozens'] as const;

export type InventoryUnit = typeof INVENTORY_UNITS[number];

export type InventoryStatus = 'active' | 'archived';

export type StockStatus = 'in_stock' | 'low_stock' | 'out_of_stock';

  

export interface InventoryItem {

// ...

categoryId: string; // now a uuid FK

locationId: string; // replaces `location`

defaultUnitCost: number; // replaces `costPrice`

reorderLevel: number; // now required

reorderQuantity: number; // new

stockStatus: StockStatus; // generated, read-only

status: InventoryStatus; // 'out_of_stock' removed

updatedBy?: string;

archivedAt?: DateLike;

archivedBy?: string;

}

export interface InventoryCategory { id: string; orgId: string; name: string; sortOrder: number }

export interface StorageLocation { id: string; orgId: string; name: string }

```

  

Note `StockMovementType` at [types.ts:146](../lib/types.ts#L146) still includes `'adjustment'`, which the DB has never accepted — narrow it to `'in' | 'out'` while we're here.

  

**New `lib/inventory-constants.ts`** — unit keys → display labels ("pieces" → "Pieces / Units", "kg" → "Kilograms", …), stock-status labels, and the PRD's error-message strings (§25) keyed by SQLSTATE. Consumed by the form, the importer, the validator, and the filter bar so the vocabulary lives in exactly one place.

  

**[lib/data-service.ts](../lib/data-service.ts)** — extend `inventoryService`:

  

| Method | Notes |

| --- | --- |

| `subscribe(orgId, cb, { includeArchived })` | Default to active-only so selection lists are correct by construction |

| `add` | Strip `stockStatus` (generated) alongside the existing stripped keys |

| `update` | Add `status`, `archived_at`, `archived_by`, `stock_status`, `updated_by` to the delete-list at [data-service.ts:657](../lib/data-service.ts#L657) — status moves through the RPC only |

| `archive(id, force)` / `restore(id)` | `rpc('archive_inventory_item', …)`; translate `IV001`–`IV003` to PRD copy |

| `findByNormalizedName(orgId, name)` | Preflight duplicate check; returns the existing item so the UI can link to it |

| `findBySku(orgId, sku)` | Preflight SKU check |

| `hasMovements(itemId)` | Drives the disabled-unit-field state in the edit form |

| `listMovements(itemId)` | For the item history panel (§27 Should Have) |

  

New `inventoryCategoriesService` and `storageLocationsService` with `subscribe`/`add` — small, following the existing service shape.

  

---

  

## 6. Phase 4 — UI

  

### 6.1 Shared validation module

  

New `lib/inventory-validation.ts` holding the §14 rules as pure functions (required fields, `defaultUnitCost >= 0`, `reorderLevel >= 0`, `reorderQuantity > 0`, description length, name/SKU normalization). Both the single-item form and the bulk importer call it, so the two paths cannot drift. This is the natural unit-test target (`pnpm test`).

  

### 6.2 Item form (create + edit)

  

Extract the inline modal at [inventory/page.tsx:194-225](<../app/(protected)/inventory/page.tsx#L194-L225>) into `components/inventory/item-form-modal.tsx`, serving both create and edit. Fields in PRD §13 order: Item Designation, Category, SKU/Code, Measurement Unit, Storage Location, Default Unit Cost, Reorder Level, Reorder Quantity, Description.

  

- Debounced duplicate-name lookup on blur → inline warning with a "View existing item" link.

- SKU uniqueness checked the same way.

- In edit mode, when `hasMovements(itemId)` is true the unit `<select>` renders disabled with the §25 explanation inline — the server trigger is the real enforcement, this is just not letting the user waste the attempt.

- Submit label stays "Define Asset Record" (§13); edit mode uses "Update Asset Record".

- Follow the existing Brutalist-Editorial conventions already in the file — `caps-label`, `editorial-button`, `border-b border-ink/20`, no rounded corners.

  

### 6.3 List view, search, filters

  

The current card grid ([inventory/page.tsx:157-190](<../app/(protected)/inventory/page.tsx#L157-L190>)) does not carry the columns §21 asks for. Replace with a table — Item, Category, Unit, Location, Current Stock, Reorder Level, Status — keeping the existing low-stock rose treatment as a row accent, and keeping the card grid as an optional toggle if we want to preserve the current look.

  

- Search covers name **and** SKU (§22).

- Filter bar: Category, Storage Location, Measurement Unit, Status, Stock Status — all client-side over the subscribed set, which is fine at this app's scale and consistent with how the rest of the app filters.

- Status filter defaults to Active; choosing Archived/All re-subscribes with `includeArchived`.

- Low-stock rows show "Low Stock — Replenish {reorderQuantity} {unit}" per §10.

  

### 6.4 Item detail

  

A slide-over or route (`/inventory/[id]`) showing the definition, current stock, and the movement history from `listMovements`, plus a link to related donations (join through `donation_items.mapped_inventory_item_id`, indexed at [60_donations.sql:62](../supabase/schemas/60_donations.sql#L62)). This covers §27's "quick navigation to stock history / related donations". Actions: Edit, Archive/Restore.

  

### 6.5 Archive flow

  

Confirmation modal with the §17 copy verbatim. When `quantityInStock > 0`, the first attempt returns `IV003`; the modal escalates to a second explicit confirmation that calls the RPC with `p_force = true`. Archive/Restore controls are gated on `hasPermission('inventory.archive')` via `useRBAC()`.

  

### 6.6 Permission gating

  

The page currently renders every action unconditionally. Gate "Define Asset"/"Bulk Import" on `inventory.create`, Edit on `inventory.update`, Modify-stock on `inventory.record_movement`, Archive on `inventory.archive` — matching the §24 table. RLS remains the real boundary; this is UX only.

  

---

  

## 7. Phase 5 — Bulk import and donations

  

**[lib/inventory-import.ts](../lib/inventory-import.ts)** — template columns become: Item Name, Category, SKU / Code, Unit, Default Unit Cost, Storage Location, Reorder Level, Reorder Quantity, Description. Drop Selling Price. Update `EXAMPLE_ROW` to the PRD's rice example. Update the fixtures at [tests/bulk-import-fixtures/](../tests/bulk-import-fixtures/) — `inventory-valid.csv` and `inventory-with-errors.csv`.

  

**[lib/inventory-import-validation.ts](../lib/inventory-import-validation.ts)** — rebuild `computeFieldErrors` on top of the shared validator from §6.1. Category and location are matched case-insensitively against the org's lookup rows (unknown value = row error, not silent creation). Today's duplicate detection is within-batch only ([lines 55-94](../lib/inventory-import-validation.ts#L55-L94)); extend `buildInventoryFieldErrorMap` to accept the existing item set so a row colliding with an item already in the database is flagged before import rather than failing mid-run.

  

**[donations/page.tsx:854](<../app/(protected)/donations/page.tsx#L854>)** — the inventory-mapping `<select>` must list active items only, and once an item is selected the donation item's unit should be pinned to that item's unit (read-only) to match the server-side behaviour from §3.6. §27's "create a new inventory item from the donation workflow" is a Should Have — reuse the extracted form modal, deferred to the end of the phase if time allows.

  

---

  

## 8. Phasing and sequencing

  

| Phase | Content | Blocking |

| --- | --- | --- |

| 1 | Lookup tables, `inventory` column changes, triggers, RPCs, backfill migration, regenerated types | Everything |

| 2 | `inventory.archive` permission across `permissions.ts` / `seed.sql` / migration | Archive UI |

| 3 | Types, `lib/inventory-constants.ts`, `inventoryService` extensions, new lookup services | UI |

| 4 | Shared validator, item form modal, table + filters, detail view, archive flow, permission gating | — |

| 5 | Bulk import rewrite, fixture updates, donations mapping fixes | — |

  

Phases 1–3 are one PR (schema + contract move together, and the app will not typecheck across a partial split). Phases 4 and 5 can land separately.

  

### Verification per phase

  

- `supabase db reset` and `supabase db advisors --local --type all` after every schema change.

- `supabase gen types typescript --local > lib/database.types.ts` after Phase 1.

- `pnpm lint` and `npx tsc --noEmit` before each commit.

- `pnpm test` — new unit tests for `lib/inventory-validation.ts` (§14 numeric rules, name normalization, SKU normalization) and updated tests for the importer.

- Manual: create → edit → attempt unit change after a movement → archive with stock → force archive → restore → verify the archived item disappears from the donations mapping select and the historical movement rows remain intact.

  

---

  

## 9. Open questions

  
These need a decision before Phase 1 lands; none of them block starting the work.

1. **Is there live production data in `inventory`?** The backfill in §3.3 assumes it is small enough to resolve name/SKU collisions by hand. If not, step 3 needs an automated disambiguation strategy.

2. **`selling_price`** — the PRD never mentions it, and an orphanage does not sell stock. The plan keeps the column but drops it from the UI and importer. Confirm, or we remove it (and the `'sale'` movement reason with it).

3. **`stock_movements.reason = 'sale'`** — same question. §29 frames stock-out as Consumption/Distribution; "sale" and "damage" do not map cleanly. Worth a follow-up to align the reason vocabulary, out of scope here.

4. **Category/location admin CRUD** — deferred. Orgs get the seeded defaults and nothing else until someone builds the settings screen. Acceptable for MVP?

5. **Reorder Quantity backfill default** — `greatest(reorder_level, 1)` is a guess. If existing items should instead be flagged for review, we need a nullable interim column and a "needs attention" filter.

---

## 10. Explicitly out of scope

Per PRD §4 and §27 Future: recording stock in/out beyond what exists today, purchases, suppliers, donors, receipts, batches, expiry, accounting calculations, multiple storage locations per item, automatic SKU generation, inventory valuation, unit conversion, purchase orders, and automated replenishment.