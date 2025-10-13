# 🚀 Plataforma de Inovação Aberta Corporativa  

## 📖 O que é?  
A **Plataforma de Inovação Aberta Corporativa** é uma aplicação que conecta **empresas** e **startups**.  
Com ela, gestores podem lançar **desafios de inovação**, usuários podem propor **ideias**, avaliadores analisam soluções, e o sistema recomenda **startups** relevantes para cada problema.  

É um **MVP** desenvolvido em **NestJS + Prisma + PostgreSQL**, com **Docker** para rodar localmente de forma simples.  

---

## 🛠️ Pré-requisitos  

Antes de começar, você precisa ter instalado:  

- [Node.js](https://nodejs.org/) (>= 20.x)  
- [npm](https://www.npmjs.com/) (vem junto com o Node)  
- [Docker](https://www.docker.com/) e [Docker Compose](https://docs.docker.com/compose/)  

---

## ▶️ Como rodar localmente  

### 1. Clonar o repositório  
```bash
git clone https://github.com/liandersonDesen/Plataforma-de-Inova-o-Aberta-Corporativa.git
cd plataforma-inovacao
```


### 2. Instalar dependências  
```bash
npm install
```

### 3. Configuração .env 

Crie um arquivo `.env` baseado no `.env.example`  

```bash
cp .env.example .env
```

### 4. Subir containers do banco (Postgres)  
```bash
npm run docker:up
```


### 5. Criar tabelas no Banco de Dados  
```bash
npm run prisma:init
```

### 6. Iniciar o servidor  
```bash
npm run start:dev
```

---

## 🌍 Como acessar  

- API: [http://localhost:3555](http://localhost:3555)  
- Swagger (documentação da API): [http://localhost:3555/api](http://localhost:3555/api)  

---

## 🧪 Testes  

Rodar testes unitários:  
```bash
npm run test
```

Rodar testes E2E:  
```bash
npm run test:e2e
```

---

## 📌 Resumo rápido (para quem só quer rodar)  

```bash
git clone https://github.com/liandersonDesen/Plataforma-de-Inova-o-Aberta-Corporativa.git
cd plataforma-inovacao
cp .env.example .env
npm install
npm run docker:up
npm run prisma:init
npm run start:dev
```

✅ Pronto! API rodando em **http://localhost:3555/api**  
