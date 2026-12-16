// Cadastre os eventos aqui no formato YYYY-MM-DD
// Categorias disponíveis: 'letivo', 'prova', 'feriado', 'evento'
// O campo opcional 'descricao' pode ser adicionado em qualquer evento para exibir detalhes extras.
const eventosAcademicos = [
  { data: "2026-12-16", titulo: "Entrega de Notas Finais", tipo: "prova" },
  { data: "2026-12-18", titulo: "Encerramento do Semestre", tipo: "letivo" },
  { data: "2026-12-25", titulo: "Natal (Recesso)", tipo: "feriado" },
  { data: "2027-02-01", titulo: "Início das Aulas 2027.1", tipo: "letivo" },
  { data: "2027-02-09", titulo: "Carnaval", tipo: "feriado" },
  { data: "2027-02-20", titulo: "Semana de Integração", tipo: "evento" }
];

const CATEGORY_LABELS = {
  letivo: "Início/Fim Letivo",
  prova: "Avaliações",
  feriado: "Feriado / Recesso",
  evento: "Evento Acadêmico"
};

const CATEGORY_SHORT = {
  letivo: "Letivo",
  prova: "Avaliação",
  feriado: "Feriado",
  evento: "Evento"
};

const SHORT_MONTHS = [
  "JAN", "FEV", "MAR", "ABR", "MAI", "JUN",
  "JUL", "AGO", "SET", "OUT", "NOV", "DEZ"
];

// Referências ao DOM
const todayDisplayEl = document.getElementById("today-display");
const monthYearEl = document.getElementById("month-year");
const daysGridEl = document.getElementById("calendar-days");
const eventsListEl = document.getElementById("month-events-list");
const monthEventsCountEl = document.getElementById("month-events-count");

const summaryMonthCountEl = document.getElementById("summary-month-count");
const summaryMonthLabelEl = document.getElementById("summary-month-label");
const nextEventCardEl = document.getElementById("next-event-card");
const summaryNextTitleEl = document.getElementById("summary-next-title");
const summaryNextMetaEl = document.getElementById("summary-next-meta");
const summaryBreakdownEl = document.getElementById("summary-breakdown");

const selectedDateTitleEl = document.getElementById("selected-date-title");
const selectedDateBadgeEl = document.getElementById("selected-date-badge");
const selectedDayEventsEl = document.getElementById("selected-day-events");
const filterButtons = document.querySelectorAll(".filter-btn");

