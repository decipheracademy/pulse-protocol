// ============ PULSE PROTOCOL — GAME ENGINE ============

const Game = (() => {
  let state = {
    agentName: "",
    sessionCode: "",
    bandIdx: 0,
    gradeLabel: "",
    zoneIdx: 0,          // 0,1,2 -> ZONES array index
    score: 0,
    combo: 0,
    comboMultiplier: 1,
    zoneResults: [],      // {base, comboBonus, speedBonus, total, stars, name}
    achievements: new Set(),
    timerHandle: null,
    timeRemaining: 0,
    zoneTotalTime: 0,
    paused: false,
    zoneStartTs: 0,
    zoneWrongCount: 0,
    zoneCorrectCount: 0,
    zoneTargetCount: 0,   // for star calc
    zoneActive: null,     // controller object for the active zone (has .cleanup())
    missionStartTs: 0
  };

  const $ = id => document.getElementById(id);
  const show = id => { $(id).classList.remove("hidden"); };
  const hide = id => { $(id).classList.add("hidden"); };
  const allScreens = ["screen-home","screen-session","screen-band","screen-brief","screen-zone","screen-zoneresult","screen-final"];
  function showScreen(id) {
    allScreens.forEach(s => hide(s));
    show(id);
  }

  // ---------- BAND SELECT (12 individual grade buttons, sharing 6 bands of content) ----------
  function buildBandGrid() {
    const grid = $("bandGrid");
    grid.innerHTML = "";
    GRADES.forEach((g, i) => {
      const card = document.createElement("button");
      card.className = "band-card";
      card.innerHTML = `<div class="band-num disp">${g.grade.toUpperCase()}</div>`;
      card.onclick = () => { Audio2.tap(); selectBand(g.bandIdx, g.grade); };
      grid.appendChild(card);
    });
  }

  function selectBand(i, gradeLabel) {
    state.bandIdx = i;
    state.gradeLabel = gradeLabel;
    state.zoneIdx = 0;
    state.score = 0;
    state.combo = 0;
    state.comboMultiplier = 1;
    state.zoneResults = [];
    state.achievements = new Set();
    updateHud();
    buildBriefing();
    showScreen("screen-brief");
  }

  function buildBriefing() {
    $("briefText").innerHTML = BRIEF_TEXT;
    const rail = $("zoneRail");
    rail.innerHTML = "";
    const icons = ["🔐","🔍","📡"];
    ZONES.forEach((z, i) => {
      const node = document.createElement("div");
      node.className = "rail-node";
      node.textContent = icons[i];
      node.id = "rail-" + z.n;
      rail.appendChild(node);
    });
  }

  function updateRail() {
    ZONES.forEach((z, i) => {
      const node = $("rail-" + z.n);
      if (!node) return;
      node.classList.remove("done", "active");
      if (i < state.zoneIdx) node.classList.add("done");
      else if (i === state.zoneIdx) node.classList.add("active");
    });
  }

  // ---------- HUD ----------
  function updateHud() {
    const scoreEl = $("hudScore");
    scoreEl.textContent = Math.max(0, Math.round(state.score));
    scoreEl.classList.remove("bump"); void scoreEl.offsetWidth; scoreEl.classList.add("bump");
    const comboPct = Math.min(100, (state.combo / 10) * 100);
    $("comboFill").style.width = comboPct + "%";
    $("comboLabel").textContent = state.combo >= 3 ? `COMBO x${state.comboMultiplier.toFixed(1)}` : "COMBO";
  }

  function addScore(base, isCorrect) {
    if (isCorrect) {
      state.combo++;
      state.comboMultiplier = state.combo >= 10 ? 2.0 : state.combo >= 6 ? 1.5 : state.combo >= 3 ? 1.2 : 1.0;
      const gained = Math.round(base * state.comboMultiplier);
      state.score += gained;
      state.zoneCorrectCount++;
      if (state.combo === 3 || state.combo === 6 || state.combo === 10) Audio2.comboMilestone();
    } else {
      const bandPenalty = [2,2,3,3,4,4][state.bandIdx] || 2;
      state.score = Math.max(0, state.score - bandPenalty);
      state.combo = 0;
      state.comboMultiplier = 1;
      state.zoneWrongCount++;
    }
    updateHud();
  }

  // ---------- COUNTDOWN ----------
  function runCountdown(cb) {
    const ov = $("countdownOv"), num = $("countdownNum");
    show("countdownOv");
    let n = 3;
    num.textContent = n; num.style.animation = "none"; void num.offsetWidth; num.style.animation = "";
    Audio2.countdownBeep(false);
    const iv = setInterval(() => {
      n--;
      if (n > 0) {
        num.textContent = n;
        num.style.animation = "none"; void num.offsetWidth; num.style.animation = "";
        Audio2.countdownBeep(false);
      } else {
        num.textContent = "GO";
        num.style.animation = "none"; void num.offsetWidth; num.style.animation = "";
        Audio2.countdownBeep(true);
        clearInterval(iv);
        setTimeout(() => { hide("countdownOv"); cb(); }, 500);
      }
    }, 700);
  }

  // ---------- ZONE LIFECYCLE ----------
  function startZone(n) {
    state.zoneIdx = n - 1;
    if (n === 1) state.missionStartTs = Date.now();
    updateRail();
    showScreen("screen-zone");
    const zoneDef = ZONES[state.zoneIdx];
    $("zoneName").textContent = zoneDef.name;
    $("zoneHint").textContent = zoneDef.hint;
    $("zoneBody").innerHTML = "";
    state.zoneWrongCount = 0;
    state.zoneCorrectCount = 0;

    runCountdown(() => {
      Audio2.whoosh();
      state.zoneTotalTime = zoneDef.time;
      state.timeRemaining = zoneDef.time;
      state.zoneStartTs = Date.now();
      startTimer();
      const band = BANDS[state.bandIdx];
      if (zoneDef.key === "sudoku") state.zoneActive = ZoneSudoku.init(band, onZoneComplete);
      else if (zoneDef.key === "spot") state.zoneActive = ZoneSpot.init(band, onZoneComplete);
      else if (zoneDef.key === "cipher") state.zoneActive = ZoneCipher.init(band, onZoneComplete);
    });
  }

  function startTimer() {
    clearInterval(state.timerHandle);
    updateTimerRing();
    state.timerHandle = setInterval(() => {
      if (state.paused) return;
      state.timeRemaining--;
      updateTimerRing();
      if (state.timeRemaining <= 10 && state.timeRemaining > 0) Audio2.lowTimeHeartbeat();
      if (state.timeRemaining <= 0) {
        clearInterval(state.timerHandle);
        Audio2.zoneTimeout();
        if (state.zoneActive && state.zoneActive.forceComplete) {
          state.zoneActive.forceComplete(true);
        } else {
          onZoneComplete({ timedOut: true, found: 0, totalTargets: 1 });
        }
      }
    }, 1000);
  }

  function updateTimerRing() {
    const ring = $("timerRing");
    const circumference = 113;
    const pct = Math.max(0, state.timeRemaining / state.zoneTotalTime);
    ring.style.strokeDashoffset = circumference * (1 - pct);
    ring.classList.remove("warn", "danger");
    if (pct <= 0.15) ring.classList.add("danger");
    else if (pct <= 0.35) ring.classList.add("warn");
    $("timerNum").textContent = Math.max(0, state.timeRemaining);
  }

  function onZoneComplete(result) {
    clearInterval(state.timerHandle);
    if (state.zoneActive && state.zoneActive.cleanup) state.zoneActive.cleanup();
    const elapsed = state.zoneTotalTime - state.timeRemaining;
    const timeRatio = state.timeRemaining / state.zoneTotalTime;
    const zoneDef = ZONES[state.zoneIdx];

    const totalTargets = result.totalTargets || 1;
    const found = result.found != null ? result.found : state.zoneCorrectCount;
    const completion = Math.min(1, found / totalTargets);

    const base = Math.round(completion * 100 * (0.9 + state.bandIdx * 0.08));
    const comboBonus = Math.round(base * (state.comboMultiplier - 1));
    const speedBonus = completion >= 0.999 ? Math.round(timeRatio * 60) : 0;
    const total = base + comboBonus + speedBonus;

    state.score += total;
    updateHud();

    let stars = 1;
    if (completion >= 0.999 && state.zoneWrongCount === 0) stars = 3;
    else if (completion >= 0.7) stars = 2;

    if (state.zoneWrongCount === 0 && completion >= 0.999) unlockAchievement("Flawless — " + zoneDef.name.split("—")[1].trim());
    if (timeRatio > 0.4 && completion >= 0.999) unlockAchievement("Speed Demon");

    state.zoneResults.push({ name: zoneDef.name, base, comboBonus, speedBonus, total, stars });

    Audio2.zoneComplete();
    showZoneResult({ base, comboBonus, speedBonus, total, stars, timedOut: !!result.timedOut });
  }

  function unlockAchievement(name) {
    if (!state.achievements.has(name)) {
      state.achievements.add(name);
      Audio2.achievement();
    }
  }

  function showZoneResult(r) {
    $("zrTitle").textContent = r.timedOut ? "TIME'S UP — FRAGMENT PARTIALLY RECOVERED" : "FRAGMENT RECOVERED";
    $("zrStars").textContent = "★".repeat(r.stars) + "☆".repeat(3 - r.stars);
    $("zrBase").textContent = r.base;
    $("zrCombo").textContent = "+" + r.comboBonus;
    $("zrSpeed").textContent = "+" + r.speedBonus;
    $("zrTotal").textContent = r.total;
    $("zrNextBtn").textContent = state.zoneIdx < ZONES.length - 1 ? "CONTINUE" : "VIEW RESULTS";
    showScreen("screen-zoneresult");
  }

  function nextZone() {
    if (state.zoneIdx < ZONES.length - 1) {
      startZone(state.zoneIdx + 2); // zoneIdx is 0-based (just-finished zone); +2 gives the next 1-based zone number
    } else {
      finishMission();
    }
  }

  // Deterministic short hash -> verification code. Same inputs always produce the same code,
  // so a result card that's been edited (score/time changed in a screenshot) won't match on recheck.
  function generateVerifyCode(sessionCode, name, gradeLabel, score, timeSec) {
    const str = `${sessionCode}|${name.toUpperCase()}|${gradeLabel}|${score}|${timeSec}`;
    let hash = 5381;
    for (let i = 0; i < str.length; i++) {
      hash = ((hash * 33) ^ str.charCodeAt(i)) >>> 0;
    }
    const code = hash.toString(36).toUpperCase().padStart(6, "0").slice(-6);
    return code.slice(0, 3) + "-" + code.slice(3, 6);
  }

  function formatTime(sec) {
    const m = Math.floor(sec / 60), s = sec % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  }

  function finishMission() {
    updateRail();
    const totalScore = Math.max(0, Math.round(state.score));
    const totalStars = state.zoneResults.reduce((a, r) => a + r.stars, 0);
    const maxStars = ZONES.length * 3;
    let grade = "C";
    if (totalStars === maxStars) grade = "S";
    else if (totalStars >= maxStars - 2) grade = "A";
    else if (totalStars >= maxStars - 4) grade = "B";

    const totalTimeSec = Math.max(1, Math.round((Date.now() - state.missionStartTs) / 1000));
    const verifyCode = generateVerifyCode(state.sessionCode, state.agentName, state.gradeLabel, totalScore, totalTimeSec);

    $("finalGrade").textContent = grade;
    $("finalScore").textContent = totalScore + " PTS";
    $("rcName").textContent = state.agentName || "—";
    $("rcGrade").textContent = state.gradeLabel || "—";
    $("rcSession").textContent = state.sessionCode || "—";
    $("rcTime").textContent = formatTime(totalTimeSec);
    $("rcVerify").textContent = "VERIFY: " + verifyCode;

    const table = $("finalTable");
    table.innerHTML = state.zoneResults.map(r =>
      `<div class="zr-row"><span>${r.name.split("—")[0].trim()}</span><b>${"★".repeat(r.stars)}${"☆".repeat(3-r.stars)} · ${r.total}pts</b></div>`
    ).join("");

    const achvList = $("achvList");
    achvList.innerHTML = [...state.achievements].map(a => `<div class="achv-badge">🏅 ${a}</div>`).join("")
      || `<div class="achv-badge" style="opacity:.5">No bonus achievements this run</div>`;

    Audio2.missionComplete();
    showScreen("screen-final");
  }

  // ---------- PAUSE ----------
  function pause() {
    state.paused = true;
    show("pauseOv");
  }
  function resume() {
    state.paused = false;
    hide("pauseOv");
  }
  function restartZone() {
    hide("pauseOv");
    state.paused = false;
    if (state.zoneActive && state.zoneActive.cleanup) state.zoneActive.cleanup();
    startZone(state.zoneIdx + 1);
  }

  // ---------- PUBLIC ----------
  function goTo(where) {
    if (where === "session") { showScreen("screen-session"); Audio2.tap(); Audio2.startMusic(); }
  }

  function confirmSession() {
    const name = $("agentName").value.trim();
    const code = $("sessionCode").value.trim().toUpperCase();
    if (!name || !code) {
      $("sessionError").classList.remove("hidden");
      Audio2.wrong();
      return;
    }
    $("sessionError").classList.add("hidden");
    state.agentName = name;
    state.sessionCode = code;
    Audio2.tap();
    buildBandGrid();
    showScreen("screen-band");
  }

  return {
    goTo, startZone, pause, resume, restartZone, nextZone, confirmSession,
    _state: state, _addScore: addScore, _unlockAchievement: unlockAchievement
  };
})();

