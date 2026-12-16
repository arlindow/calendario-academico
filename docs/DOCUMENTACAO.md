# Documentação Técnica — Calendário Acadêmico (Portal Universitário)

Este documento explica, passo a passo, a arquitetura e cada bloco de código dos arquivos que compõem o projeto (`index.html`, `style.css` e `script.js`).

---

## 1. Visão Geral da Arquitetura

A aplicação é 100% client-side (estática) e divide as responsabilidades em três camadas:

1. **`index.html` (Estrutura Semântica):** organiza a página em banner institucional, faixa de resumo rápido (`summary-grid`), área principal em duas colunas (`workspace-grid`: calendário à esquerda e painel lateral à direita) e rodapé.
2. **`style.css` (Design System Institucional):** define tokens de cor em azul-marinho, grafite, dourado e tons suaves por categoria, além de estados visuais (hover, foco, dia atual, dia selecionado) e responsividade para tablets e celulares.
3. **`script.js` (Estado, Filtros e Renderização):** controla o estado (`currentDate`, `selectedDateStr`, `activeFilter`, `nextEventData`), aplica filtros por categoria e atualiza de forma segura os quatro blocos dinâmicos da interface.

### Fluxo de Execução

```text
Navegador carrega index.html
  ├── Carrega fontes (Plus Jakarta Sans / Inter) e style.css
  └── Executa script.js
        ├── Define `eventosAcademicos` e mapas de rótulos (`CATEGORY_LABELS`, `CATEGORY_SHORT`, `SHORT_MONTHS`)
        ├── Inicializa o estado:
        │     ├── `currentDate` (sempre no dia 1 do mês atual)
        │     ├── `selectedDateStr` (data de hoje em YYYY-MM-DD)
        │     └── `activeFilter` ("all")
        ├── Registra listeners: navegação mensal, botão Hoje, filtros por categoria e card Próximo Evento
        ├── Chama `renderTodayHeader()` (preenche data atual no banner)
        └── Chama `renderCalendar(currentDate)`
              ├── Desenha células vazias iniciais, dias do mês (botões clicáveis) e células vazias finais
              ├── Chama `renderSummary(year, month)` (cards de contagem, próximo evento e distribuição)
              ├── Chama `renderSelectedDayPanel()` (detalhes completos da data clicada)
              └── Chama `renderMonthEventsList(year, month)` (lista cronológica clicável do mês)
```

---

## 2. Documentação Passo a Passo — `index.html`

### Passo 2.1 — Metadados e fontes (linhas 1–11)

- Configura HTML5 em português (`lang="pt-BR"`), UTF-8 e viewport responsivo.
- Carrega via Google Fonts as famílias **Plus Jakarta Sans** (títulos e números de destaque) e **Inter** (texto e interface), mantendo fallback automático para fontes do sistema caso o usuário esteja offline.

### Passo 2.2 — Banner institucional (`.portal-banner`, linhas 13–36)

- Exibe o ícone SVG de calendário (`.brand-icon`), o selo `Portal Acadêmico` (`.portal-eyebrow`), o título principal `<h1>` e o subtítulo descritivo.
- À direita, `.banner-date-chip` contém `#today-display`, preenchido automaticamente pelo JavaScript com a data de hoje por extenso.

### Passo 2.3 — Faixa de resumo rápido (`.summary-grid`, linhas 40–60)

Contém 3 cartões:
1. **Eventos no mês exibido:** `#summary-month-count` (número) e `#summary-month-label` (mês/categoria).
2. **Próximo evento (`<button id="next-event-card">`):** botão nativo acessível que exibe `#summary-next-title` e `#summary-next-meta`. Ao clicar (ou acionar via teclado), leva o calendário diretamente para o mês e seleciona a data do próximo evento.
3. **Distribuição no mês:** container `#summary-breakdown` preenchido com chips de contagem por categoria.

### Passo 2.4 — Área de trabalho: Calendário (`.calendar-card`, linhas 63–122)

- **Barra de ferramentas (`.cal-toolbar`):** botões `#prev-month` e `#next-month` com ícones SVG, título dinâmico `#month-year` e botão `#today-btn` ("Voltar para hoje").
- **Barra de filtros (`.filter-group` / `.filter-bar`):** agrupada semanticamente em `<fieldset class="filter-group">` com `<legend class="sr-only">` para leitores de tela, contendo os 5 botões `.filter-btn` com `data-filter` (`all`, `letivo`, `prova`, `feriado`, `evento`) e atributo `aria-pressed`.
- **Grade (`.calendar-wrapper`):** cabeçalho fixo `.weekdays` (`Dom` a `Sáb`, destacando fins de semana com `.weekend`) e container `#calendar-days` (`role="grid"`).

