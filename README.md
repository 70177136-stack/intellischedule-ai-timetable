# IntelliSchedule AI — Department of Intelligent Systems Timetable Management

An AI-powered **University Department Timetable Management System** built for the **Department of Intelligent Systems** (Fall 2026 Version 1.9 baseline), enforcing the **08:00 AM – 06:00 PM** operating window and **Friday Jummah Break (13:00–14:00)**.

## Live Public Dashboard
- **Live Web App (GitHub Pages):** `https://70177136-stack.github.io/intellischedule-ai-timetable/`

## AI Model Architecture
The scheduling engine solves the university course timetabling problem $(D \times T \times R)$ where $|D|=7$ days, $|T|=20$ half-hour slots (`08:00–18:00`), and $|R|=26$ rooms/labs using a two-stage hybrid AI pipeline:

1. **Stage 1 — Constraint Satisfaction Problem (CSP) with MRV + LCV**
   - Orders unscheduled courses/labs using **Minimum Remaining Values (MRV)** so constrained 2.5–3h hardware/IT labs and shared faculty are placed first.
   - Evaluates valid `(Day, Time, Room)` candidates using **Least Constraining Value (LCV)** and soft-constraint scoring.
2. **Stage 2 — Simulated Annealing Metaheuristic**
   - Refines placements over cooling iterations to maximize **Schedule Fitness %** (minimizing student idle gaps, balancing daily workload, and prioritizing morning/midday slots).

### Enforced Constraints
- **0 Section Clashes** (including combined sections such as `5th BSES Sec A+B+C+D` and `Pre-Calculus`).
- **0 Teacher Clashes** across all degrees (`BSRAI`, `BSES`, custom programs).
- **0 Room / Lab Overlaps** across all 26 Lecture Rooms, IT Labs, and Engineering Labs.
- **Operating Window:** Strictly `08:00 – 18:00`.
- **Friday Jummah Break:** `13:00 – 14:00` protected across the entire department.

## Features
- **AI Section Builder:** Add any new Degree, Semester, and Section (with auto-loaded degree curriculum or custom courses) and generate a conflict-free timetable in milliseconds.
- **Student Section View:** Filter by Degree → Semester → Section, export to `.csv` or `.ics` calendar, or print a clean student timetable card.
- **Master Department Grid (PDF Style):** Full room-by-time matrix (`08:00–18:00`) color-coded by semester.
- **Faculty & Free Room Finder:** Inspect any instructor's weekly load or find unoccupied rooms/labs at any hour.
- **AI Analytics & Clash Audit:** Interactive Chart.js telemetry for hourly load, room utilization, and Simulated Annealing convergence.

## Files
- `index.html`, `app.js`, `ai-engine.js`, `data.js` — Interactive browser-based AI Timetable Dashboard.
- `ai_timetable_solver.py` — Standalone Python CSP + Simulated Annealing solver implementation.