// ============ ZONE 1: SUDOKU ============
const ZoneSudoku = (() => {
  function init(band, onComplete) {
    const s = band.sudoku;
    const size = s.size;
    const boxR = s.box[0], boxC = s.box[1];
    let grid = s.puzzle.map(r => r.slice());
    let selected = null;
    const totalEmpty = grid.flat().filter(v => v === 0).length;
    let filledCorrect = 0;

    const body = document.getElementById("zoneBody");
    const wrap = document.createElement("div");
    wrap.innerHTML = `<div class="sud-grid" id="sudGrid" style="grid-template-columns:repeat(${size},1fr)"></div>
      <div class="num-picker" id="numPicker"></div>`;
    body.appendChild(wrap);

    const gridEl = document.getElementById("sudGrid");
    const cells = [];
    for (let r = 0; r < size; r++) {
      cells.push([]);
      for (let c = 0; c < size; c++) {
        const cell = document.createElement("div");
        cell.className = "sud-cell" + (grid[r][c] !== 0 ? " given" : " editable");
        cell.textContent = grid[r][c] !== 0 ? grid[r][c] : "";
        cell.dataset.r = r; cell.dataset.c = c;
        if (grid[r][c] === 0) {
          cell.onclick = () => selectCell(r, c, cell);
        }
        gridEl.appendChild(cell);
        cells[r].push(cell);
      }
    }

    function selectCell(r, c, cell) {
      if (cells[selected?.r]?.[selected?.c]) cells[selected.r][selected.c].classList.remove("selected");
      selected = { r, c };
      cell.classList.add("selected");
      Audio2.tap();
    }

    const picker = document.getElementById("numPicker");
    for (let n = 1; n <= size; n++) {
      const btn = document.createElement("button");
      btn.className = "num-btn"; btn.textContent = n;
      btn.onclick = () => placeNumber(n);
      picker.appendChild(btn);
    }

    function placeNumber(n) {
      if (!selected) return;
      const { r, c } = selected;
      const cell = cells[r][c];
      const correct = s.solution[r][c] === n;
      if (correct) {
        grid[r][c] = n;
        cell.textContent = n;
        cell.classList.remove("editable", "selected");
        cell.classList.add("correct-flash");
        cell.onclick = null;
        filledCorrect++;
        Game._addScore(15, true);
        Audio2.correct(Game._state.combo);
      } else {
        cell.classList.remove("correct-flash");
        void cell.offsetWidth;
        cell.classList.add("wrong");
        setTimeout(() => cell.classList.remove("wrong"), 350);
        Game._addScore(15, false);
        Audio2.wrong();
      }
      selected = null;
      if (filledCorrect >= totalEmpty) {
        setTimeout(() => onComplete({ found: totalEmpty, totalTargets: totalEmpty }), 300);
      }
    }

    return {
      cleanup() {},
      forceComplete: (timedOut) => onComplete({ found: filledCorrect, totalTargets: totalEmpty, timedOut: !!timedOut })
    };
  }
  return { init };
})();