### Passo 2.5 — Painel lateral (`.side-panel`, linhas 121–139)

1. **Card de data selecionada (`.day-detail-card`):** usa `aria-live="polite"` para anunciar mudanças a leitores de tela. Contém `#selected-date-title`, a etiqueta `#selected-date-badge` (`Hoje`, inicialmente oculta via atributo `hidden`) e a área `#selected-day-events`.
2. **Card de eventos do mês (`.events-panel`):** exibe contador `#month-events-count` e a lista `#month-events-list`.

---

## 3. Documentação Passo a Passo — `style.css`

### Passo 3.1 — Tokens de design (`:root`)

Organiza todas as variáveis do tema institucional:
- **Identidade e banner:** tons de azul-marinho (`--navy-950` a `--navy-700`), dourado institucional (`--accent-gold`) e `--banner-bg`, que controla o fundo do topo (gradiente azul por padrão). Para usar uma imagem de banner, basta adicionar a classe `.portal-banner--image` (com camada escura de contraste) ou `.portal-banner--image-pure` (imagem pura) no `<header>` de `index.html`.
- **Superfícies e texto:** fundo cinza-azulado claro (`--bg: #f1f5f9`), cartões brancos (`--surface`), grafite escuro para texto principal (`--text: #0f172a`) e secundário (`--text-secondary: #475569`).
- **Categorias acadêmicas:** cada categoria possui 3 variáveis — cor sólida (`--cor-*`), fundo suave (`--cor-*-bg`) e texto de alto contraste (`--cor-*-text`) — garantindo ótima legibilidade tanto nas etiquetas da grade quanto nos chips e badges.

### Passo 3.2 — Banner e sobreposição de cards

- `.portal-banner` ocupa `100%` da largura da tela (`width: 100%`), aplica `background-image: var(--banner-bg)` com `background-size: cover; background-position: center; background-repeat: no-repeat;` (garantindo que uma imagem de banner preencha toda a faixa superior exatamente como o fundo azul, sem distorcer), mantém `background-color: var(--navy-900)` como fallback imediato durante o carregamento e traz borda inferior dourada de `3px` com `padding-bottom: 3.5rem`.
- `.page-wrapper` usa margem superior negativa (`margin: -2.1rem auto 0`) para fazer os cards de resumo flutuarem suavemente sobre a base do banner, criando profundidade típica de portais modernos.

### Passo 3.3 — Layout em duas colunas e grade do calendário

- `.workspace-grid` cria duas colunas no desktop (`minmax(0, 1fr) 340px`), mantendo o painel de detalhes sempre visível ao lado da grade.
- `.weekdays, .days-grid` usam `repeat(7, minmax(0, 1fr))` (o `minmax(0, 1fr)` impede que títulos longos expandam uma coluna além de 1/7 da largura).
- `.day-cell` é estilizado como botão clicável com estados claros:
  - `.weekend-cell`: fundo levemente diferenciado para domingos e sábados.
  - `.today .day-number`: círculo preenchido em azul-marinho com texto branco.
  - `.selected`: fundo azul suave (`#eef4fc`) e borda interna de `2px` (`box-shadow: inset 0 0 0 2px var(--navy-900)`).
- `.event-pill`: no desktop, exibe fundo pastel com barra lateral colorida de `3px` e quebra automática de linha (`white-space: normal; overflow-wrap: break-word`), permitindo ler o título completo do evento diretamente dentro do quadrado da data sem cortes.

### Passo 3.4 — Responsividade (`@media`)

1. **`@media (max-width: 960px)` (Tablets):** empilha `.workspace-grid` em 1 coluna usando `minmax(0, 1fr)` (evitando estouro horizontal causado por elementos internos) e ajusta `.summary-grid` para 2 colunas + 1 card largo abaixo.
2. **`@media (max-width: 640px)` (Celulares):**
   - Empilha `.summary-grid` em `minmax(0, 1fr)` e centraliza os controles de navegação.
   - Ativa rolagem horizontal suave **interna** na `.filter-bar` (`overflow-x: auto; flex-wrap: nowrap; width: 100%`) sem empurrar a grade do calendário para fora da tela.
   - Compacta `.day-cell` para `54px` de altura e transforma `.event-pill` dentro de `.events-dots` em **bolinhas coloridas de `7x7px`** (`overflow: hidden`) lado a lado, mantendo as 7 colunas totalmente visíveis.
