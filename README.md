# un.print CRM

Interfața completă a aplicației **un.print CRM** – mini-ERP pentru un atelier de print și produse personalizate (căni, textile, tipar digital, tablouri, promo). Limba română, monedă MDL, context Republica Moldova.

Implementare reală în **Next.js 15 (App Router) + React 19 + TypeScript + Tailwind CSS v4**, desktop + PWA mobil.

## Pornire

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start   # build de producție (service worker activ)
npm run typecheck
```

## Publicare (GitHub Pages)

Demo live: **https://victorjosan16.github.io/un.print/**

Workflow-ul `.github/workflows/pages.yml` construiește la fiecare push un export static (`GITHUB_PAGES=1` → folderul `out/`, prefix `/un.print`) și îl publică pe GitHub Pages. Local:

```bash
GITHUB_PAGES=1 npx next build --no-lint   # rezultat în out/
```

## Ecrane

| Rută | Ecran |
| --- | --- |
| `/` | Dashboard – banner, KPI, situația comenzilor, vânzări & profit, comenzi recente, alerte stoc, top servicii, cheltuieli generale |
| `/comenzi` | Comenzi – tab-uri Toate / Noi / În lucru / Finalizate / Livrate / Închise, căutare, filtre avansate, tabel, acțiuni în masă |
| `/comenzi/00128` | Detalii comandă – stepper status, servicii, materiale, cheltuieli, fișiere, rezultat financiar, istoric |
| `/comenzi/noua` | Comandă nouă – 4 pași: client, servicii, detalii, confirmare |
| `/servicii` | Servicii – listă / categorii / rețete |
| `/depozit` | Depozit – Materiale, Intrări, Consumuri, Mișcări stoc, Inventariere |
| `/rapoarte` | Rapoarte – filtre, KPI, grafic cu marjă, structura costurilor, tabele, export |
| `/setari` | Setări – 12 categorii |
| `/machete` | Galerie: toate ecranele și cele 15 pop-up-uri, deschise cu un click |

## Pop-up-uri (15)

Comandă nouă rapidă · Detalii comandă (tab-uri) · Confirmare schimbare status · Adaugă din stoc · Adaugă cheltuială · Închide comanda · Redeschide comanda · Intrare marfă · Adaugă/Editează material · Client nou · Serviciu · Export raport · Confirmare ștergere · Notificări · Instalare aplicație (PWA).

Pe desktop se deschid centrate; pe mobil ca bottom-sheet.

## Structură

```
app/                 rute (App Router), manifest PWA
components/shell/    header orizontal sticky, căutare globală, bară mobilă + bottom nav
components/views/    ecranele
components/modals/   pop-up-urile + UIProvider (stivă modale, toast-uri)
components/ui/       primitive (butoane, badge-uri, tab-uri, KPI, modal, dropdown)
components/charts/   grafice SVG proprii (bare grupate, donut, sparkline)
lib/                 date demo, statusuri, formatare MDL
public/              logo, iconițe PWA, service worker
```

Datele sunt demonstrative (`lib/data.ts`); interfața e pregătită pentru conectarea la un API.