// ============ ZONE 2: SPOT THE DIFFERENCE ============
const ZoneSpot = (() => {
  function init(band, onComplete) {
    const spot = band.spot;
    const totalHits = spot.hits.length;
    let foundSet = new Set();

    const body = document.getElementById("zoneBody");
    const wrap = document.createElement("div");
    wrap.innerHTML = `
      <div class="spot-imgs">
        <div class="spot-img-box" id="boxA"><span class="spot-label">BEFORE</span><img src="${spot.imgA}" draggable="false"></div>
        <div class="spot-img-box" id="boxB"><span class="spot-label">AFTER</span><img src="${spot.imgB}" draggable="false"></div>
      </div>
      <div class="found-count mono">FOUND: <b id="foundNum">0</b></div>`;
    body.appendChild(wrap);

    ["boxA", "boxB"].forEach(id => {
      const box = document.getElementById(id);
      box.addEventListener("click", (e) => handleTap(e, box));
    });

    function handleTap(e, box) {
      const rect = box.getBoundingClientRect();
      const xPct = ((e.clientX - rect.left) / rect.width) * 100;
      const yPct = ((e.clientY - rect.top) / rect.height) * 100;

      let hitIndex = -1;
      spot.hits.forEach((h, i) => {
        if (foundSet.has(i)) return;
        const [bx, by, bw, bh] = h.box;
        if (xPct >= bx && xPct <= bx + bw && yPct >= by && yPct <= by + bh) hitIndex = i;
      });

      if (hitIndex >= 0) {
        foundSet.add(hitIndex);
        markHit(spot.hits[hitIndex]);
        Game._addScore(20, true);
        Audio2.correct(Game._state.combo);
        document.getElementById("foundNum").textContent = foundSet.size;
        if (foundSet.size >= totalHits) {
          setTimeout(() => onComplete({ found: totalHits, totalTargets: totalHits }), 400);
        }
      } else {
        const flash = document.createElement("div");
        flash.className = "miss-flash";
        flash.style.left = xPct + "%"; flash.style.top = yPct + "%";
        box.appendChild(flash);
        setTimeout(() => flash.remove(), 500);
        Game._addScore(20, false);
        Audio2.wrong();
      }
    }

    function markHit(h) {
      const [bx, by, bw, bh] = h.box;
      ["boxA", "boxB"].forEach(id => {
        const box = document.getElementById(id);
        const marker = document.createElement("div");
        marker.className = "hit-marker";
        marker.style.left = bx + "%"; marker.style.top = by + "%";
        marker.style.width = bw + "%"; marker.style.height = bh + "%";
        box.appendChild(marker);
      });
    }

    return {
      cleanup() {},
      forceComplete: (timedOut) => onComplete({ found: foundSet.size, totalTargets: totalHits, timedOut: !!timedOut })
    };
  }
  return { init };
})();

