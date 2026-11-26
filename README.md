# Ferroelectric Transistors — From the Memory Wall to 0.6 V

An interactive, nine-page website that introduces and visualises **two 2026 routes to sub-1 V
non-volatile memory** built on ferroelectric field-effect transistors (FeFETs):

| Route | Idea | Result |
|---|---|---|
| **A — structure** | shrink the gate electrode to a 1 nm carbon nanotube so the field concentrates | **0.6 V**, 1.6 ns, 0.45 fJ/µm |
| **B — material** | oxidise a 2D semiconductor into a wafer-scale ferroelectric oxide | **0.8 V**, 1.5×10¹² cycles, <5% variation |

Both papers come from Peking University and were published weeks apart in 2026 — one in *Science*,
one in *Science Advances*. They attack the same bottleneck (a memory that cannot switch at the 0.7 V
logic supply) from two different directions, which is why they are compared side by side here.

![Hub](assets/preview/01-hub.png)

## Live site

**Open the site:** https://u3640598-cyber.github.io/mech6045_webpage_project/

**Repository:** https://github.com/u3640598-cyber/mech6045_webpage_project

> If the link above returns 404, GitHub Pages has not been switched on yet — see
> [Enable GitHub Pages](#enable-github-pages) below.

## What is inside

| Page | What it does |
|---|---|
| `index.html` | hub — the whole project in eight cards |
| `summary.html` | executive summary: the argument, the comparison method, the outlook |
| `history.html` | a hundred years of ferroelectric materials, 1920 → 2026 |
| `background.html` | the memory wall and the charge pump — **interactive**: duty-cycle chart, charge-pump simulator |
| `device.html` | how a FeFET stores a bit — **interactive**: clickable 3D MFMIS stack, memory-window loop |
| `route-a.html` | the 1 nm nanogate — **interactive**: gate-length vs peak-field model, layer-by-layer cross-section |
| `route-b.html` | the wafer-scale oxide — **interactive**: uniformity distribution, layer-by-layer cross-section |
| `comparison.html` | seven-criteria comparison and the open problems |
| `references.html` | both papers, the course mapping, production notes |

![Device explorer](assets/preview/02-device.png)

## Interactions

1. **Memory wall** — drag the transfer rate; watch how much of a cycle is spent waiting.
2. **Charge pump** — drag the required memory voltage from 5.0 V down to 0.7 V; the stage count
   falls from 7 to 0 and the conversion loss disappears.
3. **Layer explorer** — click any layer of the MFMIS stack: the layers above it lift away and the
   side panel explains that layer's job.
4. **Gate length** — drag from 200 nm to 1 nm; the peak field crosses the coercive-field line at
   about 6.5 nm, which is why 0.6 V becomes possible.
5. **Uniformity** — toggle between a wafer-scale van der Waals oxide and a conventional ultrathin
   ferroelectric.

![Route A](assets/preview/03-route-a.png)

## Run it locally

No build step, no dependencies:

```bash
git clone https://github.com/u3640598-cyber/mech6045_webpage_project.git
cd mech6045_webpage_project
# open index.html in any browser, or:
python -m http.server 8000
```

## Enable GitHub Pages

The repository is already published; only the Pages switch is missing.

1. Open **Settings → Pages** in the repository.
2. Under **Build and deployment → Source**, choose **Deploy from a branch**.
3. Set **Branch** to `main` and the folder to `/ (root)`, then **Save**.
4. Wait about a minute; the site appears at
   https://u3640598-cyber.github.io/mech6045_webpage_project/

Because the site is plain static files at the repository root, no workflow or build configuration is
required. Uploading an empty `.nojekyll` file to the root is recommended but not required — no path in
this project starts with an underscore.

## How the numbers are handled

The site separates three kinds of numbers, and says so on the page:

- **paper data** — 0.6 V, 0.45 fJ/µm, 2.7×10⁶ V/cm, 0.8 V, 1.5×10¹² cycles, <5% (quoted)
- **typical values** — 50 ns DRAM latency, ~100× transfer energy (order-of-magnitude context)
- **model assumptions** — 0.7 V per charge-pump stage, 85% per stage, the calibrated
  E<sub>peak</sub>(L) curve (clearly labelled *not TCAD*)

## Sources

1. D. Meng, X. Ma, Z. Shen, L. Xu, L.-M. Peng*, C. Qiu*, *Science Advances* **12**, eaea5020 (2026).
2. Q. Wu *et al.*, H. Liu*, H. Peng*, *Science* **391**, eadz1655 (2026).
3. Course material: MECH6045 Lectures 2–3, 7–9, 10–11.

## Built with

Plain HTML, CSS and JavaScript — no frameworks, no external fonts, no trackers. Works offline.

Created for **MECH6045 Applications of Nanotechnology**, The University of Hong Kong.

**Ma Jinhao** · UID 3036405983
