# PolinizaMap — Frontend Angular

Frontend Angular do PolinizaMap, plataforma colaborativa de monitoramento de fauna polinizadora. Cidadãos registram avistamentos de animais polinizadores (abelhas, borboletas, beija-flores), pesquisadores e administradores validam os dados, e administradores mantêm o cadastro de espécies e regiões.

Projeto Final da disciplina Desenvolvimento Web 3 (CJOWEB3) — IFSP Campos do Jordão.

## Tecnologias

Angular 22 · TypeScript · Tailwind CSS · Leaflet · RxJS · JWT

## Funcionalidades

- **Autenticação:** login e cadastro com JWT, validação de formulários e mensagens de erro por campo
- **Mapa:** avistamentos exibidos em mapa interativo (Leaflet), com aviso quando a API falha
- **Filtros:** por espécie, região e status, aplicados ao mapa e à lista ao mesmo tempo (filtragem feita pela API)
- **Lista de avistamentos:** alternativa textual ao mapa, para leitores de tela
- **Novo avistamento:** formulário com escolha do local clicando no mapa e mensagens de validação por campo
- **Editar e excluir avistamento:** o autor pode editar e excluir enquanto o avistamento estiver pendente; o administrador pode excluir qualquer um
- **Validação:** pesquisadores e administradores aprovam ou rejeitam avistamentos pendentes, com nota
- **Gestão de espécies e regiões:** cadastro, edição e exclusão, exclusivo para administradores
- **Interface por papel:** os links e as ações da tela só aparecem para quem tem permissão, e a API confere o papel em cada requisição
- **Segurança:** rotas protegidas por guards, token expirado descartado e logout automático em respostas 401
- **Navegação:** página "não encontrada" para endereços inexistentes

## Papéis e permissões

| Ação | CIDADAO | PESQUISADOR | ADMIN |
|---|---|---|---|
| Ver avistamentos | Apenas os próprios | Todos | Todos |
| Registrar avistamento | Sim | Sim | Sim |
| Editar avistamento | Próprio, se pendente | Próprio, se pendente | Próprio, se pendente |
| Excluir avistamento | Próprio, se pendente | Próprio, se pendente | Qualquer um |
| Validar avistamento | Não | Sim | Sim |
| Gerenciar espécies e regiões | Não | Não | Sim |

Uma espécie ou região que já tem avistamentos registrados não pode ser excluída. Contas criadas pela tela de cadastro sempre recebem o papel CIDADAO.

## Rotas

| Rota | Acesso | Descrição |
|---|---|---|
| `/login` | Público | Login |
| `/register` | Público | Cadastro de usuário |
| `/mapa` | Autenticado | Mapa, filtros e lista de avistamentos |
| `/avistamentos/novo` | Autenticado | Registrar avistamento |
| `/avistamentos/:id/editar` | Autenticado | Editar o próprio avistamento pendente |
| `/validacao` | PESQUISADOR / ADMIN | Aprovar ou rejeitar avistamentos pendentes |
| `/admin/especies` | ADMIN | Gerenciar espécies |
| `/admin/regioes` | ADMIN | Gerenciar regiões |
| `**` | Público | Página "não encontrada" |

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

| Email | Senha | Role |
|---|---|---|
| visitante@polinizamap.com | polinizamap123 | CIDADAO |
| pesquisador.demo@polinizamap.com | polinizamap123 | PESQUISADOR |
| admin.demo@polinizamap.com | polinizamap123 | ADMIN |

Sugestão de roteiro de teste: registre um avistamento como CIDADAO, aprove-o como PESQUISADOR e, como ADMIN, gerencie espécies e regiões em **Espécies** e **Regiões** no menu.

## Estrutura do projeto

```
src/app/
├── core/          # guards, interceptors, models e services
├── shared/        # navbar, location-picker e configuração dos ícones do Leaflet
└── features/
    ├── auth/          # login e register
    ├── map/           # mapa, filtros e lista de avistamentos
    ├── avistamentos/  # novo-avistamento (criar e editar) e validacao
    ├── admin/         # especies-admin e regioes-admin
    └── not-found/     # página 404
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