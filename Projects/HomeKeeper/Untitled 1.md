Planned but not built

I should flag these directly: both were in the plan and I didn't build them.

1. Related-donations link on the item detail page. §6.4 specified the detail page would link to donations that mapped to the item. I built Stock History and the Audit Trail and stopped there. Small — the query is donation_items filtered by mapped_inventory_item_id, and the index already exists. ~30 minutes.
2. "Create inventory item from the donation workflow." PRD §27 Should Have; plan §7 marked it "deferred to the end of the phase if time allows" and time didn't allow. The form modal is already extracted and reusable, so this is mounting it from the donations page and selecting the new item on save. ~1 hour.

Everything in §27's Must Have shipped. These are the two Should Haves that didn't.

Deliberate deferrals

3. Finish the audit sweep — the biggest one. Inventory is now trigger-audited; finance, donations, roles, users and settings still use the opt-in logAudit path with the four weaknesses in §2.4. Each table is one create trigger line. The sweep should end by revoking INSERT on audit_logs from authenticated, so rows can only originate from triggers and a client can't forge one. That final revoke is what turns the audit log from "reliable" into "tamper-evident".
4. Category/location admin screen — orgs run on the seeded defaults. Tables and write policies already ship, so the screen is purely additive.
5. Sales workflow — selling_price and the 'sale' movement reason are retained and unused, per your call.

Needs a decision from you

6. Failed-attempt logging. Rejected writes roll back and take any audit row with them, so denied permissions and unit-lock violations leave no trace. If "everything leaves a trail" was meant to include denied attempts, that needs a separate channel — it can't be a trigger. This is the one open item where I'd want your read before scoping.

Smaller cleanups

7. stock_movements.reason vocabulary — mixes sale/damage with PRD §29's Consumption/Distribution framing. Belongs with a stock-movement pass.
8. Promote the SQL guard harness to pgTAP — it currently lives in the session scratchpad because it inserts a fake auth.users row, so those 14 database guards aren't in CI.

PRD §27 "Future" items (multi-location, auto-SKU, batch, expiry, supplier, valuation, unit conversion, POs, replenishment) remain explicitly out of scope.

Want me to close out items 1 and 2 now? They're the two that leave the current milestone genuinely incomplete against its own plan, and both are small.