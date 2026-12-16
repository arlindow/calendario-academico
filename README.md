# Calendário Acadêmico — Portal Universitário

Aplicação web estática, moderna e responsiva com visual institucional de **Portal Universitário** para consulta de **datas letivas, avaliações, feriados/recessos e eventos acadêmicos**, desenvolvida com HTML, CSS e JavaScript puro (sem dependências de build).

---

## Funcionalidades

- **Visual Institucional (Portal Universitário):** cabeçalho em azul-marinho com destaque dourado, tipografia moderna (`Plus Jakarta Sans` + `Inter`), cartões limpos, layout em duas colunas no desktop e exibição do **título completo dos eventos** dentro das células com quebra de linha automática.
- **Resumo Rápido no Topo:**
  - Contador de eventos no mês exibido (respeitando o filtro ativo).
  - Card interativo de **Próximo Evento** (mostra quantos dias faltam e, ao clicar, navega diretamente para o mês e seleciona a data do evento).
  - Distribuição rápida de eventos por categoria no mês.
- **Filtros Clicáveis por Categoria:** filtre instantaneamente a grade e o painel lateral por **Todos**, **Início/Fim Letivo**, **Avaliações**, **Feriado / Recesso** ou **Evento Acadêmico**.
- **Detalhes da Data Selecionada:** clique em qualquer dia do calendário (ou em qualquer item da lista mensal) para destacar a data e visualizar os detalhes completos no painel lateral.
- **Navegação Mensal:** botões de mês anterior/próximo e atalho **Voltar para hoje**.
- **Responsivo para Celular:** barra de filtros com rolagem horizontal suave e eventos compactados em marcadores coloridos abaixo do número do dia.

---

## Estrutura do Projeto

```text
calendario-academico/
├── index.html             # Estrutura HTML do portal, resumo, grade e painel lateral
├── style.css              # Design institucional, variáveis de cores e responsividade
├── script.js              # Eventos, filtros, resumo rápido e seleção interativa de dias
├── README.md              # Instruções de uso e publicação
├── imagens/               # Pasta opcional para a imagem de banner do topo (ex.: banner.jpg)
└── docs/
    └── DOCUMENTACAO.md    # Documentação técnica passo a passo de todo o código
```

---

## Como Usar

### 1. Executar localmente

Por ser uma aplicação estática (sem etapa de compilação):

1. Baixe ou clone este repositório.
2. Abra o arquivo `index.html` diretamente no navegador (duplo clique) **ou** utilize uma extensão como o **Live Server** no VS Code.

### 2. Interagir com o calendário

- Use as setas **`‹`** e **`›`** para mudar de mês ou clique em **`Voltar para hoje`**.
- Clique nos botões de categoria (**Todos**, **Início/Fim Letivo**, **Avaliações**, **Feriado / Recesso**, **Evento Acadêmico**) para filtrar a visualização.
- Clique em **qualquer dia da grade** ou em um **evento da lista mensal** para inspecionar os detalhes no card **Data selecionada**.
- Clique no card **Próximo evento** (no topo) para ir diretamente ao próximo compromisso acadêmico.

---

## Como Cadastrar ou Editar Eventos

A manutenção continua simples: para adicionar, alterar ou remover qualquer data, basta editar a constante `eventosAcademicos` no início do arquivo `script.js`. A grade, os filtros, o resumo rápido, o próximo evento, os detalhes do dia e a lista mensal são atualizados automaticamente a partir dessa única lista:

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

### Formato de cada evento

| Propriedade | Obrigatório | Formato / Valores aceitos | Exemplo |
| :--- | :---: | :--- | :--- |
| `data` | Sim | `AAAA-MM-DD` (com zero à esquerda em mês e dia) | `"2027-03-08"` |
| `titulo` | Sim | Nome curto do evento | `"Início das Provas P1"` |
| `tipo` | Sim | `"letivo"`, `"prova"`, `"feriado"` ou `"evento"` | `"prova"` |
| `descricao` | Não | Texto extra exibido no painel de detalhes ao clicar no dia | `"Avaliações presenciais das turmas de graduação."` |

> **Dica:** Você pode cadastrar múltiplos eventos na mesma data adicionando mais de um objeto com o mesmo valor em `data`.

---

## Como Usar uma Imagem de Banner no Topo

O topo da página vem com o fundo em gradiente azul-marinho por padrão, mas já está preparado para receber uma imagem ocupando toda a largura da tela:

1. Coloque sua imagem na pasta `imagens/` com o nome `banner.jpg` (recomendado: imagem horizontal larga, ex.: `1920x450px`, sempre em minúsculas).
2. Abra `index.html` e adicione uma das classes prontas na tag `<header>`:
   ```html
   <!-- Recomendado — imagem com leve escurecimento para manter o texto branco legível: -->
   <header class="portal-banner portal-banner--image">

   <!-- Ou imagem pura, sem escurecimento: -->
   <header class="portal-banner portal-banner--image-pure">
   ```
   *(Se quiser usar outra extensão, como `.png` ou `.webp`, basta atualizar o nome do arquivo nas classes `.portal-banner--image` / `.portal-banner--image-pure` em `style.css`.)*
3. Envie a imagem junto com o restante do projeto ao fazer `git push` para o GitHub.

> **Importante para o GitHub Pages:** mantenha sempre o caminho relativo `url("imagens/banner.jpg")` (**sem** barra `/` no início) e respeite exatamente maiúsculas/minúsculas do nome do arquivo (o GitHub Pages diferencia `Banner.JPG` de `banner.jpg`).

---

## Como Publicar no GitHub Pages

1. Crie um repositório no GitHub (por exemplo, `calendario-academico`).
2. Envie os arquivos do projeto para a branch `main`:
   ```bash
   git init
   git add .
   git commit -m "Versão inicial do Calendário Acadêmico"
   git branch -M main
   git remote add origin https://github.com/SEU-USUARIO/calendario-academico.git
   git push -u origin main
   ```
3. No GitHub, acesse **Settings** > **Pages**.
4. Em **Build and deployment**:
   - **Source:** `Deploy from a branch`
   - **Branch:** `main` e pasta `/ (root)`
5. Clique em **Save** e aguarde cerca de 1 a 2 minutos. O site ficará publicado em:
   `https://SEU-USUARIO.github.io/calendario-academico/`

---

## Documentação do Código

Para entender em detalhes como cada arquivo, estilo e função foi construído, leia [`docs/DOCUMENTACAO.md`](docs/DOCUMENTACAO.md).
