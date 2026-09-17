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

Requer o backend do PolinizaMap rodando em `http://localhost:8080`.

```bash
npm install
ng serve
```

Acesse `http://localhost:4200`.

### Contas de demonstração

| E-mail | Senha | Role |
|---|---|---|
| visitante@polinizamap.com | polinizamap123 | CIDADAO |
| pesquisador.demo@polinizamap.com | polinizamap123 | PESQUISADOR |

## Build e testes

```bash
ng build   # gera build em dist/
ng test    # executa testes unitários
```