// ============ ZONE 3: CIPHER ============
const ZoneCipher = (() => {
  function init(band, onComplete) {
    const cph = band.cipher;
    const allSymbols = [...cph.key, ...cph.decoys].sort(() => Math.random() - 0.5);
    const answerWords = cph.answer.split(" ");
    let hideTimeout = null, revealTimeout = null;
    let completed = false;

    const body = document.getElementById("zoneBody");
    const wrap = document.createElement("div");
    wrap.innerHTML = `
      <div class="cipher-key" id="cipherKey"></div>
      <div id="hiddenNote"></div>
      <div class="cipher-msg" id="cipherMsg"></div>
      <button class="btn-primary btn-check" id="checkBtn">CHECK TRANSMISSION</button>
      <button class="btn-ghost hidden" id="revealBtn">REVEAL KEY (ONE USE)</button>`;
    body.appendChild(wrap);

    const keyEl = document.getElementById("cipherKey");
    allSymbols.forEach(([sym, letter]) => {
      const pair = document.createElement("div");
      pair.className = "key-pair";
      pair.innerHTML = `<div class="key-symbol">${sym}</div><div class="key-letter mono">${letter}</div>`;
      keyEl.appendChild(pair);
    });

    const msgEl = document.getElementById("cipherMsg");
    const inputs = [];
    cph.words.forEach((word, wi) => {
      const wordDiv = document.createElement("div");
      wordDiv.className = "cipher-word";
      word.forEach((sym, si) => {
        const slot = document.createElement("div");
        slot.className = "cipher-slot";
        const inp = document.createElement("input");
        inp.className = "cipher-input mono";
        inp.maxLength = 1;
        inp.autocomplete = "off";
        inp.oninput = () => { inp.value = inp.value.toUpperCase().replace(/[^A-Z]/g, ""); Audio2.tap(); focusNext(wi, si); };
        slot.innerHTML = `<div class="cipher-sym">${sym}</div>`;
        slot.appendChild(inp);
        wordDiv.appendChild(slot);
        inputs.push({ wi, si, el: inp });
      });
      msgEl.appendChild(wordDiv);
    });

    function focusNext(wi, si) {
      const idx = inputs.findIndex(x => x.wi === wi && x.si === si);
      if (idx >= 0 && idx < inputs.length - 1) inputs[idx + 1].el.focus();
    }

    // key hide/reveal logic for higher bands
    if (!cph.symbolsVisible) {
      const note = document.getElementById("hiddenNote");
      note.className = "key-hidden-note disp";
      note.textContent = `KEY HIDES IN ${cph.hideAfter}s — MEMORIZE IT`;
      let t = cph.hideAfter;
      const iv = setInterval(() => {
        t--; note.textContent = `KEY HIDES IN ${t}s — MEMORIZE IT`;
        if (t <= 0) {
          clearInterval(iv);
          keyEl.style.display = "none";
          note.textContent = "KEY HIDDEN — decode from memory";
          document.getElementById("revealBtn").classList.remove("hidden");
        }
      }, 1000);
      hideTimeout = iv;

      document.getElementById("revealBtn").onclick = () => {
        const btn = document.getElementById("revealBtn");
        btn.disabled = true; btn.style.opacity = .4;
        keyEl.style.display = "flex";
        let rt = cph.revealWindow;
        note.textContent = `REVEAL: ${rt}s REMAINING`;
        const rIv = setInterval(() => {
          rt--; note.textContent = `REVEAL: ${rt}s REMAINING`;
          if (rt <= 0) {
            clearInterval(rIv);
            keyEl.style.display = "none";
            note.textContent = "KEY HIDDEN AGAIN";
          }
        }, 1000);
        revealTimeout = rIv;
      };
    } else {
      document.getElementById("revealBtn").remove();
    }

    document.getElementById("checkBtn").onclick = () => {
      if (completed) return;
      let allCorrect = true;
      let anyWrong = false;
      let flatAnswer = answerWords.join("");
      let flatIdx = 0;
      cph.words.forEach((word, wi) => {
        answerWords[wi].split("").forEach((letter, si) => {
          const entry = inputs.find(x => x.wi === wi && x.si === si);
          if (!entry) return;
          const val = entry.el.value.toUpperCase();
          if (val === letter) {
            entry.el.classList.remove("wrong"); entry.el.classList.add("correct");
          } else {
            entry.el.classList.remove("correct"); entry.el.classList.add("wrong");
            allCorrect = false; anyWrong = true;
          }
        });
      });

      if (allCorrect) {
        completed = true;
        const totalLetters = inputs.length;
        Game._addScore(15 * totalLetters, true);
        Audio2.correct(Game._state.combo);
        clearInterval(hideTimeout); clearInterval(revealTimeout);
        setTimeout(() => onComplete({ found: totalLetters, totalTargets: totalLetters }), 400);
      } else {
        Game._addScore(10, false);
        Audio2.wrong();
      }
    };

    return {
      cleanup() { clearInterval(hideTimeout); clearInterval(revealTimeout); },
      forceComplete(timedOut) {
        // count letters currently correctly entered, even though the word check button wasn't pressed
        let correctLetters = 0;
        cph.words.forEach((word, wi) => {
          answerWords[wi].split("").forEach((letter, si) => {
            const entry = inputs.find(x => x.wi === wi && x.si === si);
            if (entry && entry.el.value.toUpperCase() === letter) correctLetters++;
          });
        });
        onComplete({ found: correctLetters, totalTargets: inputs.length, timedOut: !!timedOut });
      }
    };
  }
  return { init };
})();
