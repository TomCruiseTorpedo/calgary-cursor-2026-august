const ZONES = [
  {
    id: "beltline",
    code: "2244",
    name: "8 Avenue SW",
    neighbourhood: "Beltline",
    ratePerHour: 3.5,
    hours: "9am–6pm",
    paidUntil: "6:00 PM",
    maxStayHours: 2,
    walkMin: 0,
    x: 198,
    y: 318,
  },
  {
    id: "kensington",
    code: "1872",
    name: "Kensington Road",
    neighbourhood: "Kensington",
    ratePerHour: 2.5,
    hours: "9am–6pm",
    paidUntil: "6:00 PM",
    maxStayHours: 2,
    walkMin: 18,
    x: 118,
    y: 158,
  },
  {
    id: "east-village",
    code: "3108",
    name: "Riverfront Avenue",
    neighbourhood: "East Village",
    ratePerHour: 3,
    hours: "9am–8pm",
    paidUntil: "8:00 PM",
    maxStayHours: 2,
    walkMin: 12,
    x: 292,
    y: 236,
  },
  {
    id: "seventeenth",
    code: "2451",
    name: "17 Avenue SW",
    neighbourhood: "17th Avenue",
    ratePerHour: 2.75,
    hours: "9am–9pm",
    paidUntil: "9:00 PM",
    maxStayHours: 3,
    walkMin: 9,
    x: 162,
    y: 412,
  },
];

const VEHICLES = [
  { id: "civic", name: "Civic", plate: "ABC-124", owner: "You" },
  { id: "outback", name: "Outback", plate: "SAM-882", owner: "Sam" },
];

const HERE_ID = "beltline";
const RING = 326.7;
const money = new Intl.NumberFormat("en-CA", {
  style: "currency",
  currency: "CAD",
});

const state = {
  phase: "idle",
  zoneId: HERE_ID,
  vehicleId: "civic",
  startedAt: null,
  endedAt: null,
  nudge: true,
  finding: false,
};

let ticker = null;
let toastTimer = null;

function zone() {
  return ZONES.find((item) => item.id === state.zoneId);
}

function here() {
  return ZONES.find((item) => item.id === HERE_ID);
}

function vehicle() {
  return VEHICLES.find((item) => item.id === state.vehicleId);
}

function maxStayMs() {
  return zone().maxStayHours * 3_600_000;
}

function elapsedMs() {
  if (state.startedAt === null) {
    return 0;
  }
  return (state.endedAt ?? Date.now()) - state.startedAt;
}

function remainingMs() {
  return Math.max(0, maxStayMs() - elapsedMs());
}

function cost() {
  return (elapsedMs() / 3_600_000) * zone().ratePerHour;
}

function formatDuration(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  return [hours, minutes, seconds]
    .map((part) => String(part).padStart(2, "0"))
    .join(":");
}

function walkLabel() {
  const minutes = zone().walkMin;
  if (minutes === 0) {
    return "At the stall";
  }
  return minutes + " min walk";
}

function statusCopy(phase) {
  switch (phase) {
    case "idle":
      return {
        eyebrow: "Calgary · on-street",
        headline: zone().walkMin === 0 ? "You're at the curb." : "A short walk.",
      };
    case "starting":
      return { eyebrow: "Apple Pay", headline: "Confirm." };
    case "parked":
      return { eyebrow: "Session live", headline: "You're parked." };
    case "leaving":
      return { eyebrow: "Geofence", headline: "You left the stall." };
    case "ended":
      return { eyebrow: "Meter stopped", headline: "That's all you pay." };
    default: {
      const exhaustive = phase;
      throw new Error("Unhandled phase: " + exhaustive);
    }
  }
}

function toast(message) {
  const node = document.getElementById("toast");
  node.textContent = message;
  node.hidden = false;
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    node.hidden = true;
  }, 1800);
}

function renderPins() {
  const pins = document.getElementById("pins");
  const marker = document.getElementById("youAreHere");
  const active = zone();
  const leaving = state.phase === "leaving";
  const idle = state.phase === "idle";
  pins.innerHTML = ZONES.map((item) => {
    const selected = item.id === state.zoneId;
    const rings = selected
      ? '<circle class="pin-ring" r="28"></circle><circle class="pin-ring delay" r="28"></circle>'
      : "";
    const dx = leaving && selected ? 52 : 0;
    const dy = leaving && selected ? -84 : 0;
        const rate = idle
      ? `<g class="rate-float">
          <rect x="-26" y="12" width="52" height="16" rx="8"></rect>
          <text y="24" text-anchor="middle">$${item.ratePerHour.toFixed(2)}</text>
        </g>`
      : "";
    return `<g class="map-pin${selected ? " is-active" : ""}" data-zone="${item.id}" style="transition:transform 1s cubic-bezier(0.2,0.8,0.2,1)" transform="translate(${item.x + dx} ${item.y + dy})" role="button" aria-label="${item.neighbourhood} zone ${item.code}">
      ${rings}
      <circle class="pin-core" r="${selected ? 8 : 5}"></circle>
      ${rate}
    </g>`;
  }).join("");

  const chip =
    state.phase === "ended" || state.finding
      ? vehicle().name + " is here"
      : "You are here";
  const mark = state.finding || state.phase === "ended" ? active : here();
  marker.innerHTML = `<g transform="translate(${mark.x} ${mark.y - 36})">
    <rect class="you-chip" x="-58" y="-18" width="116" height="22" rx="11"></rect>
    <text class="you-label" text-anchor="middle" y="-2">${chip}</text>
  </g>`;

  pins.querySelectorAll(".map-pin").forEach((pin) => {
    pin.addEventListener("click", () => {
      if (state.phase !== "idle") {
        return;
      }
      state.zoneId = pin.getAttribute("data-zone");
      render();
    });
  });
}

