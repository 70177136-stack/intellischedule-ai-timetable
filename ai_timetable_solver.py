"""
IntelliSchedule AI — Department of Intelligent Systems Timetable Solver (Python)
================================================================================
Real-life AI Problem Solver using:
  1. Constraint Satisfaction Problem (CSP) with MRV (Minimum Remaining Values)
     and LCV (Least Constraining Value) heuristics.
  2. Simulated Annealing (SA) metaheuristic to optimize soft constraints
     (student compactness, daily workload balance, morning/midday preference).

University Operating Window: 08:00 - 18:00 (20 slots of 30 minutes each).
Friday Jummah Break: 13:00 - 14:00 (slots 10 and 11) strictly blocked.
"""

from __future__ import annotations
import math
import random
import time
from dataclasses import dataclass, field
from typing import Dict, List, Optional, Set, Tuple

DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
SLOTS = [
    "08:00-08:30", "08:30-09:00", "09:00-09:30", "09:30-10:00",
    "10:00-10:30", "10:30-11:00", "11:00-11:30", "11:30-12:00",
    "12:00-12:30", "12:30-13:00", "13:00-13:30", "13:30-14:00",
    "14:00-14:30", "14:30-15:00", "15:00-15:30", "15:30-16:00",
    "16:00-16:30", "16:30-17:00", "17:00-17:30", "17:30-18:00",
]
JUMMAH_SLOTS = {10, 11}  # Friday 13:00 - 14:00


@dataclass
class Room:
    name: str
    room_type: str  # "lecture" | "itlab" | "hwlab" | "online"
    capacity: int = 50


@dataclass
class CourseTask:
    course: str
    degree: str
    semester: str
    section: str
    teacher: str
    room_type: str
    duration_slots: int  # e.g. 3 for 1.5h lecture, 5 for 2.5h lab


@dataclass
class ScheduledSession:
    day: str
    start: int
    end: int
    room: str
    course: str
    degree: str
    semester: str
    section: str
    teacher: str
    room_type: str

    @property
    def section_key(self) -> str:
        return f"{self.degree}|{self.semester}|{self.section}"

    def time_label(self) -> str:
        return f"{SLOTS[self.start].split('-')[0]} - {SLOTS[self.end - 1].split('-')[1]}"


class OccupancyIndex:
    """Fast O(duration) clash checker across Rooms, Teachers, and Sections."""

    def __init__(self, sessions: List[ScheduledSession]) -> None:
        self.room_busy: Dict[Tuple[str, str], Set[int]] = {}
        self.teacher_busy: Dict[Tuple[str, str], Set[int]] = {}
        self.section_busy: Dict[Tuple[str, str], Set[int]] = {}
        self.section_day_courses: Dict[Tuple[str, str], Set[str]] = {}
        for sess in sessions:
            self.add(sess)

    @staticmethod
    def _hits_jummah(day: str, start: int, end: int) -> bool:
        return day == "Friday" and any(start <= s < end for s in JUMMAH_SLOTS)

    def is_free(self, day: str, room: str, teacher: str, sec_key: str, start: int, end: int) -> bool:
        if start < 0 or end > len(SLOTS) or start >= end:
            return False
        if self._hits_jummah(day, start, end):
            return False

        rng = range(start, end)
        if room != "Online (Zoom)":
            if any(t in self.room_busy.get((day, room), set()) for t in rng):
                return False
        t_norm = teacher.strip().lower()
        if t_norm and t_norm not in {"tba", "faculty"}:
            if any(t in self.teacher_busy.get((day, t_norm), set()) for t in rng):
                return False
        if any(t in self.section_busy.get((day, sec_key), set()) for t in rng):
            return False
        return True

    def add(self, s: ScheduledSession) -> None:
        rng = set(range(s.start, s.end))
        if s.room != "Online (Zoom)":
            self.room_busy.setdefault((s.day, s.room), set()).update(rng)
        t_norm = s.teacher.strip().lower()
        if t_norm and t_norm not in {"tba", "faculty"}:
            self.teacher_busy.setdefault((s.day, t_norm), set()).update(rng)
        self.section_busy.setdefault((s.day, s.section_key), set()).update(rng)
        self.section_day_courses.setdefault((s.section_key, s.day), set()).add(s.course)

    def remove(self, s: ScheduledSession) -> None:
        rng = set(range(s.start, s.end))
        if s.room != "Online (Zoom)":
            self.room_busy.get((s.day, s.room), set()).difference_update(rng)
        t_norm = s.teacher.strip().lower()
        if t_norm:
            self.teacher_busy.get((s.day, t_norm), set()).difference_update(rng)
        self.section_busy.get((s.day, s.section_key), set()).difference_update(rng)
        self.section_day_courses.get((s.section_key, s.day), set()).discard(s.course)


def soft_cost(occ: OccupancyIndex, sec_key: str, day: str, start: int, end: int, room: Room, desired_type: str, course: str) -> float:
    cost = 0.0
    if room.room_type != desired_type:
        cost += 25.0
    if course in occ.section_day_courses.get((sec_key, day), set()):
        cost += 90.0
    if start >= 16:
        cost += 18.0
    elif start >= 14:
        cost += 6.0
    elif 2 <= start <= 10:
        cost -= 3.0

    busy = occ.section_busy.get((day, sec_key), set())
    if busy:
        min_b, max_b = min(busy), max(busy)
        gap = (min_b - end) if end <= min_b else ((start - (max_b + 1)) if start > max_b else 0)
        cost += max(0, gap) * 4.0
        if len(busy) >= 10:
            cost += 14.0
    else:
        cost -= 4.0
    return cost