3. **`@media (max-width: 380px)` (Telas muito estreitas):** reduz levemente os paddings externos e ajusta `.day-cell` (`48px`) e `.day-number` (`22px`) para garantir encaixe confortável mesmo em celulares compactos.
4. **Acessibilidade de movimento (`@media (prefers-reduced-motion: no-preference)`):** animações de `transform` em `.summary-card-interactive` e `.btn-today` só são aplicadas quando o usuário não tem redução de movimento ativada no sistema operacional.

---

## 4. Documentação Passo a Passo — `script.js`

### Passo 4.1 — Dados e constantes auxiliares

- `eventosAcademicos`: lista de eventos com `data` (`YYYY-MM-DD`), `titulo`, `tipo` e o campo opcional `descricao`.
- `CATEGORY_LABELS`, `CATEGORY_SHORT` e `SHORT_MONTHS`: traduzem códigos internos (`"prova"`, `"letivo"`, índice de mês) para textos amigáveis em português.

### Passo 4.2 — Utilitários de data

- `formatDateKey(year, monthIndex, day)`: gera chaves padronizadas `"YYYY-MM-DD"` com `padStart(2, "0")`.
- `getTodayKey()`: devolve a data local atual no formato `"YYYY-MM-DD"`.
- `parseDateKey(dateStr)`: cria `new Date(year, month - 1, day)` no fuso local, evitando o bug comum de `new Date("2026-12-16")` ser interpretado como UTC e recuar um dia em fusos negativos como o do Brasil (`UTC-3`).
- `formatRelativeDays(targetDateStr)`: calcula a diferença em dias entre hoje e um evento futuro, retornando `"Hoje"`, `"Amanhã"` ou `"em X dias"`.

### Passo 4.3 — Gestão de estado e filtros

- `currentDate`: inicializado sempre no **dia 1** do mês (`new Date(year, month, 1)`). Isso elimina o bug clássico do JavaScript em que avançar um mês a partir do dia 31 pula meses mais curtos (como fevereiro).
- `selectedDateStr`: guarda a data atualmente selecionada (inicia com hoje).
- `activeFilter`: guarda a categoria ativa (`"all"` ou um dos 4 tipos).
- `getFilteredEvents()` e `setActiveFilter(filterValue)`: centralizam a filtragem e sincronizam a classe `.active` e o atributo `aria-pressed` dos botões de filtro.

### Passo 4.4 — Renderização dos blocos dinâmicos

1. **`renderTodayHeader()`:** escreve a data de hoje por extenso no banner superior.
2. **`renderSummary(year, month)`:**
   - Conta os eventos do mês exibido (respeitando `activeFilter`).
   - Encontra o próximo evento acadêmico com `ev.data >= todayKey` ordenado cronologicamente e armazena em `nextEventData` para habilitar o clique de atalho.
   - Calcula a distribuição por categoria no mês e renderiza chips coloridos com `document.createElement`.
3. **`renderSelectedDayPanel()`:**
   - Formata `selectedDateStr` com dia da semana por extenso.
   - Controla a visibilidade da tag `Hoje` (`selectedDateBadgeEl.hidden`).
   - Lista todos os eventos da data selecionada (respeitando o filtro ativo e informando caso existam eventos ocultos pelo filtro atual). Exibe também `ev.descricao` quando preenchida.
4. **`renderMonthEventsList(year, month)`:**
   - Filtra eventos cujo prefixo coincide com `"YYYY-MM"` e ordena por data (`localeCompare`).
   - Constrói cada item como um `<button class="month-event-btn">` clicável com miniatura de data (`16 / DEZ`), título e categoria. Ao clicar, atualiza `selectedDateStr` e sincroniza o destaque na grade e no painel de detalhes.
