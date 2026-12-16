# Documentação Técnica — Calendário Acadêmico

Este documento explica, passo a passo, a arquitetura e cada trecho de código dos três arquivos que compõem o **Calendário Acadêmico** (`index.html`, `style.css` e `script.js`).

---

## 1. Visão Geral da Arquitetura

O projeto segue a separação clássica de responsabilidades da web:

1. **`index.html` (Estrutura):** define o esqueleto da página — cabeçalho, botões de navegação, legenda de categorias, cabeçalho dos dias da semana e dois containers vazios (`#calendar-days` e `#month-events-list`) que serão preenchidos dinamicamente via JavaScript.
2. **`style.css` (Apresentação):** define paleta de cores com variáveis CSS, layout em grid de 7 colunas para o calendário, estilização das etiquetas de eventos e regras responsivas para dispositivos móveis.
3. **`script.js` (Comportamento e Dados):** armazena a lista de eventos acadêmicos, calcula os dias de cada mês, desenha a grade e a lista mensal no DOM e responde aos cliques dos botões de navegação.

### Fluxo de Execução

```text
Navegador carrega index.html
  ├── Carrega style.css (aplica layout e cores)
  └── Carrega script.js (ao final do <body>)
        ├── Lê a lista `eventosAcademicos`
        ├── Captura elementos do DOM (`#month-year`, `#calendar-days`, `#month-events-list`)
        ├── Inicializa `currentDate` com a data atual (`new Date()`)
        ├── Registra eventos de clique nos botões (`prev-month`, `next-month`, `today-btn`)
        └── Executa `renderCalendar(currentDate)`
              ├── Atualiza o título do mês/ano
              ├── Calcula quantas células vazias existem antes do dia 1
              ├── Cria cada dia do mês e insere os eventos daquela data
              └── Chama `renderMonthEventsList(year, month)` para preencher o painel inferior
```

---

## 2. Documentação Passo a Passo — `index.html`

### Passo 2.1 — Declaração do documento e metadados (linhas 1–8)

```html
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Calendário Acadêmico</title>
  <link rel="stylesheet" href="style.css" />
</head>
```

- `<!DOCTYPE html>`: informa ao navegador que o documento usa HTML5.
- `lang="pt-BR"`: define o idioma da página como português do Brasil (importante para acessibilidade e leitores de tela).
- `<meta charset="UTF-8" />`: garante a exibição correta de acentos e caracteres especiais (`á`, `ç`, `ê`, etc.).
- `<meta name="viewport" ... />`: faz o layout respeitar a largura real da tela em smartphones e tablets, permitindo que as `@media` queries do CSS funcionem corretamente.
- `<link rel="stylesheet" href="style.css" />`: vincula a folha de estilos.

### Passo 2.2 — Container principal e cabeçalho (linhas 9–22)

```html
<body>
  <main class="container">
    <header class="cal-header">
      <div>
        <h1>Calendário Acadêmico</h1>
        <p class="subtitle">Datas letivas, avaliações e feriados</p>
      </div>
      <div class="nav-controls">
        <button id="prev-month" aria-label="Mês anterior">&#10094;</button>
        <h2 id="month-year"></h2>
        <button id="next-month" aria-label="Próximo mês">&#10095;</button>
        <button id="today-btn" class="btn-today">Hoje</button>
      </div>
    </header>
```

- `<main class="container">`: envolve o conteúdo principal em um cartão centralizado.
- `<header class="cal-header">`: divide o topo em dois blocos: título/subtítulo à esquerda e controles de navegação (`.nav-controls`) à direita.
- **IDs usados pelo JavaScript:**
  - `id="prev-month"`: botão de mês anterior (`&#10094;` renderiza `❮`). Possui `aria-label="Mês anterior"` para acessibilidade, já que o conteúdo visual é apenas um símbolo.
  - `id="month-year"`: `<h2>` inicialmente vazio; o JavaScript preenche com o nome do mês e o ano (ex.: `dezembro de 2026`).
  - `id="next-month"`: botão de próximo mês (`&#10095;` renderiza `❯`), também com `aria-label`.
  - `id="today-btn"`: botão que retorna à data atual.