def solve_section_timetable(
    existing: List[ScheduledSession],
    tasks: List[CourseTask],
    rooms: List[Room],
    allowed_days: Optional[List[str]] = None,
    sa_iterations: int = 150,
) -> Tuple[List[ScheduledSession], List[CourseTask], float]:
    """Schedules a student section with CSP (MRV + LCV) + Simulated Annealing."""
    t0 = time.perf_counter()
    days_pool = allowed_days or ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]
    occ = OccupancyIndex(existing)

    def rooms_for(rt: str) -> List[Room]:
        primary = [r for r in rooms if r.room_type == rt]
        fallback = [r for r in rooms if r.room_type != rt and r.room_type != "online"]
        return primary + fallback if rt != "online" else primary

    # Phase 1: MRV ordering (fewest valid slots first)
    def mrv_count(task: CourseTask) -> int:
        sec_key = f"{task.degree}|{task.semester}|{task.section}"
        cand_rooms = rooms_for(task.room_type)
        cnt = 0
        for d in days_pool:
            for st in range(len(SLOTS) - task.duration_slots + 1):
                en = st + task.duration_slots
                for r in cand_rooms:
                    if occ.is_free(d, r.name, task.teacher, sec_key, st, en):
                        cnt += 1
                        if cnt > 100:
                            return cnt
        return cnt

    ordered_tasks = sorted(tasks, key=lambda t: (mrv_count(t), -t.duration_slots))
    placed: List[ScheduledSession] = []
    unplaced: List[CourseTask] = []

    for task in ordered_tasks:
        sec_key = f"{task.degree}|{task.semester}|{task.section}"
        best_opt = None
        best_cost = float("inf")
        for d in days_pool:
            for st in range(len(SLOTS) - task.duration_slots + 1):
                en = st + task.duration_slots
                for r in rooms_for(task.room_type):
                    if not occ.is_free(d, r.name, task.teacher, sec_key, st, en):
                        continue
                    c = soft_cost(occ, sec_key, d, st, en, r, task.room_type, task.course)
                    if c < best_cost:
                        best_cost = c
                        best_opt = (d, st, en, r)

        if best_opt:
            d, st, en, r = best_opt
            sess = ScheduledSession(d, st, en, r.name, task.course, task.degree, task.semester, task.section, task.teacher, task.room_type)
            occ.add(sess)
            placed.append(sess)
        else:
            unplaced.append(task)

    # Phase 2: Simulated Annealing refinement
    room_map = {r.name: r for r in rooms}
    temp = 4.0
    for _ in range(sa_iterations):
        if not placed:
            break
        target = random.choice(placed)
        dur = target.end - target.start
        d_new = random.choice(days_pool)
        st_new = random.randint(0, len(SLOTS) - dur)
        en_new = st_new + dur
        r_new = random.choice(rooms_for(target.room_type))

        occ.remove(target)
        if occ.is_free(d_new, r_new.name, target.teacher, target.section_key, st_new, en_new):
            old_c = soft_cost(occ, target.section_key, target.day, target.start, target.end, room_map[target.room], target.room_type, target.course)
            new_c = soft_cost(occ, target.section_key, d_new, st_new, en_new, r_new, target.room_type, target.course)
            delta = new_c - old_c
            if delta <= 0 or random.random() < math.exp(-delta / max(0.1, temp)):
                target.day, target.start, target.end, target.room = d_new, st_new, en_new, r_new.name
        occ.add(target)
        temp *= 0.96

    elapsed_ms = (time.perf_counter() - t0) * 1000.0
    return placed, unplaced, elapsed_ms


if __name__ == "__main__":
    sample_rooms = [
        Room("ITC-303", "lecture"), Room("E2-303", "lecture"), Room("E2-304", "lecture"),
        Room("ITLAB E1-205", "itlab"), Room("ITLAB E1-206", "itlab"),
        Room("Electrical Circuits Lab E1-107", "hwlab"), Room("Embedded Systems LAB E1-106", "hwlab"),
    ]
    sample_tasks = [
        CourseTask("ICT and Programming", "BSRAI", "1st", "Sec E", "Ms. Samawal Razi", "lecture", 3),
        CourseTask("ICT and Programming (Lab)", "BSRAI", "1st", "Sec E", "Ms. Samawal Razi", "itlab", 5),
        CourseTask("Linear Circuit and Network Analysis", "BSRAI", "1st", "Sec E", "Hafiz Abubaker Shakoor", "lecture", 3),
        CourseTask("Linear Circuit and Network Analysis (Lab)", "BSRAI", "1st", "Sec E", "Mr. Abaid ur Rehman", "hwlab", 5),
        CourseTask("Calculus and Analytical Geometry", "BSRAI", "1st", "Sec E", "Ms. Nighat Batool", "lecture", 3),
    ]
    scheduled, missed, ms = solve_section_timetable([], sample_tasks, sample_rooms)
    print(f"Solved {len(scheduled)}/{len(sample_tasks)} classes in {ms:.2f} ms (unplaced={len(missed)}):")
    for s in sorted(scheduled, key=lambda x: (DAYS.index(x.day), x.start)):
        print(f"  {s.day:9s} | {s.time_label()} | {s.room:30s} | {s.course} ({s.teacher})")
