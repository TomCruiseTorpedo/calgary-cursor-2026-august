const ZONES = [
  {
    id: "beltline",
    code: "2244",
    name: "8 Avenue SW",
    neighbourhood: "Beltline",
    ratePerHour: 3.5,
    hours: "9am–6pm · Mon–Sat",
    x: 198,
    y: 318,
  },
  {
    id: "kensington",
    code: "1872",
    name: "Kensington Road",
    neighbourhood: "Kensington",
    ratePerHour: 2.5,
    hours: "9am–6pm · Mon–Sat",
    x: 118,
    y: 158,
  },
  {
    id: "east-village",
    code: "3108",
    name: "Riverfront Avenue",
    neighbourhood: "East Village",
    ratePerHour: 3,
    hours: "9am–8pm · daily",
    x: 292,
    y: 236,
  },
  {
    id: "seventeenth",
    code: "2451",
    name: "17 Avenue SW",
    neighbourhood: "17th Avenue",
    ratePerHour: 2.75,
    hours: "9am–9pm · daily",
    x: 162,
    y: 412,
  },
];

const VEHICLES = [
  { id: "civic", name: "Civic", plate: "ABC-124", owner: "You" },
  { id: "outback", name: "Outback", plate: "SAM-882", owner: "Sam" },
];

const money = new Intl.NumberFormat("en-CA", {
  style: "currency",
  currency: "CAD",
});

const state = {
  phase: "idle",
  zoneId: "beltline",
  vehicleId: "civic",
  startedAt: null,
  endedAt: null,
};

let ticker = null;

function zone() {
  return ZONES.find((item) => item.id === state.zoneId);
}

function vehicle() {
  return VEHICLES.find((item) => item.id === state.vehicleId);
}

function elapsedMs() {
  if (state.startedAt === null) {
    return 0;
  }
  return (state.endedAt ?? Date.now()) - state.startedAt;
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

function statusCopy(phase) {
  switch (phase) {
    case "idle":
      return { eyebrow: "Calgary · on-street", headline: "You're at the curb." };
    case "starting":
      return { eyebrow: "Confirming zone", headline: "Parking…" };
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

function renderPins() {
  const pins = document.getElementById("pins");
  const here = document.getElementById("youAreHere");
  const active = zone();
  const leaving = state.phase === "leaving";
  pins.innerHTML = ZONES.map((item) => {
    const selected = item.id === state.zoneId;
    const rings = selected
      ? '<circle class="pin-ring" r="28"></circle><circle class="pin-ring delay" r="28"></circle>'
      : "";
    const dx = leaving && selected ? 52 : 0;
    const dy = leaving && selected ? -84 : 0;
    return `<g class="map-pin${selected ? " is-active" : ""}" data-zone="${item.id}" style="transition:transform 1s cubic-bezier(0.2,0.8,0.2,1)" transform="translate(${item.x + dx} ${item.y + dy})" role="button" aria-label="${item.neighbourhood} zone ${item.code}">
      ${rings}
      <circle class="pin-core" r="${selected ? 8 : 5}"></circle>
    </g>`;
  }).join("");
  here.innerHTML = `<g transform="translate(${active.x} ${active.y - 36})">
    <rect class="you-chip" x="-54" y="-18" width="108" height="22" rx="11"></rect>
    <text class="you-label" text-anchor="middle" y="-2">You are here</text>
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
  return `
    <div class="zone-card">
      <div>
        <p class="zone-kicker">${z.neighbourhood}</p>
        <p class="zone-name">${z.name}</p>
        <p class="zone-meta">Zone ${z.code} · ${z.hours}</p>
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
    <button type="button" class="park-btn" id="parkBtn" ${starting ? "disabled" : ""}>
      ${starting ? "Locking the curb…" : "Park here"}
    </button>
    <p class="fine-print">No login. No zone code. Visa •• 4242 — pay for the minutes you use.</p>
  `;
}

function parkedSheet() {
  const leaving = state.phase === "leaving";
  return `
    <div class="meter">
      <p class="meter-label">Live session</p>
      <p class="meter-time" id="meterTime">${formatDuration(elapsedMs())}</p>
      <p class="meter-cost" id="meterCost">${money.format(cost())}</p>
      <p class="meter-meta">${vehicle().plate} · ${zone().neighbourhood}</p>
    </div>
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
  const againBtn = document.getElementById("againBtn");
  if (againBtn) {
    againBtn.addEventListener("click", reset);
  }
}

function startTicker() {
  stopTicker();
  ticker = window.setInterval(() => {
    const time = document.getElementById("meterTime");
    const cad = document.getElementById("meterCost");
    if (!time || !cad) {
      return;
    }
    time.textContent = formatDuration(elapsedMs());
    cad.textContent = money.format(cost());
  }, 250);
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
    state.phase = "parked";
    render();
  }, 900);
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
  render();
}

function render() {
  const copy = statusCopy(state.phase);
  const parked = state.phase === "parked" || state.phase === "leaving";
  document.getElementById("frame").classList.toggle("is-parked", parked);
  document.getElementById("statusTitle").classList.toggle("is-parked", parked);
  document.getElementById("root").className = `curb-root phase-${state.phase}`;
  document.getElementById("map").classList.toggle("is-leaving", state.phase === "leaving");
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
  }
}

function seedFromQuery() {
  const raw = new URLSearchParams(window.location.search).get("state");
  const now = Date.now();
  if (raw === "parked") {
    state.phase = "parked";
    state.startedAt = now - 12 * 60 * 1000;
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
