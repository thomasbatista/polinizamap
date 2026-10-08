# PolinizaMap — Frontend Angular

Frontend Angular do PolinizaMap, plataforma colaborativa de monitoramento de fauna polinizadora. Cidadãos registram avistamentos de animais polinizadores (abelhas, borboletas, beija-flores) e pesquisadores e administradores validam os dados.

Projeto Final da disciplina Desenvolvimento Web 3 (CJOWEB3) — IFSP Campos do Jordão.

## Tecnologias

Angular 22 · TypeScript · Tailwind CSS · Leaflet · RxJS · JWT

## Funcionalidades

- **Autenticação:** login e cadastro com JWT, validação de formulários e mensagens de erro por campo
- **Mapa:** avistamentos exibidos em mapa interativo (Leaflet), com aviso quando a API falha
- **Lista de avistamentos:** alternativa textual ao mapa, para leitores de tela
- **Novo avistamento:** formulário com escolha do local clicando no mapa
- **Validação:** pesquisadores e administradores aprovam ou rejeitam avistamentos pendentes
- **Interface por papel:** o link "Validação" só aparece para PESQUISADOR e ADMIN
- **Segurança:** rotas protegidas por guards, token expirado descartado e logout automático em respostas 401

## Rotas

| Rota | Acesso | Descrição |
|---|---|---|
| `/login` | Público | Login |
| `/register` | Público | Cadastro de usuário |
| `/mapa` | Autenticado | Mapa e lista de avistamentos |
| `/avistamentos/novo` | Autenticado | Registrar avistamento |
| `/validacao` | PESQUISADOR / ADMIN | Aprovar ou rejeitar avistamentos pendentes |

## Pré-requisitos

- Node.js **22.22.3 ou superior** (ou 24.15+ / 26+). Versões anteriores não executam o Angular CLI 22.
- Java 17
- Docker (para o PostgreSQL)

## Como rodar

### 1. Back-end

```bash
cd backend
docker compose up -d
```

Defina a variável `JWT_KEY` com um segredo longo e aleatório (o back-end não inicia sem ela).

PowerShell:

```powershell
$env:JWT_KEY = "troque-por-um-segredo-longo-e-aleatorio"
./mvnw spring-boot:run
```

Bash:

```bash
export JWT_KEY="troque-por-um-segredo-longo-e-aleatorio"
./mvnw spring-boot:run
```

A API fica em `http://localhost:8080` e a documentação Swagger em `http://localhost:8080/swagger-ui.html`. Por padrão ela aceita requisições de `http://localhost:4200`.

### 2. Front-end

```bash
cd frontend
npm install
npm start
```

Acesse `http://localhost:4200`.

## Contas de demonstração

Criadas automaticamente por migration (Flyway), com a mesma senha:

| E-mail | Senha | Role |
|---|---|---|
| visitante@polinizamap.com | polinizamap123 | CIDADAO |
| pesquisador.demo@polinizamap.com | polinizamap123 | PESQUISADOR |
| admin.demo@polinizamap.com | polinizamap123 | ADMIN |

Para ver a tela de validação, entre com o pesquisador ou o admin. Contas criadas pela tela de cadastro sempre recebem o papel CIDADAO.

## Estrutura do projeto

```
src/app/
├── core/          # guards, interceptors, models e services
├── shared/        # navbar, location-picker e configuração dos ícones do Leaflet
└── features/
    ├── auth/          # login e register
    ├── map/           # mapa e lista de avistamentos
    └── avistamentos/  # novo-avistamento e validacao
```

## Build e testes

```bash
cd frontend
npm run build   # build de produção em dist/
npm test        # testes unitários
```

Back-end:

```bash
cd backend
./mvnw test
```