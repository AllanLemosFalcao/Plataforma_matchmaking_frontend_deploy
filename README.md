# caisUp — Frontend

Plataforma PWA (*Progressive Web App*) de matchmaking corporativo que conecta de forma inteligente **Startups** em busca de captação e **Investidores** procurando oportunidades alinhadas à sua tese.

---

## 👨‍💻 Desenvolvedor

- **Projeto:** caisUp

---

## 🔗 Links do Projeto

| Recurso | Link |
|---------|------|
| 🌐 Aplicação em Produção (Front-End) | [plataforma-matchmaking-frontend-dep.vercel.app](https://plataforma-matchmaking-frontend-dep.vercel.app/) |
| 🚀 API em Produção (Back-End) | [plataforma-matchmaking-backend-banco.onrender.com](https://plataforma-matchmaking-backend-banco.onrender.com) |
| 🎨 Repositório Front-End | [Plataforma_matchmaking_frontend_deploy](https://github.com/AllanLemosFalcao/Plataforma_matchmaking_frontend_deploy) |
| ⚙️ Repositório Back-End | [Plataforma_matchmaking_backend-banco_deploy](https://github.com/AllanLemosFalcao/Plataforma_matchmaking_backend-banco_deploy) |
| 📖 Documentação Interativa (Swagger) | [plataforma-matchmaking-backend-banco.onrender.com/api-docs](https://plataforma-matchmaking-backend-banco.onrender.com/api-docs) |

### 🔑 Credenciais para Teste (Live Demo)

Acesse a plataforma utilizando qualquer um dos e-mails abaixo.  
**Senha padrão para todas as contas:** `123456`

* `teste@teste.com`
* `deals@venturelog.com`
* `contato@agrosmart.com`
* `ceo@saudeplus.com`
* `admin@finpay.com`
* `contato@educafacil.com`
* `mtglog@email.com`
* `dealflow@bossanova.com`
* `contato@agroventures.com`
* `invest@capitalhealth.com`
* `joao.anjo@gmail.com`
* `hubcapital@email.com`
---

## 🚀 Sobre o Projeto (Front-End)

O frontend do **caisUp** é uma SPA (*Single Page Application*) responsiva desenvolvida em **React** e **TypeScript**. A interface oferece jornadas dedicadas para Startups e Investidores, exibindo recomendações e buscas ranqueadas por compatibilidade multidimensional, visualização completa de perfis (com player em modal para vídeo pitch e acesso a materiais), gestão de planos (*Básico* e *Premium*), painel de direitos do titular conforme a **LGPD** e chat em tempo real via WebSockets.

---

## ✅ Funcionalidades

- 🔐 **Autenticação & Cadastro Dinâmico**: Fluxos específicos para Startup e Investidor com validação de campos e aceite obrigatório dos Termos de Uso e Política de Privacidade.
- 🧩 **Perfis Multidimensionais & Materiais de Pitch**:
  - **Startups:** Exibição e edição de cidade/UF, modelo de negócio, apoio buscado (*Smart Money*), captação pretendida, equity oferecido, player em modal para Vídeo de Pitch (YouTube) e link para Business Model Canvas / Pitch Deck.
  - **Investidores:** Perfil de atuação (Anjo, Fundo VC, CVC), alcance geográfico, modelos de negócio de interesse, atuação (*Smart Money*), faixa de ticket e faixa de equity aceito (%).
- 🎯 **Busca Avançada & Recomendações**: Filtros por termo, segmento, estágio e localização, com badges visuais do *score* de aderência (calculado em 6 dimensões ponderadas pelo backend).
- 💎 **Gestão de Planos (Básico vs. Premium)**: Tela de comparação/upgrade de planos e tela de bloqueio informativo (`Perfil Exclusivo`) para conexões de alta aderência restritas ao plano Premium.
- ❤️ **Sistema de Interesses e Matches**: Envio de interesse, aceitação ou recusa de solicitações pendentes, visualização de perfil como observador e abertura automática de conversa após match mútuo.
- 💬 **Conversas em Tempo Real**: Chat persistente em salas exclusivas autenticadas via JWT utilizando `socket.io-client`.
- 🛡️ **Privacidade e Governança de Dados (LGPD — Art. 18)**: Consulta à trilha de auditoria de consentimentos, exportação estruturada dos dados pessoais em JSON, revogação de consentimento e exclusão definitiva da conta diretamente na área *Meu Perfil*.
- 📊 **Dashboard Interativo**: Resumo numérico e histórico detalhado de interesses enviados, recebidos e matches ativos.
- 📱 **PWA Integrado**: Suporte *offline-first* e instalação nativa em dispositivos móveis e desktops.

---

## 🛠️ Tecnologias

- **React 19**
- **TypeScript** (Tipagem estática)
- **Tailwind CSS v4** (Estilização utilitária e design responsivo)
- **React Router** (Roteamento protegido e público)
- **Socket.io-client** (Comunicação em tempo real via WebSockets)
- **Vite** (Bundler e servidor de desenvolvimento)
- **Vite PWA Plugin** (Manifesto, Service Worker e suporte offline)

---

## 📦 Como Rodar Localmente

### 1. Pré-requisitos

- [Node.js](https://nodejs.org/) (v18 ou superior)
- NPM
- A [API do Backend](https://github.com/AllanLemosFalcao/Plataforma_matchmaking_backend-banco_deploy) rodando localmente (caso não utilize a API em produção).

### 2. Clonar o Repositório

```bash
git clone [https://github.com/AllanLemosFalcao/Plataforma_matchmaking_frontend_deploy.git](https://github.com/AllanLemosFalcao/Plataforma_matchmaking_frontend_deploy.git)
cd Plataforma_matchmaking_frontend_deploy
```

### 3. Instalar Dependências

```bash
npm install
```

### 4. Configurar Variáveis de Ambiente

Crie um arquivo `.env` na raiz do projeto:

```env
VITE_API_URL=[https://plataforma-matchmaking-backend-banco.onrender.com](https://plataforma-matchmaking-backend-banco.onrender.com)
```
*(Caso `VITE_API_URL` não seja definida, a camada `api.ts` utiliza `http://localhost:3000` por padrão.)*

### 5. Executar o Projeto

```bash
npm run dev
```

A aplicação estará disponível em: `http://localhost:5173`

---

## 📁 Estrutura do Projeto

```text
frontend/
├── src/
│   ├── components/
│   │   ├── CabecalhoPagina.tsx  # Cabeçalho padrão das páginas internas
│   │   ├── CamposPerfil.tsx     # Formulários específicos de Startup e Investidor
│   │   ├── FotoPerfil.tsx       # Avatar e logotipo com fallback
│   │   ├── icones.tsx           # Ícones vetoriais da interface
│   │   └── ui.tsx               # Componentes base (Botao, Campo, Cartao, Chips, Tag)
│   ├── contexts/
│   │   └── auth.tsx             # AuthProvider e gerenciamento de sessão JWT
│   ├── mocks/
│   │   └── data.ts              # Dados de fallback local
│   ├── pages/
│   │   ├── Buscar.tsx           # Pesquisa avançada com filtros e score de aderência
│   │   ├── Cadastro.tsx         # Registro multi-etapas com consentimento LGPD
│   │   ├── Conversas.tsx        # Chat em tempo real via Socket.io
│   │   ├── Dashboard.tsx        # Métricas e acompanhamento de conexões
│   │   ├── Perfil.tsx           # Edição do próprio perfil e painel de direitos LGPD
│   │   ├── Planos.tsx           # Comparativo e upgrade para o plano Premium
│   │   ├── Privacidade.tsx      # Política de Privacidade pública
│   │   ├── Termos.tsx           # Termos de Uso públicos
│   │   └── VisualizarPerfil.tsx # Visão pública/observador de startups e investidores
│   ├── services/
│   │   └── api.ts               # Cliente HTTP autenticado e integração com endpoints REST
│   ├── utils/
│   │   ├── formatar.ts          # Formatação monetária (BRL) e datas
│   │   └── perfil.ts            # Formatadores de UF, equity, alcance, tags e aderência
│   ├── App.tsx                  # Componente raiz
│   ├── routes.tsx               # Definição das rotas públicas e protegidas
│   └── types.ts                 # Interfaces TypeScript (PerfilStartup, PerfilInvestidor, Match)
├── public/                      # Assets estáticos e ícones do manifesto PWA
├── index.html
├── package.json
└── vite.config.ts               # Configuração do Vite e do plugin PWA
```

---

## 🚀 Deploy na Vercel

O repositório está configurado para deploy contínuo na **Vercel**:

- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Variável de Ambiente:** Configure `VITE_API_URL` apontando para a URL da API em produção no Render (`https://plataforma-matchmaking-backend-banco.onrender.com`).

---

## 📝 Licença

Projeto desenvolvido para fins educacionais e de portfólio.
