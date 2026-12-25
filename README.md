<p align="center">
  <img src="assets/header.svg" alt="Acessibilidade — auditoria web WCAG" width="100%">
</p>

<p align="center">
  <strong><a href="https://acessibilidade-digital-pcd.vercel.app">acessibilidade-digital-pcd.vercel.app</a></strong>
</p>

<p align="center">
  Esse site funciona para todo mundo? Cole o endereço de uma página pública e a ferramenta<br>
  mostra, em linguagem simples, as barreiras encontradas — e por onde começar a corrigir.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-111111?style=flat-square&logo=react&logoColor=white" alt="React">
  <img src="https://img.shields.io/badge/TypeScript-111111?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/FastAPI-111111?style=flat-square&logo=fastapi&logoColor=white" alt="FastAPI">
  <img src="https://img.shields.io/badge/Playwright-111111?style=flat-square&logo=playwright&logoColor=white" alt="Playwright">
  <img src="https://img.shields.io/badge/WCAG-111111?style=flat-square" alt="WCAG">
  <img src="https://img.shields.io/badge/licen%C3%A7a-MIT-111111?style=flat-square" alt="Licença MIT">
</p>

---

## O que a ferramenta faz

A tela inicial é uma pergunta — **"Esse site funciona para todo mundo?"** — com um campo para o endereço da página e exemplos clicáveis (gov.br, Wikipédia e example.com) para testar sem pensar em um site.

Ao analisar, a plataforma renderiza a página, extrai o DOM e aplica regras de acessibilidade baseadas nas diretrizes internacionais **WCAG**, procurando barreiras para pessoas com deficiências **visuais, motoras, cognitivas e auditivas**.

O resultado foi desenhado para quem não é da área:

- **Veredito primeiro** — uma frase direta sobre o site (por exemplo, "Poucas barreiras" ou "Tem barreiras importantes"), antes de qualquer número.
- **Notas explicadas por grupo de pessoas** — pontuação geral e por tipo de deficiência (visual, motora, cognitiva e auditiva), traduzidas em linguagem simples.
- **"Comece por aqui"** — os três problemas de maior impacto, para saber o que corrigir primeiro.
- **Cada problema em linguagem simples** — título claro e o efeito para a pessoa na frente; o detalhe técnico (regra e critério WCAG) fica recolhido para quem quiser abrir.
- **Plano de ação** — recomendações acionáveis agrupadas por prioridade (Crítico, Médio, Leve).
- **Erros amigáveis** — se a página bloqueia robôs, exige login, não existe ou demora demais, a ferramenta explica o que aconteceu e o que fazer, em vez de mostrar um código de erro.
- **Espera honesta** — durante a análise, as etapas reais e o tempo decorrido aparecem na tela, sem porcentagem inventada. A primeira análise pode demorar se o servidor estiver "dormindo" na hospedagem gratuita.

> A nota é uma **estimativa** calculada a partir de regras próprias sobre o HTML da página. Ela **não certifica conformidade** com a WCAG nem com normas da ABNT (NBR), e uma nota alta não garante que o site seja acessível.