### Passo 2.3 — Legenda de categorias (linhas 24–29)

```html
    <div class="legend">
      <span class="badge letivo">Início/Fim Letivo</span>
      <span class="badge prova">Avaliações</span>
      <span class="badge feriado">Feriado / Recesso</span>
      <span class="badge evento">Evento Acadêmico</span>
    </div>
```

- Exibe as 4 categorias de eventos com a classe base `.badge` combinada à classe de cor correspondente (`.letivo`, `.prova`, `.feriado`, `.evento`).
- Essas mesmas 4 classes de cor são reutilizadas no `script.js` ao renderizar eventos tanto na grade quanto na lista inferior.

### Passo 2.4 — Grade do calendário (linhas 31–42)

```html
    <section class="calendar-wrapper">
      <div class="weekdays">
        <div>Dom</div>
        <div>Seg</div>
        <div>Ter</div>
        <div>Qua</div>
        <div>Qui</div>
        <div>Sex</div>
        <div>Sáb</div>
      </div>
      <div id="calendar-days" class="days-grid"></div>
    </section>
```

- `.weekdays`: linha fixa com as abreviações dos 7 dias da semana, começando no domingo (`Dom` = índice `0` no método `Date.prototype.getDay()` do JavaScript).
- `#calendar-days`: container vazio com a classe `.days-grid`. Toda vez que o mês muda, o JavaScript limpa esse elemento e gera as células do mês selecionado dentro dele.

### Passo 2.5 — Painel de eventos do mês e importação do script (linhas 44–52)

```html
    <section class="events-panel">
      <h3>Eventos neste mês</h3>
      <ul id="month-events-list"></ul>
    </section>
  </main>

  <script src="script.js"></script>
</body>
</html>
```

- `#month-events-list`: lista não ordenada (`<ul>`) preenchida dinamicamente pela função `renderMonthEventsList()`.
- `<script src="script.js"></script>`: posicionado no final do `<body>` para garantir que todos os elementos HTML já existam no DOM quando `document.getElementById(...)` for executado.

---

## 3. Documentação Passo a Passo — `style.css`

### Passo 3.1 — Variáveis CSS / Design Tokens (linhas 1–14)

```css
:root {
  --bg: #f4f6f9;
  --surface: #ffffff;
  --text: #1f2937;
  --muted: #6b7280;
  --border: #e5e7eb;
  --primary: #1d4ed8;

  /* Categorias acadêmicas */
  --cor-letivo: #16a34a;
  --cor-prova: #dc2626;
  --cor-feriado: #d97706;
  --cor-evento: #7c3aed;
}
```

- Centraliza todas as cores da interface no seletor `:root`.
- Facilita manutenção: para alterar o tema ou a cor de uma categoria em toda a página, basta mudar o valor hexadecimal aqui.

### Passo 3.2 — Reset global e estrutura base (linhas 16–36)

- `* { box-sizing: border-box; margin: 0; padding: 0; font-family: ... }`: remove margens/espaçamentos padrão dos navegadores, adota `border-box` (largura inclui padding e borda) e usa a fonte nativa do sistema operacional (`system-ui`) para carregamento instantâneo.
- `body`: define fundo cinza claro (`--bg`), cor padrão do texto (`--text`) e espaçamento externo (`2rem 1rem`).
- `.container`: limita a largura máxima a `960px`, centraliza horizontalmente (`margin: 0 auto`), aplica fundo branco (`--surface`), cantos arredondados (`12px`) e sombra suave.

### Passo 3.3 — Cabeçalho e controles de navegação (linhas 38–89)

- `.cal-header`: usa Flexbox (`justify-content: space-between; flex-wrap: wrap`) para alinhar título e controles na mesma linha em telas largas e quebrar linha automaticamente quando necessário.
- `.nav-controls h2`: define `min-width: 170px` e `text-align: center` para evitar que os botões `<` e `>` fiquem "pulando" de posição conforme muda o tamanho do nome do mês (ex.: "maio" vs. "setembro"). `text-transform: capitalize` coloca a primeira letra em maiúscula.
- `button` e `.btn-today`: estiliza botões padrão com transição suave no `hover`, e destaca o botão **Hoje** com fundo azul (`--primary`) e texto branco.