function idleSheet() {
  const z = zone();
  const starting = state.phase === "starting";
  if (starting) {
    return `
      <div class="pay-card">
        <p class="pay-mark" aria-hidden="true"> Pay</p>
        <p class="zone-name">${vehicle().name} · ${vehicle().plate}</p>
        <p class="zone-meta">${z.neighbourhood} · ${money.format(z.ratePerHour)}/hr</p>
        <div class="faceid" aria-hidden="true">
          <span></span><span></span><span></span>
        </div>
        <p class="fine-print">Face ID · pay as you go</p>
      </div>
    `;
  }
  return `
    <div class="zone-card">
      <div>
        <p class="zone-kicker">${z.neighbourhood}</p>
        <p class="zone-name">${z.name}</p>
        <p class="zone-meta">${walkLabel()} · ${z.maxStayHours}h max · until ${z.paidUntil}</p>
      </div>
      <p class="zone-rate">${money.format(z.ratePerHour)}<span>/hr</span></p>
    </div>
    <div class="garage" role="listbox" aria-label="Household vehicles">
      ${VEHICLES.map(
        (item) => `
        <button type="button" class="car-chip${item.id === state.vehicleId ? " is-selected" : ""}" data-car="${item.id}" role="option" aria-selected="${item.id === state.vehicleId}">
          <span class="car-name">${item.name}</span>
          <span class="car-plate">${item.plate}</span>
          <span class="car-owner">${item.owner}</span>
        </button>`,
      ).join("")}
    </div>
    <button type="button" class="park-btn" id="parkBtn">
      ${z.walkMin === 0 ? "Park here" : "Park in " + z.neighbourhood}
    </button>
    <p class="fine-print">No login. No zone code. Minutes only.</p>
  `;
}

function parkedSheet() {
  const leaving = state.phase === "leaving";
  const used = Math.min(1, elapsedMs() / maxStayMs());
  const offset = RING * (1 - used);
  return `
    <div class="meter">
      <div class="meter-ring" aria-hidden="true">
        <svg viewBox="0 0 120 120">
          <circle class="ring-track" cx="60" cy="60" r="52"></circle>
          <circle class="ring-fill" cx="60" cy="60" r="52" style="stroke-dashoffset:${offset}"></circle>
        </svg>
        <div class="meter-inner">
          <p class="meter-label">Live</p>
          <p class="meter-time" id="meterTime">${formatDuration(elapsedMs())}</p>
          <p class="meter-cost" id="meterCost">${money.format(cost())}</p>
        </div>
      </div>
      <p class="meter-meta" id="meterMeta">${vehicle().plate} · ${formatDuration(remainingMs())} left · max ${zone().maxStayHours}h</p>
    </div>
    <button type="button" class="nudge${state.nudge ? " is-on" : ""}" id="nudgeBtn">
      <span>Nudge 10 min before max</span>
      <span class="switch" aria-hidden="true"></span>
    </button>
    <button type="button" class="end-btn" id="endBtn" ${leaving ? "disabled" : ""}>
      ${leaving ? "Meter stopping…" : "End session"}
    </button>
    <button type="button" class="ghost-btn" id="leaveBtn" ${leaving ? "disabled" : ""}>
      Drive away — meter stops
    </button>
  `;
}

function receiptSheet() {
  return `
    <div class="receipt">
      <p class="receipt-kicker">Paid · ParkPlus-compatible</p>
      <p class="receipt-cost">${money.format(cost())}</p>
      <ul>
        <li><span>Time</span><span>${formatDuration(elapsedMs())}</span></li>
        <li><span>Place</span><span>${zone().neighbourhood}</span></li>
        <li><span>Plate</span><span>${vehicle().plate}</span></li>
        <li><span>Wallet leftover</span><span>$0.00</span></li>
      </ul>
    </div>
    <div class="split">
      <button type="button" class="ghost-btn" id="findBtn">Find my car</button>
      <button type="button" class="ghost-btn" id="shareBtn">Copy receipt</button>
    </div>
    <button type="button" class="park-btn" id="againBtn">Park again</button>
  `;
}

