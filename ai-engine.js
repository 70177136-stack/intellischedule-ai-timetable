// ============================================================================
// IntelliSchedule AI Engine
// Hybrid Constraint Satisfaction (CSP + MRV + LCV) & Simulated Annealing Solver
// Enforces 08:00-18:00 window, Friday Jummah break, and zero hard clashes.
// ============================================================================

window.AI_SCHEDULER = (() => {
  const { DAYS, SLOTS, JUMMAH_SLOTS, ROOMS } = window.DEPT_DATA;

  function buildRoomMap(roomsList) {
    const list = (Array.isArray(roomsList) && roomsList.length) ? roomsList : ROOMS;
    return Object.fromEntries(list.map(r => [r.name, r]));
  }

  function expandSectionKeys(session) {
    if (session.degree === "DEPT") return [];
    if (Array.isArray(session.combinedSections) && session.combinedSections.length > 0) {
      return session.combinedSections.map(sec => `${session.degree}|${session.semester}|${sec}`);
    }
    return [`${session.degree}|${session.semester}|${session.section}`];
  }

  function normalizeTeacher(name) {
    return (name || "").trim().toLowerCase();
  }

  function isIgnoredTeacher(name) {
    const t = normalizeTeacher(name);
    return !t || t === "ee department" || t === "software engineering dept" ||
      t === "workshop faculty" || t === "islamic studies faculty" || t === "tba";
  }

  function overlaps(aStart, aEnd, bStart, bEnd) {
    return aStart < bEnd && bStart < aEnd;
  }

  function hitsJummah(day, start, end) {
    if (day !== "Friday") return false;
    return JUMMAH_SLOTS.some(slot => start <= slot && slot < end);
  }

  function detectConflicts(sessions) {
    const roomClashes = [];
    const teacherClashes = [];
    const sectionClashes = [];
    const jummahViolations = [];
    const hoursViolations = [];

    for (let i = 0; i < sessions.length; i++) {
      const a = sessions[i];
      if (a.start < 0 || a.end > SLOTS.length || a.start >= a.end) {
        hoursViolations.push({ session: a, reason: "Outside 08:00-18:00 window" });
      }
      if (hitsJummah(a.day, a.start, a.end)) {
        jummahViolations.push({ session: a, reason: "Overlaps Friday Jummah Break (13:00-14:00)" });
      }
    }

    const byDay = {};
    for (const day of DAYS) byDay[day] = [];
    for (const sess of sessions) {
      if (byDay[sess.day]) byDay[sess.day].push(sess);
    }

    for (const day of DAYS) {
      const list = byDay[day];
      for (let i = 0; i < list.length; i++) {
        const a = list[i];
        const aSecs = expandSectionKeys(a);
        const aTeacher = normalizeTeacher(a.teacher);

        for (let j = i + 1; j < list.length; j++) {
          const b = list[j];
          if (!overlaps(a.start, a.end, b.start, b.end)) continue;

          // 1. Room clash (Online Zoom can host parallel online sessions if needed, physical rooms cannot)
          if (a.room === b.room && a.room !== "Online (Zoom)") {
            roomClashes.push({ day, room: a.room, a, b });
          }

          // 2. Teacher clash
          if (!isIgnoredTeacher(a.teacher) && !isIgnoredTeacher(b.teacher) && aTeacher === normalizeTeacher(b.teacher)) {
            teacherClashes.push({ day, teacher: a.teacher, a, b });
          }

          // 3. Section clash
          const bSecs = expandSectionKeys(b);
          const sharedSec = aSecs.find(sec => bSecs.includes(sec));
          if (sharedSec) {
            sectionClashes.push({ day, section: sharedSec, a, b });
          }
        }
      }
    }

    const hardConflicts =
      roomClashes.length +
      teacherClashes.length +
      sectionClashes.length +
      jummahViolations.length +
      hoursViolations.length;

    return {
      hardConflicts,
      roomClashes,
      teacherClashes,
      sectionClashes,
      jummahViolations,
      hoursViolations
    };
  }

  function evaluateFitness(sessions, customRooms = null) {
    const conflicts = detectConflicts(sessions);
    const roomMap = buildRoomMap(customRooms);

    // Group by section -> day for compactness & spread
    const secDays = {};
    const teacherLoad = {};
    let morningWeight = 0;
    let totalClasses = 0;
    let roomMatchScore = 0;

    for (const sess of sessions) {
      if (sess.degree === "DEPT") continue;
      totalClasses++;

      // Prefer morning/midday slots (0..13) vs late afternoon (16..19)
      const mid = (sess.start + sess.end) / 2;
      if (mid <= 12) morningWeight += 1.0;
      else if (mid <= 16) morningWeight += 0.85;
      else morningWeight += 0.65;

      // Room type alignment
      const rInfo = roomMap[sess.room];
      if (!rInfo) {
        roomMatchScore += 0.8;
      } else if (sess.kind === "online" && rInfo.type === "online") {
        roomMatchScore += 1.0;
      } else if (sess.kind === "lab" && (rInfo.type === "itlab" || rInfo.type === "hwlab")) {
        roomMatchScore += 1.0;
      } else if (sess.kind === "theory" && rInfo.type === "lecture") {
        roomMatchScore += 1.0;
      } else {
        roomMatchScore += 0.82;
      }

      for (const secKey of expandSectionKeys(sess)) {
        if (!secDays[secKey]) secDays[secKey] = {};
        if (!secDays[secKey][sess.day]) secDays[secKey][sess.day] = [];
        secDays[secKey][sess.day].push(sess);
      }

      if (!isIgnoredTeacher(sess.teacher)) {
        const t = normalizeTeacher(sess.teacher);
        if (!teacherLoad[t]) teacherLoad[t] = {};
        if (!teacherLoad[t][sess.day]) teacherLoad[t][sess.day] = [];
        teacherLoad[t][sess.day].push(sess);
      }
    }

    // Student compactness: penalize big idle gaps (>1 hour) on any day
    let gapTotalSlots = 0;
    let dayCount = 0;
    let balancedDays = 0;
    for (const sec of Object.keys(secDays)) {
      for (const day of Object.keys(secDays[sec])) {
        const arr = secDays[sec][day].slice().sort((x, y) => x.start - y.start);
        dayCount++;
        if (arr.length <= 4) balancedDays++;
        for (let k = 1; k < arr.length; k++) {
          const gap = arr[k].start - arr[k - 1].end;
          if (gap > 2) gapTotalSlots += (gap - 2);
        }
      }
    }

    const compactnessPct = dayCount ? Math.max(0, 100 - (gapTotalSlots / dayCount) * 8) : 100;
    const balancePct = dayCount ? (balancedDays / dayCount) * 100 : 100;
    const morningPct = totalClasses ? (morningWeight / totalClasses) * 100 : 100;
    const roomAlignPct = totalClasses ? (roomMatchScore / totalClasses) * 100 : 100;

    // Weighted soft score
    let score = (compactnessPct * 0.35) + (balancePct * 0.25) + (morningPct * 0.20) + (roomAlignPct * 0.20);
    // Hard conflict penalty
    score = Math.max(0, Math.min(100, score - conflicts.hardConflicts * 12));

    return {
      score: Number(score.toFixed(1)),
      compactnessPct: Number(compactnessPct.toFixed(1)),
      balancePct: Number(balancePct.toFixed(1)),
      morningPct: Number(morningPct.toFixed(1)),
      roomAlignPct: Number(roomAlignPct.toFixed(1)),
      conflicts
    };
  }

  // Fast incremental occupancy index for O(1)/O(slots) clash checks during AI search
  function buildOccupancy(sessions) {
    const roomBusy = {};    // `${day}|${room}` -> Set(slot)
    const teacherBusy = {}; // `${day}|${teacherNorm}` -> Set(slot)
    const sectionBusy = {}; // `${day}|${secKey}` -> Set(slot)
    const sectionDayCourse = {}; // `${secKey}|${day}` -> Set(courseName)

    const add = (sess) => {
      if (sess.room !== "Online (Zoom)") {
        const rk = `${sess.day}|${sess.room}`;
        if (!roomBusy[rk]) roomBusy[rk] = new Set();
        for (let t = sess.start; t < sess.end; t++) roomBusy[rk].add(t);
      }
      if (!isIgnoredTeacher(sess.teacher)) {
        const tk = `${sess.day}|${normalizeTeacher(sess.teacher)}`;
        if (!teacherBusy[tk]) teacherBusy[tk] = new Set();
        for (let t = sess.start; t < sess.end; t++) teacherBusy[tk].add(t);
      }
      for (const secKey of expandSectionKeys(sess)) {
        const sk = `${sess.day}|${secKey}`;
        if (!sectionBusy[sk]) sectionBusy[sk] = new Set();
        for (let t = sess.start; t < sess.end; t++) sectionBusy[sk].add(t);

        const cdk = `${secKey}|${sess.day}`;
        if (!sectionDayCourse[cdk]) sectionDayCourse[cdk] = new Set();
        sectionDayCourse[cdk].add(sess.course);
      }
    };

    const remove = (sess) => {
      if (sess.room !== "Online (Zoom)") {
        const rk = `${sess.day}|${sess.room}`;
        if (roomBusy[rk]) {
          for (let t = sess.start; t < sess.end; t++) roomBusy[rk].delete(t);
        }
      }
      if (!isIgnoredTeacher(sess.teacher)) {
        const tk = `${sess.day}|${normalizeTeacher(sess.teacher)}`;
        if (teacherBusy[tk]) {
          for (let t = sess.start; t < sess.end; t++) teacherBusy[tk].delete(t);
        }
      }
      for (const secKey of expandSectionKeys(sess)) {
        const sk = `${sess.day}|${secKey}`;
        if (sectionBusy[sk]) {
          for (let t = sess.start; t < sess.end; t++) sectionBusy[sk].delete(t);
        }
        const cdk = `${secKey}|${sess.day}`;
        if (sectionDayCourse[cdk]) sectionDayCourse[cdk].delete(sess.course);
      }
    };

    for (const s of sessions) add(s);

    const isFree = (day, room, teacher, secKeys, start, end) => {
      if (start < 0 || end > SLOTS.length || start >= end) return false;
      if (hitsJummah(day, start, end)) return false;

      if (room !== "Online (Zoom)") {
        const rSet = roomBusy[`${day}|${room}`];
        if (rSet) {
          for (let t = start; t < end; t++) if (rSet.has(t)) return false;
        }
      }
      if (!isIgnoredTeacher(teacher)) {
        const tSet = teacherBusy[`${day}|${normalizeTeacher(teacher)}`];
        if (tSet) {
          for (let t = start; t < end; t++) if (tSet.has(t)) return false;
        }
      }
      for (const secKey of secKeys) {
        const sSet = sectionBusy[`${day}|${secKey}`];
        if (sSet) {
          for (let t = start; t < end; t++) if (sSet.has(t)) return false;
        }
      }
      return true;
    };

    return { roomBusy, teacherBusy, sectionBusy, sectionDayCourse, add, remove, isFree };
  }

  function getRoomsForType(roomType, customRooms = null) {
    const pool = (Array.isArray(customRooms) && customRooms.length) ? customRooms : ROOMS;
    if (roomType === "online") return pool.filter(r => r.type === "online");
    if (roomType === "itlab") {
      return [
        ...pool.filter(r => r.type === "itlab"),
        ...pool.filter(r => r.type === "hwlab")
      ];
    }
    if (roomType === "hwlab") {
      return [
        ...pool.filter(r => r.type === "hwlab"),
        ...pool.filter(r => r.type === "itlab")
      ];
    }
    return [
      ...pool.filter(r => r.type === "lecture"),
      ...pool.filter(r => r.type === "itlab")
    ];
  }

  function scoreCandidate(occ, secKey, day, start, end, roomObj, desiredRoomType, courseName) {
    let cost = 0;

    // 1. Room type exact match bonus
    if (roomObj.type !== desiredRoomType) cost += 25;

    // 2. Same course on same day penalty (prefer spreading across week)
    const cdk = `${secKey}|${day}`;
    if (occ.sectionDayCourse[cdk] && occ.sectionDayCourse[cdk].has(courseName)) {
      cost += 90;
    }

    // 3. Time of day preference (08:00-15:30 preferred over 16:30-18:00)
    if (start >= 16) cost += 18;
    else if (start >= 14) cost += 6;
    else if (start >= 2 && start <= 10) cost -= 3; // prime morning/midday

    // 4. Compactness: check existing busy slots for this section on this day
    const sSet = occ.sectionBusy[`${day}|${secKey}`];
    if (sSet && sSet.size > 0) {
      let minBusy = 20, maxBusy = -1;
      for (const t of sSet) {
        if (t < minBusy) minBusy = t;
        if (t > maxBusy) maxBusy = t;
      }
      // Prefer placing adjacent or with <= 1 hour gap
      let dist = 0;
      if (end <= minBusy) dist = minBusy - end;
      else if (start >= maxBusy + 1) dist = start - (maxBusy + 1);
      cost += dist * 4;

      // Penalize overloaded day (> 10 slots = 5 hours already)
      if (sSet.size >= 10) cost += 14;
    } else {
      // Fresh day is balanced
      cost -= 4;
    }

    // 5. Prefer standard aligned start times (e.g. 08:00, 09:30, 11:00, 12:30, 14:00, 15:30)
    if (start % 3 === 0 || start === 1 || start === 6 || start === 12) {
      cost -= 2;
    }

    return cost;
  }

  /**
   * Main AI Model Entry Point:
   * Schedules one or many student sections simultaneously using Global CSP (MRV + LCV)
   * followed by Simulated Annealing refinement.
   */
  function scheduleDepartmentBatchAI(existingSessions, sectionSpecs, customRooms = null) {
    const t0 = performance.now();
    const roomsPool = (Array.isArray(customRooms) && customRooms.length) ? customRooms : ROOMS;
    const roomMap = buildRoomMap(roomsPool);
    const baseSessions = existingSessions.map(x => ({ ...x }));
    const occ = buildOccupancy(baseSessions);

    const tasks = [];
    let seqId = 1;
    for (const spec of sectionSpecs) {
      const { degree, semester, section, allowedDays, courses } = spec;
      const secKey = `${degree}|${semester}|${section}`;
      const daysPool = (allowedDays && allowedDays.length) ? allowedDays : ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
      (courses || []).forEach((c) => {
        const count = Math.max(1, Number(c.sessionsPerWeek) || 1);
        for (let k = 0; k < count; k++) {
          tasks.push({
            taskId: `ai-${Date.now()}-${seqId++}`,
            degree,
            semester,
            section,
            secKey,
            daysPool,
            course: c.course,
            teacher: c.teacher || "TBA",
            roomType: c.roomType || "lecture",
            slots: Math.max(1, Math.min(8, Number(c.slots) || 3)),
            kind: c.roomType === "online" ? "online" : (c.roomType === "itlab" || c.roomType === "hwlab" ? "lab" : "theory")
          });
        }
      });
    }

    const countValidPlacements = (task) => {
      const candidateRooms = getRoomsForType(task.roomType, roomsPool);
      let count = 0;
      for (const day of task.daysPool) {
        for (let start = 0; start <= SLOTS.length - task.slots; start++) {
          const end = start + task.slots;
          if (hitsJummah(day, start, end)) continue;
          for (const r of candidateRooms) {
            if (occ.isFree(day, r.name, task.teacher, [task.secKey], start, end)) {
              count++;
              if (count > 100) return count;
            }
          }
        }
      }
      return count;
    };

    const remaining = tasks.map(t => ({ ...t, mrv: countValidPlacements(t) }));
    remaining.sort((a, b) => (a.mrv - b.mrv) || (b.slots - a.slots));

    const placed = [];
    const unplaced = [];
    const explanations = [];

    for (const task of remaining) {
      const candidateRooms = getRoomsForType(task.roomType, roomsPool);
      let bestCandidate = null;
      let bestCost = Infinity;
      let candidateCount = 0;

      for (const day of task.daysPool) {
        for (let start = 0; start <= SLOTS.length - task.slots; start++) {
          const end = start + task.slots;
          if (hitsJummah(day, start, end)) continue;

          for (const r of candidateRooms) {
            if (!occ.isFree(day, r.name, task.teacher, [task.secKey], start, end)) continue;
            candidateCount++;
            const cost = scoreCandidate(occ, task.secKey, day, start, end, r, task.roomType, task.course);
            if (cost < bestCost) {
              bestCost = cost;
              bestCandidate = { day, start, end, room: r.name };
            }
          }
        }
      }

      if (bestCandidate) {
        const newSess = {
          id: task.taskId,
          day: bestCandidate.day,
          room: bestCandidate.room,
          start: bestCandidate.start,
          end: bestCandidate.end,
          course: task.course,
          degree: task.degree,
          semester: task.semester,
          section: task.section,
          combinedSections: null,
          teacher: task.teacher,
          kind: task.kind,
          _daysPool: task.daysPool,
          source: "AI Generated (CSP+SA)"
        };
        occ.add(newSess);
        placed.push(newSess);
        explanations.push({
          sectionLabel: `${task.semester} ${task.degree} ${task.section}`,
          course: task.course,
          day: bestCandidate.day,
          time: `${SLOTS[bestCandidate.start].split("-")[0]} - ${SLOTS[bestCandidate.end - 1].split("-")[1]}`,
          room: bestCandidate.room,
          mrvDomain: candidateCount,
          reason: `MRV domain=${candidateCount} valid slots; cost=${bestCost.toFixed(1)} (0 clashes)`
        });
      } else {
        unplaced.push(task);
      }
    }

    // Phase 2: Simulated Annealing Local Search Refinement
    const fitnessHistory = [];
    const currentEval = evaluateFitness([...baseSessions, ...placed], roomsPool);
    const fitnessBefore = currentEval.score;
    fitnessHistory.push({ iter: 0, score: currentEval.score });

    let bestPlaced = placed.map(x => ({ ...x }));
    let bestScore = currentEval.score;
    let temp = 4.0;
    const iterations = placed.length > 0 ? Math.min(280, Math.max(120, placed.length * 4)) : 0;

    for (let iter = 1; iter <= iterations; iter++) {
      const idx = Math.floor(Math.random() * placed.length);
      const target = placed[idx];
      const secKey = `${target.degree}|${target.semester}|${target.section}`;
      const desiredType = target.kind === "online" ? "online" : (target.kind === "lab" ? (roomMap[target.room]?.type || "itlab") : "lecture");
      const candidateRooms = getRoomsForType(desiredType, roomsPool);
      const dPool = target._daysPool || ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

      const randDay = dPool[Math.floor(Math.random() * dPool.length)];
      const duration = target.end - target.start;
      const randStart = Math.floor(Math.random() * (SLOTS.length - duration + 1));
      const randEnd = randStart + duration;
      const randRoom = candidateRooms[Math.floor(Math.random() * candidateRooms.length)];

      occ.remove(target);
      if (occ.isFree(randDay, randRoom.name, target.teacher, [secKey], randStart, randEnd)) {
        const oldCost = scoreCandidate(occ, secKey, target.day, target.start, target.end, roomMap[target.room] || randRoom, desiredType, target.course);
        const newCost = scoreCandidate(occ, secKey, randDay, randStart, randEnd, randRoom, desiredType, target.course);
        const delta = newCost - oldCost;

        if (delta <= 0 || Math.random() < Math.exp(-delta / Math.max(0.1, temp))) {
          target.day = randDay;
          target.start = randStart;
          target.end = randEnd;
          target.room = randRoom.name;
          occ.add(target);

          if (iter % 15 === 0 || delta < 0) {
            const evalNow = evaluateFitness([...baseSessions, ...placed], roomsPool);
            if (evalNow.score > bestScore && evalNow.conflicts.hardConflicts === 0) {
              bestScore = evalNow.score;
              bestPlaced = placed.map(x => ({ ...x }));
            }
          }
        } else {
          occ.add(target);
        }
      } else {
        occ.add(target);
      }

      if (iter % 20 === 0) {
        fitnessHistory.push({ iter, score: bestScore });
      }
      temp *= 0.97;
    }

    // Strip internal _daysPool helper
    const cleanedPlaced = bestPlaced.map(({ _daysPool, ...rest }) => rest);
    const finalSessions = [...baseSessions, ...cleanedPlaced];
    const finalEval = evaluateFitness(finalSessions, roomsPool);
    if (fitnessHistory[fitnessHistory.length - 1].score < finalEval.score) {
      fitnessHistory.push({ iter: iterations, score: finalEval.score });
    }

    const solverTimeMs = Math.max(1, Math.round(performance.now() - t0));

    return {
      newSessions: cleanedPlaced,
      allSessions: finalSessions,
      fitnessBefore,
      fitnessAfter: finalEval.score,
      evaluation: finalEval,
      fitnessHistory,
      solverTimeMs,
      unplacedCourses: unplaced,
      explanations
    };
  }

  function scheduleNewSectionAI(existingSessions, spec, customRooms = null) {
    return scheduleDepartmentBatchAI(existingSessions, [spec], customRooms);
  }

  /**
   * Re-optimizes movable sessions across the entire department using Simulated Annealing
   * while guaranteeing 0 hard conflicts and preserving Jummah & Reserved blocks.
   */
  function reoptimizeDepartmentAI(sessions, customRooms = null) {
    const t0 = performance.now();
    const roomsPool = (Array.isArray(customRooms) && customRooms.length) ? customRooms : ROOMS;
    const roomMap = buildRoomMap(roomsPool);
    const working = sessions.map(x => ({ ...x }));
    const occ = buildOccupancy(working);
    const initialEval = evaluateFitness(working, roomsPool);
    const fitnessHistory = [{ iter: 0, score: initialEval.score }];

    const movableIndices = working
      .map((s, i) => (s.degree !== "DEPT" && !s.combinedSections ? i : -1))
      .filter(i => i >= 0);

    let bestState = working.map(x => ({ ...x }));
    let bestScore = initialEval.score;
    const regularDays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
    let temp = 3.5;

    for (let iter = 1; iter <= 200; iter++) {
      if (movableIndices.length === 0) break;
      const idx = movableIndices[Math.floor(Math.random() * movableIndices.length)];
      const target = working[idx];
      const secKeys = expandSectionKeys(target);
      const secKey = secKeys[0];
      const duration = target.end - target.start;
      const isWeekendSec = target.section === "Sec D" && (target.day === "Saturday" || target.day === "Sunday");
      const dayPool = isWeekendSec ? ["Saturday", "Sunday"] : regularDays;

      const desiredType = target.kind === "online" ? "online" : (target.kind === "lab" ? (roomMap[target.room]?.type || "itlab") : "lecture");
      const rooms = getRoomsForType(desiredType, roomsPool);

      const candDay = dayPool[Math.floor(Math.random() * dayPool.length)];
      const candStart = Math.floor(Math.random() * (SLOTS.length - duration + 1));
      const candEnd = candStart + duration;
      const candRoom = rooms[Math.floor(Math.random() * rooms.length)];

      occ.remove(target);
      if (occ.isFree(candDay, candRoom.name, target.teacher, secKeys, candStart, candEnd)) {
        const oldCost = scoreCandidate(occ, secKey, target.day, target.start, target.end, roomMap[target.room] || candRoom, desiredType, target.course);
        const newCost = scoreCandidate(occ, secKey, candDay, candStart, candEnd, candRoom, desiredType, target.course);
        const delta = newCost - oldCost;

        if (delta <= 0 || Math.random() < Math.exp(-delta / Math.max(0.1, temp))) {
          target.day = candDay;
          target.start = candStart;
          target.end = candEnd;
          target.room = candRoom.name;
          occ.add(target);
        } else {
          occ.add(target);
        }
      } else {
        occ.add(target);
      }

      if (iter % 20 === 0) {
        const evalNow = evaluateFitness(working, roomsPool);
        if (evalNow.conflicts.hardConflicts === 0 && evalNow.score > bestScore) {
          bestScore = evalNow.score;
          bestState = working.map(x => ({ ...x }));
        }
        fitnessHistory.push({ iter, score: bestScore });
      }
      temp *= 0.96;
    }

    const finalEval = evaluateFitness(bestState, roomsPool);
    const solverTimeMs = Math.max(1, Math.round(performance.now() - t0));

    return {
      allSessions: bestState,
      fitnessBefore: initialEval.score,
      fitnessAfter: finalEval.score,
      evaluation: finalEval,
      fitnessHistory,
      solverTimeMs
    };
  }

  function findBestSingleSlotAI(sessions, params, customRooms = null) {
    const { degree, semester, section, course, teacher, roomType, slots, preferredDays } = params;
    const secKey = `${degree}|${semester}|${section}`;
    const occ = buildOccupancy(sessions);
    const rooms = getRoomsForType(roomType || "lecture", customRooms);
    const daysPool = (preferredDays && preferredDays.length) ? preferredDays : ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const dur = Math.max(1, Math.min(8, Number(slots) || 3));

    const suggestions = [];
    for (const day of daysPool) {
      for (let start = 0; start <= SLOTS.length - dur; start++) {
        const end = start + dur;
        if (hitsJummah(day, start, end)) continue;
        for (const r of rooms) {
          if (occ.isFree(day, r.name, teacher, [secKey], start, end)) {
            const cost = scoreCandidate(occ, secKey, day, start, end, r, roomType || "lecture", course);
            suggestions.push({
              day,
              start,
              end,
              room: r.name,
              cost,
              timeLabel: `${SLOTS[start].split("-")[0]} - ${SLOTS[end - 1].split("-")[1]}`
            });
            break; // top room per day+start
          }
        }
      }
    }

    suggestions.sort((a, b) => a.cost - b.cost);
    return suggestions.slice(0, 6);
  }

  return {
    expandSectionKeys,
    detectConflicts,
    evaluateFitness,
    scheduleNewSectionAI,
    scheduleDepartmentBatchAI,
    reoptimizeDepartmentAI,
    findBestSingleSlotAI
  };
})();
