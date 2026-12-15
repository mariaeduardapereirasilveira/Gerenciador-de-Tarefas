 <div align="center">
  <h1>✦ Lume</h1>
  <p><strong>Cada passo conta.</strong></p>
  <p>Uma aplicação web de organização pessoal que transforma tarefas, objetivos e pequenos compromissos em progresso.</p>
  <p>
    <img src="https://img.shields.io/badge/HTML5-AA1945?style=flat-square&logo=html5&logoColor=white" alt="HTML5" />
    <img src="https://img.shields.io/badge/CSS3-F5E8AA?style=flat-square&logo=css&logoColor=650F2B" alt="CSS3" />
    <img src="https://img.shields.io/badge/JavaScript-4E0710?style=flat-square&logo=javascript&logoColor=white" alt="JavaScript" />
    <img src="https://img.shields.io/badge/LocalStorage-C4C793?style=flat-square&logoColor=4E0710" alt="LocalStorage" />
  </p>
</div>

---

## Sobre o projeto

O **Lume** é uma aplicação web de gerenciamento de tarefas desenvolvida com o objetivo de facilitar a organização da rotina, o acompanhamento de compromissos e a visualização do progresso individual.

O projeto combina funcionalidades de produtividade com uma identidade visual acolhedora, oferecendo diferentes formas de organizar tarefas de acordo com as preferências do usuário.

A aplicação foi desenvolvida utilizando tecnologias nativas da web, sem frameworks ou dependências externas de JavaScript, com uma arquitetura modular e armazenamento local dos dados.

## Interface da aplicação

### Wine & Butter

![Visualização em lista no tema claro](docs/images/lista-claro.png)

### Cherry & Pistachio

![Visualização em lista no tema escuro](docs/images/lista-escuro.png)

### Quadro Kanban

![Organização das tarefas em Kanban](docs/images/kanban.png)

### Calendário

![Visualização mensal das tarefas](docs/images/calendario.png)




## Funcionalidades

### Gerenciamento de tarefas

- Cadastro, edição e exclusão de tarefas.
- Definição de descrição, categoria, prioridade e prazo.
- Conclusão e reabertura de tarefas.
- Identificação automática de tarefas atrasadas.
- Arquivamento automático de tarefas concluídas após sete dias, durante as verificações realizadas pela aplicação.
- Confirmação de ações destrutivas.

### Organização e acompanhamento

- Categorias padrão e personalizadas.
- Gerenciamento de categorias.
- Prioridades baixa, média e alta.
- Pesquisa por descrição.
- Filtragem por categoria, prioridade e situação.
- Ordenação por cadastro, prazo, prioridade ou ordem alfabética.
- Indicadores quantitativos de tarefas.
- Barra dinâmica de progresso.

### Modos de visualização

| Visualização | Descrição |
| --- | --- |
| Lista | Apresentação detalhada das tarefas e suas respectivas ações. |
| Kanban | Organização das tarefas em colunas de acordo com a situação. |
| Calendário | Distribuição das tarefas conforme seus prazos. |

### Interações

- Gestos laterais para conclusão e exclusão de tarefas na visualização em lista.
- Movimentação de tarefas entre colunas do Kanban.
- Alteração de situação por controles de seleção.
- Navegação entre meses no calendário.
- Notificações de sucesso, erro e advertência.
- Estados vazios personalizados.
- Alternância entre temas claro e escuro.

## Ciclo de vida das tarefas

As tarefas podem assumir quatro situações:

| Situação | Descrição |
| --- | --- |
| Pendente | Tarefa cadastrada que ainda não foi concluída. |
| Em andamento | Tarefa cuja execução foi iniciada. |
| Concluída | Tarefa finalizada pelo usuário. |
| Arquivada | Tarefa concluída há pelo menos sete dias e arquivada pela aplicação. |

O atraso é identificado a partir do prazo de uma tarefa pendente ou em andamento, sem constituir uma situação independente.

## Identidade visual

A identidade visual do Lume busca transmitir tranquilidade, organização e continuidade.

O símbolo de quatro pontas representa a luz, o progresso e a importância das pequenas conquistas cotidianas.

A aplicação oferece duas paletas de cores.

### Wine & Butter — Tema claro

| Cor | Código hexadecimal |
| --- | --- |
| French Wine | `#AA1945` |
| Butter Yellow | `#F5E8AA` |
| Cream | `#FCF8EB` |
| Deep Wine | `#650F2B` |

### Cherry & Pistachio — Tema escuro

| Cor | Código hexadecimal |
| --- | --- |
| Dark Cherry | `#4E0710` |
| Pistachio | `#C4C793` |
| Deep Cherry | `#1F0C10` |
| Olive | `#353B26` |

