## 🎨 Icon Requests (Adinkra gaps)

These are well-known symbols likely not yet vectorized cleanly, worth requesting as dedicated issues:

|Issue Title|Symbol|Meaning|
|---|---|---|
|`[Icon Request] Akoma Ntoso`|Conjoined hearts|Unity, understanding, agreement|
|`[Icon Request] Nkyinkyim`|Twisting symbol|Adaptability, dynamism|
|`[Icon Request] Nsaa`|Woven cloth pattern|Excellence, authenticity|
|`[Icon Request] Kintinkantan`|Puffed-up spider|Arrogance, extravagance (cautionary)|
|`[Icon Request] Aya`|Fern|Endurance, resourcefulness|
|`[Icon Request] Wawa Aba`|Seed of the Wawa tree|Hardiness, toughness, perseverance|
|`[Icon Request] Akoko Nan`|Hen's foot|Nurturing discipline — mercy and firmness|
|`[Icon Request] Osram Ne Nsoromma`|Moon and star|Love, faithfulness, harmony|
|`[Icon Request] Nserewa`|Cowrie shells|Wealth, elegance, spiritual purity|
|`[Icon Request] Mpatapo`|Pacification knot|Reconciliation, peacemaking|

Beyond Adinkra, there's a whole category of **Ghanaian national icons** worth their own issues:

- `[Icon Request] Golden Stool (Sika Dwa)` — the most sacred Asante symbol
- `[Icon Request] Okyeame Staff` — the linguist's ceremonial staff
- `[Icon Request] Kente pattern tile` — a simplified kente weave motif
- `[Icon Request] Independence Arch (Black Star Gate)` — iconic Accra landmark
- `[Icon Request] Cocoa pod` — symbol of Ghana's agricultural identity
- `[Icon Request] GH₵ Pesewa coin` — complement to the existing cedis icon

---

## 🐛 Good First Issues (for new coders)

These are low-risk, well-scoped tasks perfect for someone making their first open source contribution:

- **Add `aria-label` support to all icon components** — accessibility improvement, same change replicated across components. Great intro to the codebase.
- **Add a `title` prop to SVG components** — renders a `<title>` tag inside the SVG for screen readers.
- **Storybook story missing for X icon** — if any icons lack Storybook coverage, each missing one is a tiny standalone issue.
- **Export all icons from a single index file** — if there are any icons not yet exported from the main entry point.
- **Add `data-testid` prop support** — makes icons easier to test in consumer apps.
- **Document the `viewBox` prop in README** — small docs-only change, zero code risk.

---

## 🖼️ Icon Conversion Tasks (non-SVG → SVG)

Frame these as a single umbrella issue plus individual ones:

- **Meta issue: "Volunteers needed for SVG conversion"** — explains the workflow, links to the CONTRIBUTING guide, and invites people to claim individual symbols from a list.
- Then individual issues, one per symbol that exists in PNG/JPEG form but needs converting. Each one can be labeled `needs-conversion` + `good first issue` since conversion tools like Inkscape are beginner-accessible.

---

The **Akoma Ntoso** (conjoined hearts) and **Osram Ne Nsoromma** (moon and star) requests would probably get the most community traction quickly — they're culturally resonant and visually striking. The **Golden Stool** issue would be a great one to pin or highlight since it's arguably the single most significant Asante symbol and its absence would be noticed.

Want me to write these up as properly formatted issue bodies you can paste directly into GitHub?