Este projeto é a base prática do meu TCC em auditoria de acessibilidade web, com foco em acessibilidade cognitiva. O estudo que alimenta a ferramenta está em [segundo-cerebro-acessibilidade-cognitiva](https://github.com/SMLeSilva/segundo-cerebro-acessibilidade-cognitiva), um caderno de pesquisa sobre acessibilidade cognitiva na web.

## Arquitetura

O repositório segue o modelo **cliente-servidor**, separando interface e processamento.

### Frontend (`/frontend`)

Interface interativa e responsiva, focada na leitura clara do resultado — inclusive por quem usa só o teclado: foco visível, atalho para pular ao resultado e anúncio do veredito para leitores de tela.

- **React + TypeScript** (Vite)
- **Tailwind CSS**
- **Recharts** para visualização de dados
- **Lucide React** para ícones

Detalhes de interface, build e componentes no README do frontend.

### Backend (`/backend`)

API responsável pelo scraping e pelo motor de análise.

- **FastAPI**
- **Playwright (assíncrono)** para renderizar páginas dinâmicas (SPA/SSR)
- **BeautifulSoup4** para analisar o HTML
- **SQLite** com **SQLModel (ORM)**
- **CORS** configurado para comunicação com o frontend

Detalhes de rotas, regras do analisador e banco de dados no README do backend.

## Principais regras verificadas

O motor de análise heurística (`analyzer.py`) cobre falhas comuns de acessibilidade, incluindo:

- Imagens sem o atributo `alt` (imagem decorativa com `alt=""` é aceita)
- Campos de formulário sem `label` associado
- Quebra na hierarquia de cabeçalhos (`<h1>` a `<h6>`)
- Ausência do atributo `lang` na tag `<html>`
- Links sem propósito discernível
- Uso incorreto do atributo `tabindex` (valores maiores que zero)
- Uso de tags obsoletas e prejudiciais (`<marquee>`, `<blink>`)

## Qualidade

- **124 testes automatizados** (pytest) cobrindo as regras do analisador, o cálculo de notas e a API.
- **CI no GitHub Actions** a cada push: testes do backend e lint + build do frontend.

## Limitações

A ferramenta ainda **não verifica**:

- **Contraste** de cores e outros aspectos visuais (o CSS não é carregado na análise)
- **Interação por teclado**: ordem real de foco, foco visível, armadilhas de teclado e componentes dinâmicos
- **Mídia**: legendas, transcrições, audiodescrição e Libras
- **Linguagem**: clareza, complexidade e legibilidade dos textos

Outros pontos a considerar:

- A nota auditiva hoje depende apenas do atributo `lang`, por isso diz pouco sobre barreiras auditivas.
- Só a página informada é analisada, no estado inicial. Conteúdo carregado depois ou que exige login pode ficar de fora.
- O resultado de cada URL fica salvo. Use o botão **Reanalisar** para obter uma análise nova.

Uma avaliação completa exige testes manuais, de preferência com a participação de pessoas com deficiência.

## Como rodar localmente

É preciso iniciar os dois serviços em paralelo.

### 1. Backend

```bash
cd backend
# Crie e ative um ambiente virtual (Python 3.10 ou superior)
python -m venv .venv
# Windows (PowerShell): .venv\Scripts\Activate.ps1
# Linux/macOS: source .venv/bin/activate
# Instale as dependências
pip install -r requirements.txt
# Instale os navegadores do Playwright
playwright install chromium
# Inicie o servidor (porta 8000)
uvicorn main:app --reload
```

### 2. Frontend

Em um novo terminal:

```bash
cd frontend
npm install
npm run dev
```

Acesse `http://localhost:5173` no navegador.

### 3. Testes e verificações

```bash
# No backend, com o ambiente virtual ativo
pip install -r requirements-dev.txt
pytest

# No frontend
npm run lint
npm run build
```

### Variáveis de ambiente (opcionais)

Sem nenhuma configuração, valem os endereços padrão do projeto.

| Variável | Onde | Para que serve | Padrão |
| --- | --- | --- | --- |
| `VITE_API_URL` | Frontend, lida no build | Endereço da API | `http://localhost:8000` em desenvolvimento e `https://acessibilidade-digital-pcd.onrender.com` em produção |
| `CORS_ORIGINS` | Backend | Origens autorizadas a chamar a API, separadas por vírgula. Substitui a lista padrão | `http://localhost:5173,https://acessibilidade-digital-pcd.vercel.app` |

No frontend, crie um arquivo `frontend/.env.local` com, por exemplo, `VITE_API_URL=http://localhost:9000`.

## Estrutura de diretórios

```text
/
├── .github/workflows/ci.yml    # Testes do backend; lint e build do frontend
├── assets/                     # Imagens usadas neste README
├── backend/                    # API em FastAPI, banco de dados e motor de análise
│   ├── app/
│   │   ├── api/                # Rotas (analyses.py, recommendations.py)
│   │   ├── core/               # Regras (analyzer.py), notas (scoring.py) e configuração (config.py)
│   │   ├── db/                 # Modelos e conexão com SQLite
│   │   └── utils/              # Scraper com Playwright
│   ├── tests/                  # Testes automatizados (pytest)
│   ├── main.py                 # Ponto de entrada da API
│   ├── requirements.txt        # Dependências de execução
│   ├── requirements-dev.txt    # Dependências de execução e de teste
│   ├── dockerfile
│   ├── docker-compose.yml
│   └── README.md
├── frontend/                   # Aplicação React + Vite
│   ├── public/
│   ├── src/
│   │   ├── dashboard/          # Componentes, hooks (useAnalyze, useRecommendations), tipos e configuração da API
│   │   ├── App.tsx
│   │   ├── App.css             # Tailwind e estilo global de foco
│   │   └── main.tsx
│   ├── index.html
│   └── README.md
├── LICENSE
└── README.md                   # Este arquivo
```

## Licença

Distribuído sob a licença MIT. Veja o arquivo [LICENSE](./LICENSE).