5. **`renderCalendar(date)` e funções auxiliares (`createEmptyCell`, `getEventCountLabel`, `createDayEventsContainer`, `createDayCell`):**
   - Limpa `#calendar-days`, gera as células vazias iniciais com `createEmptyCell()`, delega a montagem de cada dia acessível (classes `.weekend-cell`, `.today`, `.selected`, `aria-label` e `.events-dots`) para `createDayCell()` e fecha a última linha da grade com 7 colunas completas.
   - Essa divisão mantém baixa complexidade cognitiva e código fácil de manter.
   - Ao final, chama `renderSummary`, `renderSelectedDayPanel` e `renderMonthEventsList` para manter toda a página sincronizada.

> **Segurança na renderização:** todos os títulos e textos são inseridos via `textContent` (em vez de interpolação direta em `innerHTML`), prevenindo interpretação acidental de HTML/XSS caso algum título contenha caracteres especiais.

### Passo 4.5 — Interações e inicialização

- **Navegação mensal (`prev-month`, `next-month`, `today-btn`):** atualizam `currentDate` (sempre fixado no dia 1) e re-renderizam o calendário; `today-btn` também seleciona novamente a data de hoje.
- **Filtros (`.filter-btn`):** alteram `activeFilter` e re-renderizam toda a visão.
- **Atalho `jumpToNextEvent()`:** acionado por clique ou pelas teclas `Enter` / `Espaço` no card **Próximo evento**; posiciona o calendário no mês do evento, seleciona a data e, se o filtro ativo estiver ocultando aquela categoria, redefine o filtro para `"all"`.
- **Inicialização:** chama `renderTodayHeader()` e `renderCalendar(currentDate)` assim que o script carrega.

---

## 5. Versionamento com Tags e Troca de Aparência no GitHub Pages

As tags do Git funcionam como "marcadores congelados" de cada versão do projeto (por exemplo, `v1.0.0` com o visual clássico e `v2.0.0` com o visual **Portal Universitário**). Como o GitHub Pages publica sempre a partir de uma **branch** (e não diretamente de uma tag), abaixo está o passo a passo completo para consultar, testar e alternar qual versão fica no ar.

### 5.1 — Listar as tags disponíveis

```bash
git tag -l
```

Para ver os detalhes de uma tag específica (data, commit e descrição):

```bash
git show v2.0.0 --stat
```

### 5.2 — Testar outra tag localmente (sem alterar o site publicado)

Se quiser apenas abrir uma versão anterior no navegador do seu computador:

```bash
git checkout v1.0.0
```

Abra `index.html` no navegador para visualizar. Durante esse comando, o Git entra em modo apenas de leitura (*detached HEAD*). Quando terminar o teste, volte sempre para a branch principal:

```bash
git checkout main
```

### 5.3 — Alternar a aparência publicada no GitHub Pages

Você pode escolher entre duas formas seguras (ambas preservam todo o histórico sem apagar nada):

#### Opção A — Restaurar os arquivos da tag na branch `main` (Recomendada)

Ideal quando o GitHub Pages está configurado na branch `main` e você não quer alterar nenhuma configuração no site do GitHub.

**Para voltar o site para o visual da `v1.0.0`:**

```bash
git checkout main
git checkout v1.0.0 -- index.html style.css script.js
git commit -m "Publica aparência da versão v1.0.0"
git push origin main
```

**Para retornar o site para o visual Portal Universitário (`v2.0.0`):**

```bash
git checkout main
git checkout v2.0.0 -- index.html style.css script.js
git commit -m "Publica aparência da versão v2.0.0"
git push origin main
```

> **Atenção aos eventos cadastrados:** ao restaurar `script.js` de uma tag antiga, a lista `eventosAcademicos` volta ao conteúdo que estava salvo naquela tag. Se você tiver adicionado novos eventos depois, copie o array `eventosAcademicos` antes (ou atualize-o logo em seguida) e faça um novo commit.

#### Opção B — Criar branches fixas por tag e trocar pelo painel do GitHub

Se preferir alternar a aparência diretamente pelo navegador (sem precisar rodar comandos no terminal depois):

1. Crie uma branch para cada tag e envie ao GitHub (faça isso apenas uma vez):
   ```bash
   git branch tema-v1 v1.0.0
   git branch tema-v2 v2.0.0
   git push origin tema-v1 tema-v2
   ```
2. No repositório no GitHub, acesse **Settings** > **Pages**.
3. Em **Build and deployment > Branch**, escolha `tema-v1` (visual clássico), `tema-v2` (Portal Universitário) ou `main`, mantenha a pasta `/ (root)` e clique em **Save**.
4. Aguarde de 1 a 2 minutos e atualize a página publicada para ver a nova aparência no ar.

