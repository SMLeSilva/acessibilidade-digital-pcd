# ♿ Plataforma de Acessibilidade Digital PcD

> [!TIP]
> **Acesse a plataforma ao vivo:** <a href="https://acessibilidade-digital-pcd.vercel.app" target="_blank">👉 Clique aqui para testar</a>

Uma plataforma **full-stack** desenvolvida para analisar, pontuar e fornecer recomendações práticas sobre a acessibilidade de websites.  
O projeto automatiza a varredura de código HTML para identificar barreiras técnicas que dificultam ou impedem a navegação de pessoas com deficiências **visuais, motoras, cognitivas e auditivas**, com base nas diretrizes internacionais **WCAG**.

---

## 🎯 Sobre o Projeto

Garantir que a web seja inclusiva é uma necessidade fundamental.  
Esta ferramenta atua como uma **consultoria automatizada**: o usuário insere a URL de um site e a plataforma realiza:

![Preview do Dashboard](./assets/dashboard-preview.png)

- Renderização completa da página  
- Extração do DOM  
- Aplicação de heurísticas de acessibilidade  

Ao final, o sistema gera:

- **Nota Geral e Específica**  
  Pontuações detalhadas por tipo de deficiência (Visual, Motora, Cognitiva e Auditiva)

- **Mapeamento de Barreiras**  
  Identificação exata de onde os erros ocorrem no código-fonte

- **Plano de Ação**  
  Recomendações acionáveis agrupadas por prioridade  
  (Crítico, Médio, Leve)

---

## 🏗️ Arquitetura e Tecnologias

O repositório segue o modelo **cliente-servidor**, separando claramente interface e processamento lógico.

---

## 🖥️ Frontend (`/frontend`)

Interface interativa e responsiva, focada na visualização clara de dados e métricas.

**Tecnologias:**

- Framework: **React + TypeScript**
- Estilização: **Tailwind CSS**
- Visualização de Dados: **Recharts**
- Ícones: **Lucide React**

📖 Para mais detalhes sobre a interface, comandos de build e estrutura de componentes, consulte o README do Frontend.

---

## ⚙️ Backend (`/backend`)

API RESTful de alta performance responsável pelo scraping e motor de análise.

**Tecnologias:**

- Framework: **FastAPI**
- Scraping & Parser:
  - **Playwright (assíncrono)** para páginas dinâmicas (SPA/SSR)
  - **BeautifulSoup4** para análise do HTML
- Banco de Dados: **SQLite** com **SQLModel (ORM)**
- Integração: **CORS** configurado para comunicação com o frontend

📖 Para mais detalhes sobre rotas, regras do analisador e banco de dados, consulte o README do Backend.

---

## 🚀 Principais Regras Verificadas

O motor de análise heurística (`analyzer.py`) cobre falhas comuns de acessibilidade, incluindo:

- Imagens sem o atributo `alt` (imagem decorativa com `alt=""` é aceita)  
- Campos de formulário sem `label` associado  
- Quebra na hierarquia de cabeçalhos (`<h1>` a `<h6>`)  
- Ausência do atributo `lang` na tag `<html>`  
- Links sem propósito discernível  
- Uso incorreto do atributo `tabindex` (valores maiores que zero)  
- Uso de tags obsoletas e prejudiciais (`<marquee>`, `<blink>`)

---

## ⚠️ Limitações

A nota é uma **estimativa** calculada a partir de regras próprias sobre o HTML da página. Ela **não certifica conformidade** com a WCAG nem com normas da ABNT (NBR), e uma nota alta não garante que o site seja acessível.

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

---

## 🛠️ Como Executar o Projeto Localmente

Para rodar o ecossistema completo, você precisará iniciar os dois serviços paralelamente.

### 1. Iniciando o Backend
Abra um terminal, navegue até a pasta do backend e inicie o servidor FastAPI (geralmente executado na porta `8000`):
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
# Inicie o servidor
uvicorn main:app --reload
```

### 2. Iniciando o Frontend
Em um novo terminal, navegue até a pasta do frontend e inicie o servidor de desenvolvimento (geralmente executado na porta `5173`):

```bash
cd frontend
# Instale as dependências
npm install
# Inicie o projeto
npm run dev
```
Acesse `http://localhost:5173` no seu navegador para utilizar a plataforma.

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

## 📂 Estrutura de Diretórios Resumida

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

## 📄 Licença

Distribuído sob a licença MIT. Veja o arquivo [LICENSE](./LICENSE).
