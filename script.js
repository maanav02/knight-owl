// Knight Owl Chess - all the interactive bits live here.

// Small helpers so I don't repeat long lines
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

/* ---------- Toast message ---------- */
let toastTimer;
function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 3500);
}

/* ---------- Mobile menu ---------- */
const menuToggle = $("#menuToggle");
const navMenu = $("#navMenu");

function setMenu(open) {
  navMenu.classList.toggle("open", open);
  menuToggle.setAttribute("aria-expanded", open);
  menuToggle.textContent = open ? "Close" : "Menu";
}
menuToggle.addEventListener("click", () => setMenu(!navMenu.classList.contains("open")));
// Close the menu after choosing something, or when pressing Escape
navMenu.addEventListener("click", (e) => { if (e.target.closest("a, button")) setMenu(false); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

/* ---------- Pop-up windows ---------- */
$$("[data-open]").forEach((button) => {
  button.addEventListener("click", () => document.getElementById(button.dataset.open).showModal());
});
$$("dialog").forEach((dialog) => {
  dialog.querySelector("[data-close]").addEventListener("click", () => dialog.close());
  // Clicking the dark area outside the box also closes it
  dialog.addEventListener("click", (e) => {
    const box = dialog.getBoundingClientRect();
    const outside = e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom;
    if (e.target === dialog && outside) dialog.close();
  });
});

/* ---------- Play Now ---------- */
let chosenTime = "10";
let searchTimer;

$$(".time").forEach((button) => {
  button.addEventListener("click", () => {
    chosenTime = button.dataset.time;
    $$(".time").forEach((b) => b.setAttribute("aria-pressed", b === button));
  });
});

$("#findBtn").addEventListener("click", () => {
  $("#findBtn").disabled = true;
  $("#findStatus").textContent = `Looking for a ${chosenTime} minute game...`;
  searchTimer = setTimeout(() => {
    $("#findBtn").disabled = false;
    $("#findStatus").textContent = "Demo opponent found: SleepyBishop. Real online play isn't built yet, but the puzzle board is ready for you.";
  }, 1800);
});

// Reset the play window each time it closes
$("#playDialog").addEventListener("close", () => {
  clearTimeout(searchTimer);
  $("#findBtn").disabled = false;
  $("#findStatus").textContent = "";
});

/* ---------- Sign up and log in (demo only) ---------- */
const looksLikeEmail = (text) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text);

function welcome(name) {
  $("#greeting").textContent = `Hi, ${name}`;
  $("#greeting").hidden = false;
  $("#loginBtn").hidden = true;
  $("#signupBtn").hidden = true;
}

$("#signupForm").addEventListener("submit", (e) => {
  e.preventDefault(); // stop the page from reloading
  const form = e.target;
  const name = form.elements.name.value.trim();
  const email = form.elements.email.value.trim();
  const password = form.elements.password.value;

  let problem = "";
  if (name.length < 2) problem = "Enter a name with at least 2 letters.";
  else if (!looksLikeEmail(email)) problem = "Enter an email like name@example.com.";
  else if (password.length < 6) problem = "Use a password with 6 or more characters.";
  $("#signupError").textContent = problem;
  if (problem) return;

  form.reset();
  $("#signupDialog").close();
  welcome(name);
  showToast(`You're signed up, ${name}. Welcome to the club!`);
});

$("#loginForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const form = e.target;
  const email = form.elements.email.value.trim();
  const password = form.elements.password.value;
  if (!looksLikeEmail(email) || !password) {
    $("#loginError").textContent = "Enter a valid email and your password.";
    return;
  }
  const name = email.split("@")[0];
  $("#loginError").textContent = "";
  form.reset();
  $("#loginDialog").close();
  welcome(name);
  showToast(`Logged in. Good to see you, ${name}.`);
});