function bindSheet() {
  document.querySelectorAll("[data-car]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.vehicleId = btn.getAttribute("data-car");
      render();
    });
  });
  const parkBtn = document.getElementById("parkBtn");
  if (parkBtn) {
    parkBtn.addEventListener("click", startSession);
  }
  const endBtn = document.getElementById("endBtn");
  if (endBtn) {
    endBtn.addEventListener("click", () => endSession("tap"));
  }
  const leaveBtn = document.getElementById("leaveBtn");
  if (leaveBtn) {
    leaveBtn.addEventListener("click", () => endSession("geofence"));
  }
  const nudgeBtn = document.getElementById("nudgeBtn");
  if (nudgeBtn) {
    nudgeBtn.addEventListener("click", () => {
      state.nudge = !state.nudge;
      toast(state.nudge ? "We'll ping you with 10 min left." : "Nudge off.");
      render();
    });
  }
  const findBtn = document.getElementById("findBtn");
  if (findBtn) {
    findBtn.addEventListener("click", () => {
      state.finding = true;
      render();
      toast(vehicle().name + " · " + zone().name);
    });
  }
  const shareBtn = document.getElementById("shareBtn");
  if (shareBtn) {
    shareBtn.addEventListener("click", shareReceipt);
  }
  const againBtn = document.getElementById("againBtn");
  if (againBtn) {
    againBtn.addEventListener("click", reset);
  }
}

function shareReceipt() {
  const text =
    "Curb Your Meter · " +
    formatDuration(elapsedMs()) +
    " · " +
    money.format(cost()) +
    " · " +
    zone().neighbourhood +
    " · " +
    vehicle().plate;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(
      () => toast("Receipt copied"),
      () => toast(text),
    );
    return;
  }
  toast("Receipt copied");
}

function updateLive() {
  const time = document.getElementById("meterTime");
  const cad = document.getElementById("meterCost");
  const meta = document.getElementById("meterMeta");
  const fill = document.querySelector(".ring-fill");
  const island = document.getElementById("island");
  if (time) {
    time.textContent = formatDuration(elapsedMs());
  }
  if (cad) {
    cad.textContent = money.format(cost());
  }
  if (meta) {
    meta.textContent =
      vehicle().plate +
      " · " +
      formatDuration(remainingMs()) +
      " left · max " +
      zone().maxStayHours +
      "h";
  }
  if (fill) {
    const used = Math.min(1, elapsedMs() / maxStayMs());
    fill.style.strokeDashoffset = String(RING * (1 - used));
  }
  if (island) {
    island.textContent =
      "Parked  " + formatDuration(elapsedMs()) + "  ·  " + money.format(cost());
  }
}

function startTicker() {
  stopTicker();
  updateLive();
  ticker = window.setInterval(updateLive, 250);
}

function stopTicker() {
  if (ticker !== null) {
    window.clearInterval(ticker);
    ticker = null;
  }
}

function startSession() {
  state.phase = "starting";
  render();
  window.setTimeout(() => {
    state.startedAt = Date.now();
    state.endedAt = null;
    state.finding = false;
    state.phase = "parked";
    render();
    toast("Meter's live.");
  }, 1100);
}

function endSession(via) {
  if (via === "geofence") {
    state.phase = "leaving";
    render();
    window.setTimeout(finishSession, 1100);
    return;
  }
  finishSession();
}

function finishSession() {
  state.endedAt = Date.now();
  state.phase = "ended";
  render();
}

function reset() {
  state.phase = "idle";
  state.startedAt = null;
  state.endedAt = null;
  state.finding = false;
  render();
}

function render() {
  const copy = statusCopy(state.phase);
  const parked = state.phase === "parked" || state.phase === "leaving";
  const island = document.getElementById("island");
  const notch = document.getElementById("notch");
  document.getElementById("frame").classList.toggle("is-parked", parked);
  document.getElementById("statusTitle").classList.toggle("is-parked", parked);
  document.getElementById("root").className = `curb-root phase-${state.phase}`;
  document.getElementById("map").classList.toggle("is-leaving", state.phase === "leaving");
  island.hidden = !parked;
  notch.classList.toggle("is-live", parked);
  document.getElementById("sheet").innerHTML = `
    <p class="eyebrow">${copy.eyebrow}</p>
    <h1 class="headline">${copy.headline}</h1>
    ${state.phase === "idle" || state.phase === "starting" ? idleSheet() : ""}
    ${state.phase === "parked" || state.phase === "leaving" ? parkedSheet() : ""}
    ${state.phase === "ended" ? receiptSheet() : ""}
  `;
  renderPins();
  bindSheet();
  if (state.phase === "parked") {
    startTicker();
  } else {
    stopTicker();
    island.textContent = "";
  }
}

function seedFromQuery() {
  const raw = new URLSearchParams(window.location.search).get("state");
  const now = Date.now();
  if (raw === "parked") {
    state.phase = "parked";
    state.startedAt = now - 48 * 60 * 1000;
    return;
  }
  if (raw === "ended") {
    state.phase = "ended";
    state.startedAt = now - 47 * 60 * 1000;
    state.endedAt = now;
  }
}

seedFromQuery();
render();
