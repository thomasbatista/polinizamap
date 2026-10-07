# PolinizaFrontend (Angular)

Frontend Angular para o PolinizaMap — plataforma colaborativa de monitoramento de fauna polinizadora, onde cidadãos registram avistamentos de animais polinizadores e pesquisadores/admins validam os dados.

Desenvolvido como Projeto Final da disciplina Desenvolvimento Web 3 (CJOWEB3) — IFSP Campos do Jordão. Existe também uma versão em React deste frontend.

## Tecnologias

Angular 22 · TypeScript · Tailwind CSS · Leaflet · RxJS · JWT

## Funcionalidades (Parte 1)

- Login e cadastro de usuários (autenticação JWT)
- Página principal com mapa interativo (Leaflet) exibindo os avistamentos
- Navbar com usuário logado e logout
- Rotas protegidas por autenticação

## Como rodar

Requer:
- Java 17
- PostgreSQL em `localhost:5432`
- backend do PolinizaMap rodando em `http://localhost:8080`

No backend:

```bash
cd backend
docker compose up -d postgres
set JAVA_HOME=C:\Program Files\Microsoft\jdk-17.0.20.101-hotspot
set PATH=%JAVA_HOME%\bin;%PATH%
set JWT_KEY=testSecretKeyThatIsAtLeast256BitsLongForTestingPurposesOnly!!
./mvnw spring-boot:run
```

No frontend:

```bash
cd frontend
npm install
npm start -- --host 0.0.0.0 --port 4200
```

Acesse `http://localhost:4200`.

### Contas de demonstração

| Email | Senha | Role |
|---|---|---|
| visitante@polinizamap.com | polinizamap123 | CIDADAO |
| pesquisador.demo@polinizamap.com | polinizamap123 | PESQUISADOR |
| admin.demo@polinizamap.com | polinizamap123 | ADMIN |

## Build e testes

```bash
cd frontend
npm run build   # gera build em dist/
# e opcionalmente
npm test        # executa testes unitários
```

Para validar o backend:

```bash
cd backend
./mvnw test
```
