# Projeto Final IFSul - EduManage Pro (Sistema Acadêmico)

Este é o repositório do projeto final para o IFSul, consistindo em um sistema de gerenciamento acadêmico desenvolvido com Node.js, React e SQLite.

## 🎯 Requisitos Atendidos

1. **Back-End e Arquitetura (POO e MVC)**
   - **MVC:** Sistema estruturado com clara separação entre `routes`, `controllers` e `models`.
   - **POO:** Utilização de classes (`Pessoa`, `Professor`), encapsulamento (getters/setters), herança (`extends Pessoa`), implementação de interfaces (`IDocente`) e polimorfismo (sobrescrita do método `apresentar()`).
   - **Manipulação:** Uso de try/catch para erros e tratamento de arrays/coleções no retorno da API.

2. **Persistência de Dados (Banco Relacional)**
   - **SGBD:** Utilização do SQLite3 embutido (100% relacional).
   - **DDL:** Tabelas `pessoas`, `professores` e `disciplinas` com chaves primárias e estrangeiras (`ON DELETE CASCADE`).
   - **DML:** Inserção, deleção e listagem de dados integrados à aplicação.
   - **DQL:** Consultas avançadas (JOINs entre as três tabelas, `GROUP BY` e funções de agregação como `COUNT` para totalizar disciplinas).

3. **Front-End e Interface (UI/UX)**
   - **Bootstrap 5:** Interface moderna, responsiva e adaptável a dispositivos móveis.
   - **Integração:** Comunicação via `fetch` API com o servidor Node.js.
   - **UX/Acessibilidade:** Formulários com *floating labels*, ícones visuais (Lucide), contrastes adequados, feedbacks em tempo real (toasts de sucesso/erro) e atributos `aria-label` para leitores de tela.

## 🚀 Como Executar Localmente

### Pré-requisitos
- Node.js (versão 18 ou superior)
- Git

### Passos

1. Clone este repositório:
   ```bash
   git clone <URL_DO_SEU_REPOSITORIO>
   cd <NOME_DA_PASTA>
   ```

2. Instale as dependências:
   ```bash
   npm install
   ```

3. Execute o servidor de desenvolvimento:
   ```bash
   npm run dev
   ```

4. Acesse no seu navegador:
   - Interface: `http://localhost:3000`
   - API Status: `http://localhost:3000/api/health`

## 📁 Estrutura do Projeto

```text
/
├── server.ts               # Ponto de entrada do Servidor (Express + Vite)
├── database.sqlite         # Arquivo do Banco de Dados Relacional
├── src/
│   ├── db/
│   │   └── database.ts     # Configuração DDL e conexão com SQLite
│   ├── controllers/
│   │   └── ProfessorController.ts # Lógica de negócio e DML/DQL (MVC)
│   ├── models/
│   │   ├── Pessoa.ts       # Classe base (POO)
│   │   └── Professor.ts    # Classe filha com Herança e Polimorfismo
│   ├── routes/
│   │   └── professorRoutes.ts # Definição das rotas REST
│   ├── App.tsx             # Interface do Front-end (React + Bootstrap)
│   └── index.css           # Customizações de UI
└── package.json            # Dependências e scripts
```
