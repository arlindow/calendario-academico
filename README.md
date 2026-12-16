# Calendário Acadêmico

Aplicação web estática, leve e responsiva para visualização de **datas letivas, avaliações, feriados/recessos e eventos acadêmicos**, desenvolvida com HTML, CSS e JavaScript puro (sem dependências externas).

---

## Funcionalidades

- **Navegação mensal:** avance para o próximo mês (`❯`), volte ao mês anterior (`❮`) ou retorne rapidamente à data atual com o botão **Hoje**.
- **Destaque do dia atual:** a data de hoje é destacada automaticamente na grade do calendário.
- **Categorização por cores:** legenda visual com 4 categorias acadêmicas:
  - **Início/Fim Letivo** (`letivo` — verde)
  - **Avaliações** (`prova` — vermelho)
  - **Feriado / Recesso** (`feriado` — laranja)
  - **Evento Acadêmico** (`evento` — roxo)
- **Painel de eventos do mês:** lista cronológica detalhada abaixo do calendário com todos os eventos cadastrados para o mês exibido.
- **Layout responsivo:** em telas maiores exibe o título dos eventos diretamente nas células (com texto completo ao passar o mouse); em celulares compacta a visualização em indicadores coloridos.

---

## Estrutura do Projeto

```text
calendario-academico/
├── index.html             # Estrutura HTML da página
├── style.css              # Estilização, cores das categorias e responsividade
├── script.js              # Dados dos eventos e lógica de renderização/navegação
├── README.md              # Instruções de uso e publicação
└── docs/
    └── DOCUMENTACAO.md    # Documentação técnica passo a passo de todo o código
```

---

## Como Usar

### 1. Executar localmente

Como o projeto não utiliza bibliotecas externas nem etapa de build, basta:

1. Baixar ou clonar este repositório.
2. Abrir o arquivo `index.html` diretamente no navegador (duplo clique) **ou** usar uma extensão como o **Live Server** no VS Code.

### 2. Navegar na interface

- Clique em **`❮`** ou **`❯`** no topo direito para alternar entre os meses.
- Clique em **`Hoje`** para voltar imediatamente ao mês atual.
- Passe o mouse sobre um evento na grade (desktop) para ver o título completo.
- Consulte a seção **"Eventos neste mês"** na parte inferior para ler a lista ordenada por dia.

---

## Como Cadastrar ou Editar Eventos

Todos os eventos são configurados diretamente no início do arquivo `script.js`, no array `eventosAcademicos`:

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

Para adicionar um novo evento, inclua um novo objeto no array seguindo o padrão:

| Propriedade | Obrigatório | Formato / Valores aceitos | Exemplo |
| :--- | :---: | :--- | :--- |
| `data` | Sim | `AAAA-MM-DD` (com zero à esquerda em mês e dia) | `"2027-03-08"` |
| `titulo` | Sim | Texto descritivo do evento | `"Início das Provas P1"` |
| `tipo` | Sim | `"letivo"`, `"prova"`, `"feriado"` ou `"evento"` | `"prova"` |

> **Dica:** É possível cadastrar mais de um evento na mesma data — basta adicionar outro objeto com o mesmo valor em `data`.

---

## Como Publicar no GitHub Pages

1. Crie um repositório no GitHub (por exemplo, `calendario-academico`).
2. Envie os arquivos do projeto para a branch principal (`main`):
   ```bash
   git init
   git add .
   git commit -m "Versão inicial do Calendário Acadêmico"
   git branch -M main
   git remote add origin https://github.com/SEU-USUARIO/calendario-academico.git
   git push -u origin main
   ```
3. No repositório no GitHub, acesse **Settings** (Configurações) > **Pages** (no menu lateral esquerdo).
4. Em **Build and deployment**:
   - **Source:** selecione `Deploy from a branch`.
   - **Branch:** selecione `main` e a pasta `/ (root)`.
5. Clique em **Save**.
6. Aguarde cerca de 1 a 2 minutos e atualize a página: o link público do seu site aparecerá no topo da tela, no formato:
   `https://SEU-USUARIO.github.io/calendario-academico/`

---

## Documentação do Código

Para entender em detalhes como cada arquivo, estilo e função foi construído, acesse a documentação completa passo a passo em [`docs/DOCUMENTACAO.md`](docs/DOCUMENTACAO.md).
