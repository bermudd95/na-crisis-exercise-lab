# NA Crisis Exercise Lab

Portfolio **learning MVP** for practicing a North America–style **crisis management exercising program**—the kind of schedule, tabletop, and after-action workflow used in protective services and business resiliency contexts.

**Live demo:** [na-crisis-exercise-lab.vercel.app](https://na-crisis-exercise-lab.vercel.app) *(after Vercel project is linked)*  
**Repo:** [github.com/bermudd95/na-crisis-exercise-lab](https://github.com/bermudd95/na-crisis-exercise-lab)

Synthetic sites and scenarios only. **Not** enterprise crisis software. **Not** an official FEMA or NIMS product.

---

## Modules

| Panel | What it does |
|-------|----------------|
| **Exercise schedule** | Filterable grid of synthetic NA exercises by **Office**, **Production Studio**, **IndustryX**, **Retail**, and **Data Center**, with Planned / Completed / Overdue status |
| **Inject runner** | Step-through tabletops (Seattle office civil-disturbance; data-center fuel/power) with decision prompts, optional countdown timer, stakeholder checkboxes (RPS, Business Resiliency, WHS, BTAT awareness, Local LE), and notes stored in the browser |
| **AAR & KPIs** | Schedule readiness metrics, inject-run completion stats, open mitigations list, strengths/gaps, and a **print/PDF-friendly** one-page after-action report |

---

## Stack

- React 19 (JavaScript)
- Vite 6
- Tailwind CSS v4 (`@tailwindcss/vite`)
- lucide-react

No backend. State persists in `localStorage` for the current browser only.

---

## Local development

```bash
npm install
npm run dev
npm run build
npm run preview
```

---

## Deploy (Vercel)

1. Import **bermudd95/na-crisis-exercise-lab** in the [Vercel dashboard](https://vercel.com/new).
2. Framework preset: **Vite** (defaults are fine).
3. Build command: `npm run build` · Output: `dist`.
4. Deploy. Optional: set a custom domain later.

`vercel.json` in this repo sets SPA-friendly rewrites if you add client routes later.

---

## Scope

| In scope | Out of scope |
|----------|--------------|
| Synthetic schedule + status badges | Live threat intel or real site data |
| Facilitated tabletop injects + notes | Multi-user / auth / cloud sync |
| Local KPIs + print AAR | Certified continuity or NIMS tooling |
| ICS/NIMS-**flavored** exercise language | Behavioral threat assessment (clinical) |

---

## Related credentials (author)

FEMA Independent Study **IS-100** (ICS) and **IS-120** (Exercises)—used for framing only.

---

## License

MIT. See [LICENSE](LICENSE).