### Passo 3.4 — Legenda e cores das categorias (linhas 91–109)

- `.legend`: alinha as etiquetas em linha com quebra automática (`flex-wrap: wrap`).
- `.badge`: estilo de pílula arredondada (`border-radius: 999px`) usado tanto na legenda quanto nos marcadores de dia no painel inferior.
- `.letivo`, `.prova`, `.feriado`, `.evento`: aplicam a cor de fundo correspondente a cada categoria usando as variáveis de `:root`.

### Passo 3.5 — Grade do calendário e células dos dias (linhas 111–167)

- `.weekdays, .days-grid`: ambos usam `display: grid; grid-template-columns: repeat(7, 1fr);`, garantindo alinhamento exato entre os rótulos `Dom..Sáb` e as 7 colunas de dias.
- **Truque de bordas sem duplicação:** `.days-grid` aplica apenas borda superior (`border-top`) e esquerda (`border-left`), enquanto cada `.day-cell` aplica borda direita (`border-right`) e inferior (`border-bottom`). Assim todas as divisórias ficam com exatos `1px`.
- `.day-cell`: cada célula tem altura mínima de `92px` e empilha verticalmente (`flex-direction: column`) o número do dia e suas pílulas de eventos.
- `.day-cell.empty`: colore em cinza bem claro (`#fafafa`) as células vazias antes do dia 1.
- `.day-number` e `.day-cell.today .day-number`: formata o número do dia em um círculo de `24x24px`; quando a célula tem a classe `.today`, esse círculo ganha fundo azul (`--primary`) e número branco.
- `.event-pill`: barra colorida para o evento dentro da célula. As propriedades `white-space: nowrap; overflow: hidden; text-overflow: ellipsis;` impedem que títulos longos quebrem o layout, cortando-os com reticências (`...`).

### Passo 3.6 — Painel de eventos mensais (linhas 169–192)

- `.events-panel`: adiciona separador superior (`border-top`) e espaçamento.
- `#month-events-list` e `#month-events-list li`: remove marcadores padrão de lista (`list-style: none`) e dispõe cada item em linha com a etiqueta colorida do dia ao lado do título em negrito.

### Passo 3.7 — Responsividade (`@media`) (linhas 194–262)

O arquivo possui dois blocos de media queries:

1. **`@media (max-width: 600px)` (linhas 194–201):** reduz a altura mínima de `.day-cell` para `64px` e a fonte de `.event-pill` para `0.65rem`.
2. **`@media (max-width: 640px)` (linhas 203–262):** adapta o calendário para celulares:
   - Reduz paddings de `body` e `.container`.
   - Empilha e centraliza o cabeçalho (`.cal-header`).
   - Compacta `.day-cell` (`min-height: 54px`, centralizada).
   - Transforma `.event-pill` em **bolinhas coloridas de `8x8px`** (`border-radius: 50%`, `font-size: 0`), evitando texto ilegível em células estreitas — o usuário lê os detalhes completos no painel inferior **"Eventos neste mês"**.

> **Observações técnicas sobre o CSS atual:**
> - Como o bloco `@media (max-width: 640px)` aparece **depois** de `@media (max-width: 600px)` e abrange todas as larguras até `640px` (incluindo `<= 600px`), suas regras para `.day-cell` e `.event-pill` sobrescrevem as regras do bloco de `600px`.
> - Os seletores `.day-cell .events-dots`, `.filter-bar` e `.filter-btn` (linhas 242–261) já estão preparados no CSS para futuras funcionalidades (agrupar bolinhas lado a lado e barra horizontal de filtros por categoria), embora ainda não tenham elementos correspondentes no HTML/JS atual.

---

## 4. Documentação Passo a Passo — `script.js`

### Passo 4.1 — Base de dados dos eventos (linhas 1–10)

