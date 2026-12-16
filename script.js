// Cadastre os eventos aqui no formato YYYY-MM-DD
// Categorias disponíveis: 'letivo', 'prova', 'feriado', 'evento'
const eventosAcademicos = [
  { data: "2026-12-16", titulo: "Entrega de Notas Finais", tipo: "prova" },
  { data: "2026-12-18", titulo: "Encerramento do Semestre", tipo: "letivo" },
  { data: "2026-12-25", titulo: "Natal (Recesso)", tipo: "feriado" },
  { data: "2027-02-01", titulo: "Início das Aulas 2027.1", tipo: "letivo" },
  { data: "2027-02-09", titulo: "Carnaval", tipo: "feriado" },
  { data: "2027-02-20", titulo: "Semana de Integração", tipo: "evento" }
];

const monthYearEl = document.getElementById("month-year");
const daysGridEl = document.getElementById("calendar-days");
const eventsListEl = document.getElementById("month-events-list");

let currentDate = new Date();

function renderCalendar(date) {
  const year = date.getFullYear();
  const month = date.getMonth();

  // Formata título (ex: "dezembro de 2026")
  const monthName = date.toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
  monthYearEl.textContent = monthName;

  daysGridEl.innerHTML = "";

  const firstDayIndex = new Date(year, month, 1).getDay();
  const totalDays = new Date(year, month + 1, 0).getDate();
  const today = new Date();

  // Células vazias antes do dia 1
  for (let i = 0; i < firstDayIndex; i++) {
    const emptyCell = document.createElement("div");
    emptyCell.classList.add("day-cell", "empty");
    daysGridEl.appendChild(emptyCell);
  }

  // Preenche os dias do mês
  for (let day = 1; day <= totalDays; day++) {
    const cell = document.createElement("div");
    cell.classList.add("day-cell");

    const isToday =
      day === today.getDate() &&
      month === today.getMonth() &&
      year === today.getFullYear();

    if (isToday) cell.classList.add("today");

    const dayNumber = document.createElement("span");
    dayNumber.classList.add("day-number");
    dayNumber.textContent = day;
    cell.appendChild(dayNumber);

    // Formato YYYY-MM-DD para comparar com a lista
    const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    const dayEvents = eventosAcademicos.filter((ev) => ev.data === dateStr);

    dayEvents.forEach((ev) => {
      const pill = document.createElement("div");
      pill.classList.add("event-pill", ev.tipo);
      pill.textContent = ev.titulo;
      pill.title = ev.titulo; // Mostra texto completo ao passar o mouse
      cell.appendChild(pill);
    });

    daysGridEl.appendChild(cell);
  }

  renderMonthEventsList(year, month);
}

function renderMonthEventsList(year, month) {
  eventsListEl.innerHTML = "";
  const prefix = `${year}-${String(month + 1).padStart(2, "0")}`;

  const monthEvents = eventosAcademicos
    .filter((ev) => ev.data.startsWith(prefix))
    .sort((a, b) => a.data.localeCompare(b.data));

  if (monthEvents.length === 0) {
    eventsListEl.innerHTML = "<li>Nenhum evento cadastrado para este mês.</li>";
    return;
  }

  monthEvents.forEach((ev) => {
    const day = ev.data.split("-")[2];
    const li = document.createElement("li");
    li.innerHTML = `
      <span class="badge ${ev.tipo}">Dia ${day}</span>
      <strong>${ev.titulo}</strong>
    `;
    eventsListEl.appendChild(li);
  });
}

document.getElementById("prev-month").addEventListener("click", () => {
  currentDate.setMonth(currentDate.getMonth() - 1);
  renderCalendar(currentDate);
});

document.getElementById("next-month").addEventListener("click", () => {
  currentDate.setMonth(currentDate.getMonth() + 1);
  renderCalendar(currentDate);
});

document.getElementById("today-btn").addEventListener("click", () => {
  currentDate = new Date();
  renderCalendar(currentDate);
});

// Inicializa no mês atual
renderCalendar(currentDate);