/* ---------- Lesson tips ---------- */
const tips = [
  "Before you move, ask: what is my opponent threatening?",
  "Get your knights and bishops out early. They can't help from home.",
  "Castle soon. A king in the middle gets nervous.",
  "Give your king an escape square so the back row can't trap it.",
  "Lost a piece? Take a breath. Games turn around all the time."
];
let tipNumber = 0;
$("#tipBtn").addEventListener("click", () => {
  $("#tip").textContent = tips[tipNumber];
  tipNumber = (tipNumber + 1) % tips.length;
  $("#tipBtn").textContent = "Another tip";
});

/* ---------- Tournament seat and countdown ---------- */
$("#seatBtn").addEventListener("click", () => {
  const button = $("#seatBtn");
  const saved = button.getAttribute("aria-pressed") !== "true";
  button.setAttribute("aria-pressed", saved);
  button.textContent = saved ? "Seat saved (tap to cancel)" : "Save my seat";
  showToast(saved ? "Seat saved for Friday at 9 pm." : "No problem, your seat is released.");
});

function nextFriday() {
  const now = new Date();
  const date = new Date(now);
  date.setDate(now.getDate() + ((5 - now.getDay() + 7) % 7)); // 5 means Friday
  date.setHours(21, 0, 0, 0);
  if (date <= now) date.setDate(date.getDate() + 7);
  return date;
}
function updateCountdown() {
  const minutes = Math.floor((nextFriday() - new Date()) / 60000);
  const d = Math.floor(minutes / 1440);
  const h = Math.floor((minutes % 1440) / 60);
  $("#countdown").textContent = `${d}d ${h}h ${minutes % 60}m`;
}
updateCountdown();
setInterval(updateCountdown, 30000);

/* ---------- Chess puzzle ----------
   The board is an object like { e1: "wr" } (white rook on e1).
   Castling, en passant and promotion are left out because this puzzle never needs them. */
const START = {
  g1: "wk", e1: "wr", c3: "wn", b2: "wp", f2: "wp", g2: "wp", h2: "wp",
  g8: "bk", b6: "bn", a7: "bp", f7: "bp", g7: "bp", h7: "bp"
};
const FILES = "abcdefgh";
const NAMES = { p: "pawn", r: "rook", n: "knight", b: "bishop", q: "queen", k: "king" };

let position, selected, targets, finished, resetTimer;

// Turns column and row numbers (0-7) into a name like "e4", or null if off the board
const squareName = (x, y) => (x >= 0 && x < 8 && y >= 0 && y < 8 ? FILES[x] + (y + 1) : null);

// Every square a piece could reach, before checking king safety
function reach(pos, from) {
  const [color, type] = pos[from];
  const x = FILES.indexOf(from[0]);
  const y = Number(from[1]) - 1;
  const moves = [];
  const enemy = (sq) => pos[sq] && pos[sq][0] !== color;

  if (type === "p") {
    const dir = color === "w" ? 1 : -1;
    const one = squareName(x, y + dir);
    if (one && !pos[one]) {
      moves.push(one);
      const two = squareName(x, y + 2 * dir);
      if (y === (color === "w" ? 1 : 6) && !pos[two]) moves.push(two);
    }
    for (const dx of [-1, 1]) {
      const side = squareName(x + dx, y + dir);
      if (side && enemy(side)) moves.push(side);
    }
    return moves;
  }

  const straight = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const diagonal = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
  const jumps = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];
  const directions = { r: straight, b: diagonal, q: [...straight, ...diagonal], k: [...straight, ...diagonal], n: jumps }[type];
  const slides = "rbq".includes(type);

  for (const [dx, dy] of directions) {
    for (let step = 1; step < 8; step++) {
      const sq = squareName(x + dx * step, y + dy * step);
      if (!sq) break;
      if (!pos[sq] || enemy(sq)) moves.push(sq);
      if (pos[sq] || !slides) break;
    }
  }
  return moves;
}

function move(pos, from, to) {
  const next = { ...pos, [to]: pos[from] };
  delete next[from];
  return next;
}