```js
const eventosAcademicos = [
  { data: "2026-12-16", titulo: "Entrega de Notas Finais", tipo: "prova" },
  { data: "2026-12-18", titulo: "Encerramento do Semestre", tipo: "letivo" },
  { data: "2026-12-25", titulo: "Natal (Recesso)", tipo: "feriado" },
  { data: "2027-02-01", titulo: "Início das Aulas 2027.1", tipo: "letivo" },
  { data: "2027-02-09", titulo: "Carnaval", tipo: "feriado" },
  { data: "2027-02-20", titulo: "Semana de Integração", tipo: "evento" }
];
```

- Array de objetos JavaScript que funciona como o "banco de dados" estático do calendário.
- O formato ISO simplificado `YYYY-MM-DD` foi escolhido por dois motivos:
  1. Facilita a comparação exata por string (`ev.data === dateStr`) e por prefixo mensal (`ev.data.startsWith("2026-12")`).
  2. Permite ordenação cronológica direta usando ordenação alfabética (`localeCompare`).

### Passo 4.2 — Referências ao DOM e estado da aplicação (linhas 12–16)

```js
const monthYearEl = document.getElementById("month-year");
const daysGridEl = document.getElementById("calendar-days");
const eventsListEl = document.getElementById("month-events-list");

let currentDate = new Date();
```

- Armazena em constantes as referências aos 3 elementos HTML atualizados dinamicamente, evitando buscas repetidas no DOM.
- `currentDate`: única variável de estado da aplicação. Guarda a data correspondente ao mês/ano atualmente exibido na tela, começando pela data atual do dispositivo do usuário.

### Passo 4.3 — Função `renderCalendar(date)` (linhas 18–72)

Esta é a função principal, responsável por desenhar o calendário inteiro para o mês contido em `date`.

#### 1. Extração de ano, mês e atualização do título (linhas 19–26)

```js
const year = date.getFullYear();
const month = date.getMonth();

const monthName = date.toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
monthYearEl.textContent = monthName;

daysGridEl.innerHTML = "";
```

- `getFullYear()` retorna o ano com 4 dígitos (ex.: `2026`).
- `getMonth()` retorna o mês indexado em zero (`0` = janeiro, `11` = dezembro).
- `toLocaleDateString("pt-BR", ...)` formata automaticamente o título em português (ex.: `"dezembro de 2026"`).
- `daysGridEl.innerHTML = ""` limpa a grade do mês anterior antes de desenhar o novo.

#### 2. Cálculo de posicionamento e quantidade de dias (linhas 28–30)

```js
const firstDayIndex = new Date(year, month, 1).getDay();
const totalDays = new Date(year, month + 1, 0).getDate();
const today = new Date();
```

- `firstDayIndex`: descobre em qual dia da semana cai o dia `1` do mês (`0` = Domingo, `1` = Segunda, ..., `6` = Sábado). Esse número determina quantas células vazias devem aparecer antes do dia 1.
- `totalDays`: usa um truque nativo do `Date` — pedir o **dia `0` do mês seguinte** (`month + 1, 0`) retorna o **último dia do mês atual**, tratando automaticamente meses de 28, 29 (anos bissextos), 30 e 31 dias.
- `today`: captura a data real de hoje para destacar a célula correspondente.

#### 3. Inserção das células vazias iniciais (linhas 33–37)

```js
for (let i = 0; i < firstDayIndex; i++) {
  const emptyCell = document.createElement("div");
  emptyCell.classList.add("day-cell", "empty");
  daysGridEl.appendChild(emptyCell);
}
```

- Se o mês começa numa quarta-feira (`firstDayIndex === 3`), este laço insere 3 células vazias (Domingo, Segunda e Terça) para que o dia 1 fique alinhado na coluna de Quarta.

#### 4. Geração de cada dia do mês e seus eventos (linhas 40–69)

```js
for (let day = 1; day <= totalDays; day++) {
  const cell = document.createElement("div");
  cell.classList.add("day-cell");

  const isToday =
    day === today.getDate() &&
    month === today.getMonth() &&
    year === today.getFullYear();

  if (isToday) cell.classList.add("today");
```

- Cria a `div.day-cell` para cada dia de `1` até `totalDays`.
- Verifica se dia, mês e ano coincidem com `today`; em caso positivo, adiciona a classe `.today` (que ativa o círculo azul no CSS).