// Utilitários de data
function formatDateKey(year, monthIndex, day) {
  return `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function getTodayKey() {
  const now = new Date();
  return formatDateKey(now.getFullYear(), now.getMonth(), now.getDate());
}

function parseDateKey(dateStr) {
  const [year, month, day] = dateStr.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function formatRelativeDays(targetDateStr) {
  const today = parseDateKey(getTodayKey());
  const target = parseDateKey(targetDateStr);
  const diffMs = target - today;
  const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return "Hoje";
  if (diffDays === 1) return "Amanhã";
  return `em ${diffDays} dias`;
}

// Estado da aplicação
const initialToday = new Date();
let currentDate = new Date(initialToday.getFullYear(), initialToday.getMonth(), 1);
let selectedDateStr = getTodayKey();
let activeFilter = "all";
let nextEventData = null;

function getFilteredEvents() {
  if (activeFilter === "all") return eventosAcademicos;
  return eventosAcademicos.filter((ev) => ev.tipo === activeFilter);
}

function setActiveFilter(filterValue) {
  activeFilter = filterValue;
  filterButtons.forEach((btn) => {
    const isActive = btn.dataset.filter === filterValue;
    btn.classList.toggle("active", isActive);
    btn.setAttribute("aria-pressed", String(isActive));
  });
}

function renderTodayHeader() {
  const today = new Date();
  todayDisplayEl.textContent = today.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric"
  });
}

function renderSummary(year, month) {
  const prefix = `${year}-${String(month + 1).padStart(2, "0")}`;
  const filteredMonthEvents = getFilteredEvents().filter((ev) => ev.data.startsWith(prefix));
  const allMonthEvents = eventosAcademicos.filter((ev) => ev.data.startsWith(prefix));

  const monthLabel = new Date(year, month, 1).toLocaleDateString("pt-BR", {
    month: "long",
    year: "numeric"
  });

  summaryMonthCountEl.textContent = String(filteredMonthEvents.length);
  summaryMonthLabelEl.textContent =
    activeFilter === "all"
      ? `em ${monthLabel}`
      : `${CATEGORY_LABELS[activeFilter]} em ${monthLabel}`;

  // Próximo evento acadêmico a partir de hoje
  const todayKey = getTodayKey();
  const upcoming = eventosAcademicos
    .filter((ev) => ev.data >= todayKey)
    .sort((a, b) => a.data.localeCompare(b.data));

  if (upcoming.length > 0) {
    nextEventData = upcoming[0];
    const eventDate = parseDateKey(nextEventData.data);
    const formattedDate = eventDate.toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric"
    });
    summaryNextTitleEl.textContent = nextEventData.titulo;
    summaryNextMetaEl.textContent = `${formattedDate} (${formatRelativeDays(nextEventData.data)}) • Clique para ver`;
    nextEventCardEl.setAttribute("aria-disabled", "false");
  } else {
    nextEventData = null;
    summaryNextTitleEl.textContent = "Nenhum evento futuro";
    summaryNextMetaEl.textContent = "Todos os eventos cadastrados já ocorreram";
    nextEventCardEl.setAttribute("aria-disabled", "true");
  }

  // Distribuição por categoria no mês exibido
  summaryBreakdownEl.innerHTML = "";
  const counts = { letivo: 0, prova: 0, feriado: 0, evento: 0 };
  allMonthEvents.forEach((ev) => {
    if (Object.prototype.hasOwnProperty.call(counts, ev.tipo)) {
      counts[ev.tipo] += 1;
    }
  });

  const nonZeroTypes = Object.keys(counts).filter((tipo) => counts[tipo] > 0);
  if (nonZeroTypes.length === 0) {
    const emptySpan = document.createElement("span");
    emptySpan.className = "breakdown-empty";
    emptySpan.textContent = "Sem registros neste mês";
    summaryBreakdownEl.appendChild(emptySpan);
  } else {
    nonZeroTypes.forEach((tipo) => {
      const chip = document.createElement("span");
      chip.className = `breakdown-chip ${tipo}`;
      chip.textContent = `${counts[tipo]} ${CATEGORY_SHORT[tipo]}`;
      summaryBreakdownEl.appendChild(chip);
    });
  }
}

function renderSelectedDayPanel() {
  const dateObj = parseDateKey(selectedDateStr);
  const fullDateLabel = dateObj.toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });

  selectedDateTitleEl.textContent = fullDateLabel;
  selectedDateBadgeEl.hidden = selectedDateStr !== getTodayKey();

  selectedDayEventsEl.innerHTML = "";
  const dayEvents = getFilteredEvents().filter((ev) => ev.data === selectedDateStr);

  if (dayEvents.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    const totalOnDay = eventosAcademicos.filter((ev) => ev.data === selectedDateStr).length;
    empty.textContent =
      totalOnDay > 0 && activeFilter !== "all"
        ? `Nenhum evento na categoria "${CATEGORY_LABELS[activeFilter]}" para esta data.`
        : "Nenhum evento cadastrado para esta data.";
    selectedDayEventsEl.appendChild(empty);
    return;
  }

  dayEvents.forEach((ev) => {
    const item = document.createElement("div");
    item.className = `detail-event-item ${ev.tipo}`;

    const badge = document.createElement("span");
    badge.className = `badge ${ev.tipo}`;
    badge.textContent = CATEGORY_LABELS[ev.tipo] || ev.tipo;

    const title = document.createElement("strong");
    title.className = "detail-event-title";
    title.textContent = ev.titulo;

    item.appendChild(badge);
    item.appendChild(title);

    if (ev.descricao) {
      const desc = document.createElement("p");
      desc.className = "detail-event-desc";
      desc.textContent = ev.descricao;
      item.appendChild(desc);
    }

    selectedDayEventsEl.appendChild(item);
  });
}

function renderMonthEventsList(year, month) {
  eventsListEl.innerHTML = "";
  const prefix = `${year}-${String(month + 1).padStart(2, "0")}`;

  const monthEvents = getFilteredEvents()
    .filter((ev) => ev.data.startsWith(prefix))
    .sort((a, b) => a.data.localeCompare(b.data));

  monthEventsCountEl.textContent = String(monthEvents.length);

  if (monthEvents.length === 0) {
    const li = document.createElement("li");
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent =
      activeFilter === "all"
        ? "Nenhum evento cadastrado para este mês."
        : `Nenhum evento de "${CATEGORY_LABELS[activeFilter]}" neste mês.`;
    li.appendChild(empty);
    eventsListEl.appendChild(li);
    return;
  }

  monthEvents.forEach((ev) => {
    const [, monthPart, dayPart] = ev.data.split("-");
    const monthShort = SHORT_MONTHS[Number(monthPart) - 1] || "";

    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "month-event-btn";
    if (ev.data === selectedDateStr) {
      btn.classList.add("is-selected");
    }

    const dateBox = document.createElement("span");
    dateBox.className = `month-event-date ${ev.tipo}`;

    const daySpan = document.createElement("span");
    daySpan.className = "month-event-day";
    daySpan.textContent = dayPart;

    const monSpan = document.createElement("span");
    monSpan.className = "month-event-mon";
    monSpan.textContent = monthShort;

    dateBox.appendChild(daySpan);
    dateBox.appendChild(monSpan);

    const info = document.createElement("span");
    info.className = "month-event-info";

    const titleSpan = document.createElement("span");
    titleSpan.className = "month-event-title";
    titleSpan.textContent = ev.titulo;
    titleSpan.title = ev.titulo;

    const catSpan = document.createElement("span");
    catSpan.className = "month-event-cat";
    catSpan.textContent = CATEGORY_LABELS[ev.tipo] || ev.tipo;

    info.appendChild(titleSpan);
    info.appendChild(catSpan);

    btn.appendChild(dateBox);
    btn.appendChild(info);

    btn.addEventListener("click", () => {
      selectedDateStr = ev.data;
      renderCalendar(currentDate);
    });

    li.appendChild(btn);
    eventsListEl.appendChild(li);
  });
}

function renderCalendar(date) {
  const year = date.getFullYear();
  const month = date.getMonth();

  const monthName = date.toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
  monthYearEl.textContent = monthName;

  daysGridEl.innerHTML = "";

  const firstDayIndex = new Date(year, month, 1).getDay();
  const totalDays = new Date(year, month + 1, 0).getDate();
  const todayKey = getTodayKey();
  const filteredEvents = getFilteredEvents();

  // Células vazias antes do dia 1
  for (let i = 0; i < firstDayIndex; i++) {
    const emptyCell = document.createElement("div");
    emptyCell.classList.add("day-cell", "empty");
    emptyCell.setAttribute("aria-hidden", "true");
    daysGridEl.appendChild(emptyCell);
  }

  // Preenche os dias do mês
  for (let day = 1; day <= totalDays; day++) {
    const dateStr = formatDateKey(year, month, day);
    const dayOfWeek = new Date(year, month, day).getDay();
    const dayEvents = filteredEvents.filter((ev) => ev.data === dateStr);

    const cell = document.createElement("button");
    cell.type = "button";
    cell.classList.add("day-cell");
    cell.dataset.date = dateStr;

    if (dayOfWeek === 0 || dayOfWeek === 6) {
      cell.classList.add("weekend-cell");
    }
    if (dateStr === todayKey) {
      cell.classList.add("today");
    }
    if (dateStr === selectedDateStr) {
      cell.classList.add("selected");
      cell.setAttribute("aria-pressed", "true");
    } else {
      cell.setAttribute("aria-pressed", "false");
    }

    const eventCountText =
      dayEvents.length === 0
        ? "sem eventos"
        : dayEvents.length === 1
          ? "1 evento"
          : `${dayEvents.length} eventos`;
    cell.setAttribute("aria-label", `Dia ${day} de ${monthName}, ${eventCountText}`);

    const topRow = document.createElement("div");
    topRow.className = "day-cell-top";

    const dayNumber = document.createElement("span");
    dayNumber.className = "day-number";
    dayNumber.textContent = String(day);
    topRow.appendChild(dayNumber);
    cell.appendChild(topRow);

    if (dayEvents.length > 0) {
      const dotsContainer = document.createElement("div");
      dotsContainer.className = "events-dots";

      dayEvents.forEach((ev) => {
        const pill = document.createElement("div");
        pill.classList.add("event-pill", ev.tipo);
        pill.textContent = ev.titulo;
        pill.title = ev.titulo;
        dotsContainer.appendChild(pill);
      });

      cell.appendChild(dotsContainer);
    }

    cell.addEventListener("click", () => {
      selectedDateStr = dateStr;
      renderCalendar(currentDate);
    });

    daysGridEl.appendChild(cell);
  }

  // Células vazias ao final para fechar a última linha da grade com 7 colunas
  const totalRendered = firstDayIndex + totalDays;
  const trailingEmpty = (7 - (totalRendered % 7)) % 7;
  for (let i = 0; i < trailingEmpty; i++) {
    const emptyCell = document.createElement("div");
    emptyCell.classList.add("day-cell", "empty");
    emptyCell.setAttribute("aria-hidden", "true");
    daysGridEl.appendChild(emptyCell);
  }

  renderSummary(year, month);
  renderSelectedDayPanel();
  renderMonthEventsList(year, month);
}

// Eventos de navegação mensal (sempre no dia 1 para evitar pulo em meses curtos)
document.getElementById("prev-month").addEventListener("click", () => {
  currentDate = new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1);
  renderCalendar(currentDate);
});

document.getElementById("next-month").addEventListener("click", () => {
  currentDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1);
  renderCalendar(currentDate);
});

document.getElementById("today-btn").addEventListener("click", () => {
  const now = new Date();
  currentDate = new Date(now.getFullYear(), now.getMonth(), 1);
  selectedDateStr = getTodayKey();
  renderCalendar(currentDate);
});

// Eventos dos botões de filtro por categoria
filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    setActiveFilter(btn.dataset.filter);
    renderCalendar(currentDate);
  });
});

// Clique ou tecla Enter/Espaço no card "Próximo evento" leva direto à data
function jumpToNextEvent() {
  if (!nextEventData) return;
  const target = parseDateKey(nextEventData.data);
  currentDate = new Date(target.getFullYear(), target.getMonth(), 1);
  selectedDateStr = nextEventData.data;

  if (activeFilter !== "all" && activeFilter !== nextEventData.tipo) {
    setActiveFilter("all");
  }

  renderCalendar(currentDate);
}

nextEventCardEl.addEventListener("click", jumpToNextEvent);
nextEventCardEl.addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    jumpToNextEvent();
  }
});

// Inicialização
renderTodayHeader();
renderCalendar(currentDate);