function inCheck(pos, color) {
  const king = Object.keys(pos).find((sq) => pos[sq] === color + "k");
  return Object.keys(pos).some((sq) => pos[sq][0] !== color && reach(pos, sq).includes(king));
}

// Legal moves are the ones that don't leave your own king in check
const legalMoves = (pos, from) => reach(pos, from).filter((to) => !inCheck(move(pos, from, to), pos[from][0]));
const hasAnyMove = (pos, color) => Object.keys(pos).some((sq) => pos[sq][0] === color && legalMoves(pos, sq).length);

function drawBoard() {
  const board = $("#board");
  const focused = document.activeElement?.dataset?.square;
  board.innerHTML = "";
  for (let y = 7; y >= 0; y--) {
    for (let x = 0; x < 8; x++) {
      const name = squareName(x, y);
      const piece = position[name];
      const square = document.createElement("button");
      square.className = "square";
      square.dataset.square = name;
      if ((x + y) % 2 === 0) square.classList.add("dark");
      if (piece && piece[0] === "w" && !finished) square.classList.add("mine");
      if (name === selected) square.classList.add("selected");
      if (targets.includes(name)) square.classList.add("target");
      if (finished && piece === "bk") square.classList.add("mated");
      const label = piece ? `${piece[0] === "w" ? "white" : "black"} ${NAMES[piece[1]]}` : "empty";
      square.setAttribute("aria-label", `${name}, ${label}`);
      if (piece) square.innerHTML = `<img src="images/pieces/${piece}.svg" alt="">`;
      if (x === 0 || y === 0) {
        const text = x === 0 && y === 0 ? "a1" : x === 0 ? y + 1 : FILES[x];
        square.insertAdjacentHTML("beforeend", `<span class="coord" aria-hidden="true">${text}</span>`);
      }
      square.addEventListener("click", () => handleClick(name));
      board.appendChild(square);
    }
  }
  if (focused) board.querySelector(`[data-square="${focused}"]`).focus({ preventScroll: true });
}

function setStatus(message, won = false) {
  $("#status").textContent = message;
  $("#status").classList.toggle("win", won);
}

function handleClick(name) {
  if (finished) return;

  if (targets.includes(name)) {
    position = move(position, selected, name);
    selected = null;
    targets = [];
    const check = inCheck(position, "b");
    if (check && !hasAnyMove(position, "b")) {
      finished = true;
      setStatus("Checkmate! Beautifully done.", true);
      showToast("Puzzle solved. Nice one!");
    } else {
      finished = true; // pause the board for a moment, then start over
      setStatus(check ? "That's check, but the king can get out. Resetting..." : "Not checkmate yet. Resetting...");
      drawBoard();
      $(".square.mated")?.classList.remove("mated");
      resetTimer = setTimeout(() => resetPuzzle("Have another go."), 1500);
      return;
    }
  } else if (position[name] && position[name][0] === "w") {
    selected = name;
    targets = legalMoves(position, name);
    setStatus(targets.length ? `Your ${NAMES[position[name][1]]} is ready. Tap a dot.` : "That piece is stuck. Try another.");
  } else {
    selected = null;
    targets = [];
    setStatus("Pick one of the white pieces.");
  }
  drawBoard();
}

function resetPuzzle(message = "Your turn.") {
  clearTimeout(resetTimer);
  position = { ...START };
  selected = null;
  targets = [];
  finished = false;
  setStatus(message);
  drawBoard();
}

$("#resetBtn").addEventListener("click", () => resetPuzzle());
$("#hintBtn").addEventListener("click", () => {
  resetPuzzle("Hint: look at the highlighted rook, and at the back row.");
  $('[data-square="e1"]').classList.add("hint");
});

$$(".swatch").forEach((button) => {
  button.addEventListener("click", () => {
    $("#board").dataset.theme = button.dataset.theme;
    $$(".swatch").forEach((b) => b.setAttribute("aria-pressed", b === button));
  });
});

/* ---------- Start up ---------- */
$("#year").textContent = new Date().getFullYear();
resetPuzzle();
