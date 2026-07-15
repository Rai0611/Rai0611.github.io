(() => {
  const PASSCODE = "0611";
  const PHOTO_SRC = "images/us.jpg";
  const GRID = 4;

  const gate = document.getElementById("gate");
  const passForm = document.getElementById("pass-form");
  const passDisplay = document.getElementById("pass-display");
  const passDots = [...document.querySelectorAll(".pass-dot")];
  const keypad = document.querySelector(".keypad");
  const passError = document.getElementById("pass-error");
  const heartsOverlay = document.getElementById("hearts-overlay");
  const puzzleScreen = document.getElementById("puzzle-screen");
  const puzzleBoard = document.getElementById("puzzle-board");
  const puzzleStatus = document.getElementById("puzzle-status");
  const puzzleDone = document.getElementById("puzzle-done");
  const letter = document.getElementById("letter");
  const finalBtn = document.getElementById("final-btn");
  const finale = document.getElementById("finale");
  const finaleYes = document.getElementById("finale-yes");
  const finaleReply = document.getElementById("finale-reply");
  const finaleHearts = document.getElementById("finale-hearts");
  const bgMusic = document.getElementById("bg-music");
  const musicToggle = document.getElementById("music-toggle");

  let tiles = [];
  let selectedIndex = null;
  let puzzleReady = false;
  let passcodeEntry = "";

  // ---------- Password keypad ----------
  passForm.addEventListener("submit", (e) => e.preventDefault());

  keypad.addEventListener("click", (e) => {
    const keyBtn = e.target.closest(".keypad__key");
    if (!keyBtn) return;

    const key = keyBtn.dataset.key;
    if (key === "back") {
      passcodeEntry = passcodeEntry.slice(0, -1);
      updatePassDisplay();
      passError.hidden = true;
      return;
    }

    if (key === "clear") {
      passcodeEntry = "";
      updatePassDisplay();
      passError.hidden = true;
      return;
    }

    if (passcodeEntry.length >= 4) return;

    passcodeEntry += key;
    updatePassDisplay();
    passError.hidden = true;

    if (passcodeEntry.length === 4) {
      setTimeout(checkPasscode, 180);
    }
  });

  function updatePassDisplay() {
    passDots.forEach((dot, i) => {
      dot.classList.toggle("is-filled", i < passcodeEntry.length);
    });
  }

  function checkPasscode() {
    if (passcodeEntry === PASSCODE) {
      passError.hidden = true;
      passDisplay.classList.remove("is-wrong");
      startSuccessSequence();
      return;
    }

    passError.hidden = false;
    passDisplay.classList.add("is-wrong");
    passcodeEntry = "";
    updatePassDisplay();
    setTimeout(() => passDisplay.classList.remove("is-wrong"), 450);
  }

  function startSuccessSequence() {
    gate.classList.add("is-leaving");
    tryPlayMusic();
    rainHearts(3200);
    setTimeout(() => {
      gate.hidden = true;
      showPuzzle();
    }, 1100);
  }

  // ---------- Music ----------
  function tryPlayMusic() {
    musicToggle.hidden = false;
    bgMusic.volume = 0.35;
    const play = bgMusic.play();
    if (play && typeof play.catch === "function") {
      play.catch(() => {
        musicToggle.classList.add("is-muted");
      });
    }
  }

  musicToggle.addEventListener("click", () => {
    if (bgMusic.paused) {
      bgMusic.play().catch(() => {});
      musicToggle.classList.remove("is-muted");
    } else {
      bgMusic.pause();
      musicToggle.classList.add("is-muted");
    }
  });

  // ---------- Falling hearts ----------
  function rainHearts(durationMs) {
    heartsOverlay.hidden = false;
    const end = Date.now() + durationMs;
    const spawn = () => {
      if (Date.now() > end) {
        setTimeout(() => {
          heartsOverlay.hidden = true;
          heartsOverlay.innerHTML = "";
        }, 2200);
        return;
      }
      createFallingHeart(heartsOverlay);
      setTimeout(spawn, 90 + Math.random() * 120);
    };
    spawn();
  }

  function createFallingHeart(container) {
    const heart = document.createElement("span");
    heart.className = "heart";
    heart.textContent = Math.random() > 0.5 ? "♥" : "❤";
    heart.style.left = `${Math.random() * 100}%`;
    heart.style.fontSize = `${0.9 + Math.random() * 1.6}rem`;
    heart.style.animationDuration = `${2.4 + Math.random() * 2.2}s`;
    heart.style.color = pick(["#d4798e", "#e8a0b0", "#c45c6a", "#f3c6d0"]);
    container.appendChild(heart);
    heart.addEventListener("animationend", () => heart.remove());
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  // ---------- Puzzle ----------
  function showPuzzle() {
    puzzleScreen.hidden = false;
    requestAnimationFrame(() => puzzleScreen.classList.add("is-visible"));
    buildPuzzle();
  }

  function buildPuzzle() {
    const img = new Image();
    img.onload = () => initPuzzle(PHOTO_SRC);
    img.onerror = () => {
      const fallback = new Image();
      fallback.onload = () => initPuzzle("images/us.svg");
      fallback.onerror = () => initPuzzle(createPlaceholderDataUrl());
      fallback.src = "images/us.svg";
    };
    img.src = PHOTO_SRC;
  }

  function createPlaceholderDataUrl() {
    const canvas = document.createElement("canvas");
    canvas.width = 800;
    canvas.height = 800;
    const ctx = canvas.getContext("2d");

    const grad = ctx.createLinearGradient(0, 0, 800, 800);
    grad.addColorStop(0, "#f9dde5");
    grad.addColorStop(0.5, "#f3c6d0");
    grad.addColorStop(1, "#e8a0b0");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 800, 800);

    ctx.fillStyle = "rgba(255,250,249,0.35)";
    for (let i = 0; i < 18; i++) {
      const x = (i * 97) % 800;
      const y = (i * 153) % 800;
      ctx.beginPath();
      ctx.arc(x, y, 40 + (i % 5) * 10, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = "#7a3a4a";
    ctx.font = "italic 64px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("Us", 400, 390);
    ctx.font = "28px Poppins, sans-serif";
    ctx.fillStyle = "#6b4a52";
    ctx.fillText("Add images/us.jpg", 400, 450);

    return canvas.toDataURL("image/jpeg", 0.92);
  }

  function initPuzzle(src) {
    tiles = Array.from({ length: GRID * GRID }, (_, i) => i);
    shuffle(tiles);
    // Avoid already-solved shuffle
    if (isSolved()) shuffle(tiles);

    puzzleBoard.innerHTML = "";
    tiles.forEach((tileId, index) => {
      const piece = document.createElement("button");
      piece.type = "button";
      piece.className = "puzzle-piece";
      piece.draggable = true;
      piece.dataset.index = String(index);
      piece.dataset.tile = String(tileId);
      piece.setAttribute("aria-label", `Puzzle piece ${tileId + 1}`);
      piece.style.backgroundImage = `url("${src}")`;
      const row = Math.floor(tileId / GRID);
      const col = tileId % GRID;
      piece.style.backgroundPosition = `${(col / (GRID - 1)) * 100}% ${(row / (GRID - 1)) * 100}%`;
      puzzleBoard.appendChild(piece);
    });

    puzzleReady = true;
    bindPuzzleEvents();
    puzzleStatus.textContent = "Tap two pieces to swap · or drag one onto another";
  }

  function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
  }

  function isSolved() {
    return tiles.every((tile, i) => tile === i);
  }

  function bindPuzzleEvents() {
    let dragFrom = null;

    puzzleBoard.addEventListener("click", (e) => {
      const piece = e.target.closest(".puzzle-piece");
      if (!piece || !puzzleReady) return;
      const index = Number(piece.dataset.index);

      if (selectedIndex === null) {
        selectedIndex = index;
        piece.classList.add("is-selected");
        return;
      }

      if (selectedIndex === index) {
        piece.classList.remove("is-selected");
        selectedIndex = null;
        return;
      }

      swapTiles(selectedIndex, index);
      clearSelection();
    });

    puzzleBoard.addEventListener("dragstart", (e) => {
      const piece = e.target.closest(".puzzle-piece");
      if (!piece) return;
      dragFrom = Number(piece.dataset.index);
      piece.classList.add("is-dragging");
      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("text/plain", String(dragFrom));
    });

    puzzleBoard.addEventListener("dragend", (e) => {
      const piece = e.target.closest(".puzzle-piece");
      if (piece) piece.classList.remove("is-dragging");
      dragFrom = null;
    });

    puzzleBoard.addEventListener("dragover", (e) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = "move";
    });

    puzzleBoard.addEventListener("drop", (e) => {
      e.preventDefault();
      const piece = e.target.closest(".puzzle-piece");
      if (!piece || dragFrom === null) return;
      const to = Number(piece.dataset.index);
      if (dragFrom !== to) swapTiles(dragFrom, to);
      clearSelection();
    });

    // Touch: tap-to-swap is enough; also support simple touch drag swap via touchend over another piece
    let touchFrom = null;
    puzzleBoard.addEventListener(
      "touchstart",
      (e) => {
        const piece = e.target.closest(".puzzle-piece");
        if (!piece) return;
        touchFrom = Number(piece.dataset.index);
        piece.classList.add("is-dragging");
      },
      { passive: true }
    );

    puzzleBoard.addEventListener(
      "touchend",
      (e) => {
        const startPiece = puzzleBoard.querySelector(".puzzle-piece.is-dragging");
        if (startPiece) startPiece.classList.remove("is-dragging");

        if (touchFrom === null) return;
        const touch = e.changedTouches[0];
        const el = document.elementFromPoint(touch.clientX, touch.clientY);
        const target = el && el.closest ? el.closest(".puzzle-piece") : null;
        if (target) {
          const to = Number(target.dataset.index);
          // If dropped on same piece, let click handler manage selection; if different, swap
          if (to !== touchFrom) {
            e.preventDefault();
            swapTiles(touchFrom, to);
            clearSelection();
          }
        }
        touchFrom = null;
      },
      { passive: false }
    );
  }

  function clearSelection() {
    puzzleBoard.querySelectorAll(".puzzle-piece.is-selected").forEach((el) => {
      el.classList.remove("is-selected");
    });
    selectedIndex = null;
  }

  function swapTiles(a, b) {
    [tiles[a], tiles[b]] = [tiles[b], tiles[a]];
    const pieces = [...puzzleBoard.children];
    const nodeA = pieces[a];
    const nodeB = pieces[b];

    const tileA = tiles[a];
    const tileB = tiles[b];
    applyTile(nodeA, a, tileA);
    applyTile(nodeB, b, tileB);

    if (isSolved()) onPuzzleComplete();
  }

  function applyTile(node, index, tileId) {
    node.dataset.index = String(index);
    node.dataset.tile = String(tileId);
    const row = Math.floor(tileId / GRID);
    const col = tileId % GRID;
    node.style.backgroundPosition = `${(col / (GRID - 1)) * 100}% ${(row / (GRID - 1)) * 100}%`;
  }

  function onPuzzleComplete() {
    puzzleReady = false;
    puzzleBoard.querySelectorAll(".puzzle-piece").forEach((p) => p.classList.add("is-correct"));
    puzzleStatus.textContent = "";
    puzzleDone.hidden = false;
    rainHearts(2500);

    setTimeout(() => {
      puzzleDone.hidden = true;
      puzzleScreen.hidden = true;
      letter.hidden = false;
      window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
    }, 2200);
  }

  // ---------- Finale ----------
  finalBtn.addEventListener("click", () => {
    finale.hidden = false;
    burstHearts();
  });

  finaleYes.addEventListener("click", () => {
    finaleReply.hidden = false;
    burstHearts(true);
  });

  finale.addEventListener("click", (e) => {
    if (e.target === finale) {
      finale.hidden = true;
      finaleReply.hidden = true;
    }
  });

  function burstHearts(extra = false) {
    const count = extra ? 28 : 18;
    for (let i = 0; i < count; i++) {
      const heart = document.createElement("span");
      heart.className = "finale-burst";
      heart.textContent = pick(["♥", "❤", "💕"]);
      const angle = Math.random() * Math.PI * 2;
      const dist = 40 + Math.random() * 140;
      heart.style.setProperty("--dx", `${Math.cos(angle) * dist}px`);
      heart.style.setProperty("--dy", `${Math.sin(angle) * dist}px`);
      heart.style.color = pick(["#d4798e", "#e8a0b0", "#c45c6a", "#f3c6d0"]);
      heart.style.animationDelay = `${Math.random() * 0.25}s`;
      finaleHearts.appendChild(heart);
      heart.addEventListener("animationend", () => heart.remove());
    }
  }
})();