### Tipografia

- **Playfair Display:** títulos e elementos de destaque.
- **DM Sans:** textos, formulários, controles e demais elementos da interface.

As fontes são disponibilizadas pelo Google Fonts.

## Tecnologias utilizadas

| Tecnologia | Aplicação |
| --- | --- |
| HTML5 | Estrutura e semântica da interface. |
| CSS3 | Estilização, temas, animações e responsividade. |
| JavaScript ES Modules | Organização da lógica em módulos reutilizáveis. |
| LocalStorage | Persistência local das tarefas, categorias e preferências. |
| SVG | Ícones e elementos da identidade visual. |
| Git | Controle de versão. |
| GitHub | Hospedagem do código-fonte. |

## Arquitetura do projeto

O projeto utiliza uma arquitetura modular, separando as responsabilidades de armazenamento, validação, regras de negócio, renderização e interação com o usuário.

```text
lume/
├── css/
│   └── style.css
├── js/
│   ├── categories.js
│   ├── date-utils.js
│   ├── gestures.js
│   ├── modal.js
│   ├── render.js
│   ├── script.js
│   ├── storage.js
│   ├── tasks.js
│   ├── theme.js
│   ├── toast.js
│   └── validator.js
├── index.html
└── README.md
```

### Responsabilidades dos módulos

| Arquivo | Responsabilidade |
| --- | --- |
| `script.js` | Inicialização e controle do fluxo da aplicação. |
| `tasks.js` | Regras de negócio relacionadas às tarefas. |
| `storage.js` | Armazenamento, recuperação e tratamento dos dados locais. |
| `render.js` | Construção e atualização dos elementos da interface. |
| `validator.js` | Validação da estrutura e dos dados das tarefas. |
| `categories.js` | Gerenciamento de categorias. |
| `date-utils.js` | Manipulação e comparação de datas. |
| `gestures.js` | Interações por gestos laterais. |
| `theme.js` | Alternância e persistência do tema. |
| `modal.js` | Gerenciamento dos diálogos de confirmação. |
| `toast.js` | Exibição de notificações. |

## Armazenamento de dados

Os dados são armazenados no navegador utilizando a API LocalStorage.

A aplicação não necessita de banco de dados, autenticação ou servidor backend.

São armazenados localmente:

- Tarefas cadastradas.
- Categorias personalizadas.
- Preferência de tema.

O módulo de armazenamento também realiza a validação dos dados recuperados, a correção de identificadores duplicados e a criação de cópias de segurança em situações de corrupção dos dados.

Os dados permanecem associados ao navegador e à origem em que a aplicação é executada. Não existe sincronização automática entre dispositivos.

## Responsividade e acessibilidade

O Lume foi desenvolvido considerando diferentes dimensões de tela e formas de interação.

Entre os recursos implementados estão:

- Layouts adaptáveis com CSS Grid e Flexbox.
- Media queries organizadas por largura de tela.
- Elementos HTML semânticos.
- Identificação acessível dos campos e controles.
- Indicadores de foco para navegação por teclado.
- Atributos ARIA.
- Notificações acessíveis.
- Suporte à preferência de movimento reduzido.
- Alternativas aos gestos de movimentação.

## Como executar

### 1. Clonar o repositório

```bash
git clone https://github.com/mariaeduardapereirasilveira/Gerenciador-de-Tarefas.git
```

### 2. Acessar a pasta do projeto

```bash
cd Gerenciador-de-Tarefas
```

### 3. Executar a aplicação

Abra a pasta no Visual Studio Code e utilize a extensão Live Server para executar o arquivo `index.html`.

Também é possível utilizar outro servidor HTTP local compatível.

Como o projeto utiliza módulos JavaScript, recomenda-se executá-lo por meio de um servidor local, em vez de abrir diretamente o arquivo HTML pelo sistema de arquivos.

Não é necessário instalar dependências com npm.

## Aprendizados

O desenvolvimento do Lume permitiu aplicar e aprofundar conhecimentos relacionados a:

- Desenvolvimento front-end.
- Manipulação do DOM.
- Programação modular.
- Eventos e interações.
- Estruturas de dados.
- Validação de informações.
- Persistência local.
- Tratamento de erros.
- Design de interfaces.
- Responsividade e acessibilidade.
- Controle de versão.

## Autoria

Projeto desenvolvido por Maria Eduarda Pereira Silveira, como parte de sua formação em desenvolvimento front-end.

---

<div align="center">
  <h3>✦ Lume</h3>
  <p>Cada passo conta. Cada pequena conquista ilumina o caminho.</p>
</div>