Em seguida, insere o número do dia e busca eventos para aquela data:

```js
  const dayNumber = document.createElement("span");
  dayNumber.classList.add("day-number");
  dayNumber.textContent = day;
  cell.appendChild(dayNumber);

  const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  const dayEvents = eventosAcademicos.filter((ev) => ev.data === dateStr);

  dayEvents.forEach((ev) => {
    const pill = document.createElement("div");
    pill.classList.add("event-pill", ev.tipo);
    pill.textContent = ev.titulo;
    pill.title = ev.titulo;
    cell.appendChild(pill);
  });

  daysGridEl.appendChild(cell);
}
```

- `month + 1`: converte o mês de `0–11` para `1–12`.
- `.padStart(2, "0")`: garante dois dígitos (ex.: `2` vira `"02"`), montando `dateStr` no formato `"YYYY-MM-DD"`.
- `eventosAcademicos.filter(...)`: retorna todos os eventos cuja propriedade `data` seja igual a `dateStr`.
- Para cada evento encontrado, cria uma `div` com as classes `.event-pill` e a categoria (`ev.tipo`), define o texto e adiciona o atributo `title` (tooltip nativo do navegador ao passar o mouse).

#### 5. Chamada à lista mensal (linha 71)

```js
renderMonthEventsList(year, month);
```

- Ao finalizar a grade, atualiza automaticamente o painel inferior com os eventos daquele mesmo mês/ano.

### Passo 4.4 — Função `renderMonthEventsList(year, month)` (linhas 74–96)

```js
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
```

1. **Limpeza:** esvazia `#month-events-list`.
2. **Filtro por mês:** gera o prefixo `"YYYY-MM"` (ex.: `"2026-12"`) e filtra apenas os eventos que começam com esse prefixo.
3. **Ordenação cronológica:** ordena os eventos do menor dia para o maior com `a.data.localeCompare(b.data)`.
4. **Estado vazio:** caso não existam eventos no mês, exibe a mensagem `"Nenhum evento cadastrado para este mês."` e encerra a função (`return`).
5. **Renderização:** extrai o dia com `ev.data.split("-")[2]` (terceira parte de `"YYYY-MM-DD"`) e cria um `<li>` com a etiqueta colorida (`Dia XX`) e o título em negrito.

### Passo 4.5 — Listeners de navegação e inicialização (linhas 98–114)

```js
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
```

- **`prev-month`:** subtrai 1 mês de `currentDate` (o `Date` do JS muda o ano automaticamente de janeiro para dezembro do ano anterior) e redesenha o calendário.
- **`next-month`:** soma 1 mês em `currentDate` (também virando o ano automaticamente de dezembro para janeiro) e redesenha.
- **`today-btn`:** recria `currentDate` com a data atual e redesenha.
- **Inicialização:** chama `renderCalendar(currentDate)` uma vez assim que o script é carregado para exibir o mês atual imediatamente.

---

## 5. Pontos de Atenção e Possíveis Melhorias Futuras

1. **Navegação no dia 31:** o método `currentDate.setMonth(currentDate.getMonth() + 1)` pode pular meses mais curtos se `currentDate` estiver no dia `31` (por exemplo, de 31 de janeiro para fevereiro, o JavaScript ajusta automaticamente para março). Uma melhoria simples é fixar o dia em `1` (`currentDate.setDate(1)`) antes de alterar o mês.
2. **Novas categorias de eventos:** para criar uma nova categoria (ex.: `matricula`), basta:
   - Adicionar `--cor-matricula: #0284c7;` em `:root` no `style.css`;
   - Criar a classe `.matricula { background: var(--cor-matricula); }` no `style.css`;
   - Adicionar `<span class="badge matricula">Matrícula</span>` na `.legend` do `index.html`;
   - Usar `tipo: "matricula"` nos objetos de `eventosAcademicos` no `script.js`.
3. **Agrupamento de bolinhas no mobile:** o CSS já prevê `.day-cell .events-dots`; caso queira que múltiplos eventos no mesmo dia fiquem lado a lado no celular, basta envolver as `.event-pill` dentro de uma `<div class="events-dots">` no `script.js`.
