# Plano de Implementação --- Árvore Genealógica

## 1. Objetivo

Desenvolver uma aplicação web pessoal para cadastrar pessoas da família,
registrar seus parentescos e visualizar a árvore genealógica de forma
interativa.

A aplicação terá um frontend em React, utilizará Supabase como serviço
de banco de dados PostgreSQL e será publicada no Netlify.

O foco da primeira versão (MVP) é manter o sistema simples, funcional e
fácil de evoluir. Funcionalidades adicionais, como autenticação e
gerenciamento de imagens, ficam registradas para etapas futuras.

## 2. Escopo da primeira versão

### Incluído no MVP

-   Aplicação React com Vite.
-   Navegação entre as telas por rotas.
-   Tela inicial com atalhos para a árvore genealógica e a listagem de
    pessoas.
-   Listagem e pesquisa de pessoas cadastradas.
-   Cadastro, visualização, edição e exclusão de pessoas.
-   Cadastro e remoção de parentescos.
-   Possibilidade de adicionar um parente já cadastrado ou cadastrar uma
    nova pessoa durante o processo.
-   Visualização interativa da árvore com React Flow.
-   Organização automática dos nós com Dagre.
-   Persistência dos dados no Supabase.
-   Publicação do frontend no Netlify.

### Fora do MVP --- melhorias futuras

-   Autenticação e login.
-   Políticas de segurança e permissões com RLS.
-   Upload e gerenciamento de imagens das pessoas.
-   Galeria de imagens na ficha da pessoa.
-   Definição de uma imagem como capa da pessoa.
-   Exibição da imagem de capa nos cards da árvore.
-   Exportação e importação GEDCOM.
-   Linha do tempo familiar.
-   Armazenamento de documentos históricos.

As funcionalidades futuras devem ser consideradas nas decisões de
arquitetura, mas não devem ser implementadas nesta primeira versão.

## 3. Tecnologias

  Tecnologia              Utilização
  ----------------------- ----------------------------------------------
  React                   Construção da interface
  Vite                    Inicialização e build do frontend
  React Router DOM        Gerenciamento das rotas
  @xyflow/react           Renderização e interação com a árvore
  @dagrejs/dagre          Cálculo automático do posicionamento dos nós
  @supabase/supabase-js   Comunicação com o Supabase
  Supabase PostgreSQL     Persistência dos dados
  Netlify                 Hospedagem do frontend

## 4. Frontend

### 4.1. Estrutura e navegação

Criar a aplicação com React + Vite e configurar:

-   Rotas da aplicação.
-   Layout principal compartilhado entre as telas.
-   Navegação entre as telas.
-   Variáveis de ambiente para as configurações do Supabase.
-   Organização de componentes, páginas e serviços.

Rotas sugeridas:

  Rota         Tela
  ------------ ---------------------
  `/`          Dashboard
  `/arvore`    Árvore genealógica
  `/pessoas`   Pessoas cadastradas

A ficha de uma pessoa será apresentada em modal, sem necessidade de
criar uma rota específica nesta primeira versão.

### 4.2. Dashboard

A tela inicial deve apresentar cards que direcionem para as principais
funcionalidades:

-   Visualizar árvore genealógica.
-   Consultar pessoas cadastradas.

Não é necessário implementar indicadores ou estatísticas complexas no
MVP.

### 4.3. Tela de árvore genealógica

Implementar a visualização utilizando React Flow (`@xyflow/react`) e
Dagre.

Responsabilidades:

-   Consultar as pessoas e os parentescos cadastrados.
-   Transformar os dados em `nodes` e `edges` do React Flow.
-   Utilizar Dagre para calcular automaticamente a posição dos nós.
-   Permitir zoom, movimentação e navegação pela árvore.
-   Utilizar um componente de nó personalizado para representar cada
    pessoa.
-   Atualizar a visualização após alterações nos cadastros e
    parentescos.
-   Ao clicar em um card, abrir a modal de visualização da pessoa
    selecionada.

As coordenadas dos nós são dados de apresentação e devem ser calculadas
no frontend. Não devem ser persistidas no banco como informações da
pessoa ou do parentesco.

O layout inicial deve priorizar a leitura das gerações e dos vínculos
familiares. O algoritmo e a orientação da árvore poderão ser ajustados
durante a implementação.

### 4.4. Tela de pessoas cadastradas

Implementar uma listagem com:

-   Nome da pessoa.
-   Pesquisa por nome.
-   Ação para cadastrar uma pessoa.
-   Ação para abrir a ficha da pessoa.
-   Acesso às ações de edição e exclusão.

A listagem deve consultar os dados persistidos no Supabase.

### 4.5. Modal de cadastro de pessoa

Permitir cadastrar uma pessoa com os seguintes campos:

-   Nome (obrigatório).
-   Sobrenome.
-   Sexo.
-   Data de nascimento.
-   Data de falecimento.
-   Local de nascimento.
-   Biografia.

Somente o nome será obrigatório. Os demais campos poderão permanecer
vazios ou desconhecidos.

Após salvar, a pessoa deverá ficar disponível na listagem e na árvore
genealógica, quando possuir relacionamentos.

### 4.6. Modal de edição de pessoa

Permitir alterar os dados de uma pessoa já cadastrada.

Após salvar, atualizar as informações apresentadas na listagem, na ficha
e nos cards da árvore.

### 4.7. Modal de visualização de pessoa

A modal deve apresentar somente os dados da pessoa selecionada.

Informações previstas:

-   Nome completo.
-   Sexo, quando informado.
-   Data de nascimento.
-   Data de falecimento.
-   Local de nascimento.
-   Biografia.
-   Lista de parentes cadastrados, com seus respectivos tipos de
    relacionamento.

A modal deve disponibilizar ações para:

-   Editar a pessoa.
-   Adicionar parente.
-   Excluir a pessoa.

A mesma modal deverá ser reutilizada ao clicar em um card da árvore ou
ao selecionar uma pessoa na listagem.

**Imagens:** a galeria de imagens não será implementada no MVP.
Futuramente, a modal deverá apresentar as imagens cadastradas para a
pessoa, incluindo a imagem definida como capa.

### 4.8. Modal ou fluxo de adicionar parente

A partir da ficha de uma pessoa, disponibilizar a ação **Adicionar
parente**.

Tipos disponíveis:

-   Pai.
-   Mãe.
-   Cônjuge.

O fluxo deverá permitir duas possibilidades:

1.  Pesquisar e selecionar uma pessoa que já esteja cadastrada.
2.  Cadastrar uma nova pessoa e vinculá-la automaticamente à pessoa cuja
    ficha está aberta.

Ao selecionar o tipo de parentesco, o sistema deve registrar o vínculo
considerando a pessoa da ficha como referência.

Exemplo: ao abrir a ficha de Carlos e adicionar João como pai, o
registro deve representar que João é pai de Carlos.

Não será necessário cadastrar manualmente o vínculo inverso. A aplicação
deverá interpretar o relacionamento para apresentar corretamente a
informação nas duas fichas.

### 4.9. Exclusão

Permitir excluir uma pessoa a partir da ficha ou da listagem.

Ao excluir uma pessoa, seus relacionamentos também deverão ser removidos
para evitar referências inválidas.

A exclusão deve solicitar confirmação antes de ser executada.

### 4.10. Componentes reutilizáveis

Criar componentes conforme a necessidade, evitando abstrações
excessivas.

Componentes previstos:

-   Card de navegação do Dashboard.
-   Card personalizado de pessoa para o React Flow.
-   Formulário de pessoa.
-   Modal de visualização.
-   Modal de adicionar parente.
-   Componentes de carregamento.
-   Mensagens de erro e confirmação.

## 5. Supabase

### 5.1. Configuração inicial

-   Criar um projeto no Supabase.
-   Utilizar o PostgreSQL disponibilizado pelo Supabase.
-   Criar as tabelas descritas neste documento.
-   Configurar as chaves primárias e estrangeiras.
-   Obter a URL do projeto e a chave pública para conexão com o
    frontend.
-   Configurar as variáveis de ambiente no projeto React.

### 5.2. Tabela `pessoas`

Armazenará os dados individuais de cada pessoa.

  ---------------------------------------------------------------------------
  Campo                Tipo              Obrigatório       Descrição
  -------------------- ----------------- ----------------- ------------------
  `id`                 UUID              Sim               Identificador
                                                           único e chave
                                                           primária. Gerado
                                                           automaticamente.

  `nome`               TEXT              Sim               Nome da pessoa.

  `sobrenome`          TEXT              Não               Sobrenome da
                                                           pessoa.

  `sexo`               TEXT              Não               Sexo, quando
                                                           conhecido.

  `data_nascimento`    DATE              Não               Data de
                                                           nascimento.

  `data_falecimento`   DATE              Não               Data de
                                                           falecimento.

  `local_nascimento`   TEXT              Não               Local de
                                                           nascimento.

  `biografia`          TEXT              Não               Observações e
                                                           informações
                                                           adicionais.

  `created_at`         TIMESTAMPTZ       Não               Data e hora do
                                                           cadastro, gerada
                                                           automaticamente.
  ---------------------------------------------------------------------------

Apenas o campo `nome` deverá ser obrigatório para o cadastro.

Não criar nesta versão campos de imagem. A funcionalidade de imagens
será adicionada futuramente por meio de uma tabela própria.

### 5.3. Tabela `parentescos`

Armazenará os vínculos entre duas pessoas.

  ------------------------------------------------------------------------
  Campo             Tipo              Obrigatório       Descrição
  ----------------- ----------------- ----------------- ------------------
  `id`              UUID              Sim               Identificador
                                                        único e chave
                                                        primária. Gerado
                                                        automaticamente.

  `pessoa_id`       UUID              Sim               Pessoa cuja ficha
                                                        foi utilizada para
                                                        iniciar o vínculo.
                                                        Chave estrangeira
                                                        para `pessoas.id`.

  `parente_id`      UUID              Sim               Pessoa selecionada
                                                        ou cadastrada como
                                                        parente. Chave
                                                        estrangeira para
                                                        `pessoas.id`.

  `tipo`            TEXT              Sim               Tipo de
                                                        parentesco: `PAI`,
                                                        `MAE` ou
                                                        `CONJUGE`.

  `created_at`      TIMESTAMPTZ       Não               Data e hora do
                                                        cadastro, gerada
                                                        automaticamente.
  ------------------------------------------------------------------------

Exemplos de registros:

  pessoa_id   parente_id   tipo      Interpretação
  ----------- ------------ --------- --------------------------
  Carlos      João         PAI       João é pai de Carlos.
  Carlos      Maria        MAE       Maria é mãe de Carlos.
  João        Maria        CONJUGE   Maria é cônjuge de João.

Regras de interpretação:

-   `PAI`: a pessoa indicada em `parente_id` é pai da pessoa indicada em
    `pessoa_id`.
-   `MAE`: a pessoa indicada em `parente_id` é mãe da pessoa indicada em
    `pessoa_id`.
-   `CONJUGE`: as duas pessoas são cônjuges. A aplicação deverá
    considerar o vínculo nos dois sentidos ao consultar e exibir os
    dados.
-   Não é necessário gravar um segundo registro inverso para representar
    o mesmo parentesco.
-   O campo `pessoa_id` e o campo `parente_id` não poderão apontar para
    a mesma pessoa.
-   Criar uma restrição `UNIQUE (pessoa_id, parente_id, tipo)` para
    impedir o cadastro duplicado do mesmo vínculo na mesma direção.
-   Para `CONJUGE`, a aplicação também deverá verificar a existência do
    vínculo na direção inversa antes de inserir. A restrição `UNIQUE`
    acima, sozinha, não impede que o mesmo casal seja gravado duas vezes
    com `pessoa_id` e `parente_id` invertidos.

### 5.4. Exclusão e integridade dos dados

Ao excluir uma pessoa, seus relacionamentos deverão ser removidos.

A implementação pode utilizar `ON DELETE CASCADE` nas chaves
estrangeiras da tabela `parentescos`, de forma que os vínculos sejam
removidos automaticamente quando uma pessoa for excluída.

A exclusão em cascata remove os registros relacionados no PostgreSQL,
mas não remove arquivos que eventualmente estejam armazenados no
Supabase Storage. Quando o gerenciamento de imagens for implementado,
o fluxo de exclusão deverá primeiro localizar e excluir os arquivos da
pessoa no Storage e, em seguida, excluir a pessoa e seus registros
relacionados no banco. Isso evita deixar arquivos sem referência
(órfãos) no armazenamento.

Evitar regras de negócio complexas nesta primeira versão. Manter apenas
as restrições necessárias para preservar a integridade básica dos
registros.

### 5.5. Segurança nesta versão

A primeira versão não terá login, autenticação, tabela de usuários ou
controle de múltiplos usuários. O próprio proprietário da aplicação
realizará os cadastros.

Configurar no Supabase as permissões necessárias para que o frontend
consiga realizar as operações previstas no MVP sem autenticação. As
políticas e permissões devem ser documentadas, pois o acesso público
não identifica o proprietário da aplicação.

Manter a configuração de conexão centralizada e utilizar variáveis de
ambiente. Nunca colocar a chave `service_role` no frontend.

**Atenção:** uma aplicação sem autenticação e com acesso público de
leitura e escrita permite que terceiros consultem ou alterem os dados
caso encontrem o endereço da aplicação e a API. A chave pública usada
no frontend não funciona como uma barreira de segurança. Não armazenar
informações familiares privadas ou sensíveis nesta versão. Antes de
publicar esse tipo de dado, será necessário implementar autenticação e
políticas de acesso adequadas.

## 6. Integração React e Supabase

### 6.1. Configuração da conexão

Instalar a biblioteca oficial:

``` bash
yarn add @supabase/supabase-js
```

Criar um módulo centralizado para inicializar o cliente Supabase.

Variáveis de ambiente previstas:

``` env
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```

Utilizar a chave pública apropriada disponibilizada pelo Supabase. Não
utilizar a chave `service_role` no frontend.

### 6.2. Services

Separar as operações de acesso aos dados em serviços.

**`supabase.js`**

-   Inicializar e exportar o cliente Supabase.

**`pessoasService.js`**

-   Listar pessoas.
-   Buscar pessoa por identificador.
-   Pesquisar pessoas por nome.
-   Cadastrar pessoa.
-   Editar pessoa.
-   Excluir pessoa.

**`parentescosService.js`**

-   Listar parentes de uma pessoa.
-   Consultar relacionamentos necessários para montar a árvore.
-   Adicionar parentesco.
-   Ao adicionar um cônjuge, verificar se o vínculo já existe em qualquer
    uma das duas direções, evitando duplicar o mesmo casal.
-   Remover parentesco.

Os componentes e as páginas não devem concentrar diretamente as
consultas ao banco. Devem utilizar os services correspondentes.

### 6.3. Montagem dos dados da árvore

Separar a consulta dos dados e a transformação para o React Flow.

Fluxo previsto:

1.  Consultar as pessoas no Supabase.
2.  Consultar os parentescos no Supabase.
3.  Transformar os registros de pessoas em `nodes`.
4.  Transformar os parentescos em `edges`.
5.  Calcular as posições dos nós utilizando Dagre.
6.  Entregar os dados ao React Flow.

Essa transformação deve ficar em uma função ou módulo próprio, sem
misturar a lógica de apresentação com os services de acesso ao banco.

## 7. Organização sugerida de pastas

A estrutura abaixo é uma referência inicial. Pode ser ajustada durante a
implementação, sem criar camadas desnecessárias.

``` text
src/
├── components/
│   ├── pessoa/
│   │   ├── PessoaCard.jsx
│   │   ├── PessoaForm.jsx
│   │   └── PessoaModal.jsx
│   ├── parentesco/
│   │   └── AdicionarParenteModal.jsx
│   └── layout/
│       └── Layout.jsx
├── pages/
│   ├── Dashboard.jsx
│   ├── Arvore.jsx
│   └── Pessoas.jsx
├── services/
│   ├── supabase.js
│   ├── pessoasService.js
│   └── parentescosService.js
├── utils/
│   └── arvoreUtils.js
├── routes/
│   └── AppRoutes.jsx
├── App.jsx
└── main.jsx
```

## 8. Publicação no Netlify

-   Criar ou utilizar um repositório Git para o projeto.
-   Configurar o projeto no Netlify.
-   Definir o comando de build do Vite (`yarn build`).
-   Configurar o diretório de publicação (`dist`).
-   Cadastrar as variáveis de ambiente do Supabase no Netlify.
-   Configurar o redirecionamento de rotas para que o React Router
    funcione ao acessar diretamente uma rota da aplicação.
-   Validar a aplicação publicada.

## 9. Ordem sugerida de implementação

A implementação deve seguir etapas pequenas, validando cada parte antes
de avançar.

### Etapa 1 --- Preparação do projeto

-   Criar o projeto React + Vite.
-   Instalar as dependências.
-   Criar a estrutura inicial de pastas.
-   Configurar as rotas.
-   Criar o layout principal.
-   Criar as variáveis de ambiente.

**Resultado esperado:** aplicação iniciando e navegando entre as telas,
ainda sem integração com o banco.

### Etapa 2 --- Configuração do Supabase

-   Criar o projeto no Supabase.
-   Criar a tabela `pessoas`.
-   Criar a tabela `parentescos`.
-   Configurar chaves primárias e estrangeiras.
-   Configurar as restrições básicas de integridade, incluindo a
    prevenção de autorrelacionamento e a restrição de duplicidade dos
    vínculos na mesma direção.
-   Definir os valores aceitos para `sexo` e `tipo` de parentesco,
    mantendo os campos opcionais quando aplicável.
-   Configurar as permissões necessárias para o funcionamento do MVP
    sem autenticação e considerar as limitações de segurança descritas
    na seção 5.5.
-   Criar o cliente Supabase no frontend.
-   Implementar os primeiros services.
-   Testar uma consulta simples e as operações básicas de acesso aos
    dados.

**Resultado esperado:** React conectado ao Supabase e capaz de consultar
os dados.

### Etapa 3 --- Cadastro e listagem de pessoas

-   Implementar a tela de pessoas cadastradas.
-   Implementar pesquisa por nome.
-   Implementar modal de cadastro.
-   Implementar modal de edição.
-   Implementar exclusão com confirmação.
-   Validar as operações no Supabase.

**Resultado esperado:** gerenciamento básico das pessoas funcionando.

### Etapa 4 --- Ficha e parentescos

-   Implementar modal de visualização da pessoa.
-   Exibir os dados individuais.
-   Exibir os parentes cadastrados.
-   Implementar o fluxo de adicionar pai, mãe ou cônjuge.
-   Permitir selecionar uma pessoa existente.
-   Permitir cadastrar uma nova pessoa durante a inclusão do parente.
-   Salvar automaticamente o vínculo após o cadastro da nova pessoa.
-   Implementar remoção de parentesco.

**Resultado esperado:** cadastro e consulta dos vínculos familiares
funcionando, mesmo sem a árvore visual.

### Etapa 5 --- Árvore genealógica

-   Instalar e configurar React Flow.
-   Instalar e configurar Dagre.
-   Criar o card personalizado de pessoa.
-   Consultar pessoas e parentescos.
-   Transformar os dados em nós e conexões.
-   Aplicar o layout automático.
-   Implementar zoom e movimentação.
-   Abrir a ficha da pessoa ao clicar em um card.

**Resultado esperado:** árvore genealógica interativa utilizando os
dados reais do Supabase.

### Etapa 6 --- Dashboard e acabamento

-   Implementar os cards de navegação.
-   Ajustar o layout das telas e modais.
-   Implementar estados de carregamento.
-   Implementar mensagens de sucesso e erro.
-   Revisar os fluxos de cadastro, edição e exclusão.
-   Validar a atualização da árvore após alterações.

**Resultado esperado:** MVP funcional e com navegação consistente.

### Etapa 7 --- Publicação

-   Configurar o repositório no Git.
-   Configurar o Netlify.
-   Cadastrar variáveis de ambiente.
-   Configurar o redirecionamento das rotas.
-   Realizar o build e publicar.
-   Validar a aplicação publicada.

**Resultado esperado:** aplicação disponível na hospedagem.

## 10. Melhorias futuras

As funcionalidades abaixo ficam registradas para não serem esquecidas,
mas não fazem parte do desenvolvimento inicial. Portanto, não criar o
bucket de imagens nem a tabela `pessoa_imagens` durante o MVP.

### 10.1. Segurança e autenticação

-   Implementar login.
-   Configurar Supabase Auth.
-   Habilitar e configurar políticas RLS.
-   Restringir a leitura e a escrita dos dados ao usuário autorizado.

### 10.2. Imagens das pessoas

Implementar o armazenamento dos arquivos de imagem utilizando
Supabase Storage. Os arquivos ficarão no Storage; o PostgreSQL armazenará
somente os metadados e o caminho de cada arquivo.

A organização dos arquivos deverá utilizar o identificador da pessoa
como pasta, por exemplo:

``` text
fotos-familia/
└── pessoas/
    └── {pessoa_id}/
        ├── {imagem_id}.jpg
        └── {imagem_id}.png
```

O `{pessoa_id}` será o UUID da pessoa já cadastrada na tabela `pessoas`.
Não será necessário criar tabela de usuários, campo `user_id` ou pasta
por usuário. Também não será necessário criar pastas vazias
antecipadamente: a estrutura será formada conforme os arquivos forem
enviados.

Futuramente, criar uma tabela `pessoa_imagens` com os campos:

  Campo          Descrição
  -------------- ---------------------------------------
  `id`           Identificador único da imagem
  `pessoa_id`    Pessoa relacionada à imagem; chave estrangeira para
                 `pessoas.id`
  `caminho`      Caminho do arquivo dentro do bucket do Storage
  `descricao`    Descrição opcional da imagem
  `is_capa`      Indica se a imagem é a capa da pessoa
  `created_at`   Data de cadastro

O campo `caminho` deve guardar o caminho do arquivo no Storage, e não
uma URL pública temporária ou assinada. A URL de acesso poderá ser
obtida quando a aplicação precisar exibir a imagem.

O UUID utilizado na pasta serve para organizar os arquivos e relacioná-
los à pessoa; ele não é uma regra de segurança nem impede o acesso de
terceiros. As permissões do bucket deverão ser definidas considerando
que o MVP não possui autenticação. Não expor a chave `service_role` no
frontend.

Funcionalidades previstas:

-   Adicionar várias imagens a uma pessoa.
-   Visualizar as imagens na ficha.
-   Definir qual imagem será a capa.
-   Exibir a imagem de capa no card da pessoa na árvore.
-   Ampliar imagens para visualização.

### 10.3. Outras melhorias

-   Importação e exportação GEDCOM.
-   Linha do tempo de acontecimentos familiares.
-   Anexar certidões e documentos históricos.
-   Melhorias na navegação e nos filtros da árvore.

## 11. Critérios de conclusão do MVP

O MVP será considerado concluído quando:

-   [ ] A aplicação estiver publicada no Netlify.
-   [ ] O frontend estiver conectado ao Supabase.
-   [ ] For possível cadastrar, listar, pesquisar, editar e excluir
    pessoas.
-   [ ] For possível visualizar a ficha individual de uma pessoa.
-   [ ] For possível adicionar pai, mãe e cônjuge.
-   [ ] For possível selecionar um parente já cadastrado.
-   [ ] For possível cadastrar uma nova pessoa durante a inclusão de um
    parente.
-   [ ] Os parentescos forem apresentados corretamente nas fichas.
-   [ ] A árvore for montada com os dados reais do banco.
-   [ ] Dagre organizar automaticamente os nós.
-   [ ] Clicar em um card da árvore abrir a ficha da pessoa
    correspondente.
-   [ ] As alterações nos dados e parentescos forem refletidas na
    árvore.

------------------------------------------------------------------------

## 12. Diretrizes de implementação

-   Priorizar simplicidade e clareza.
-   Não implementar funcionalidades que estejam listadas como melhorias
    futuras.
-   Evitar abstrações e camadas desnecessárias.
-   Manter a comunicação com o Supabase nos services.
-   Manter a transformação dos dados da árvore separada dos services.
-   Não persistir as coordenadas dos nós no banco.
-   Permitir o cadastro de pessoas com informações incompletas, exigindo
    somente o nome.
-   Não duplicar relacionamentos inversos no banco.
-   Manter o documento como referência do escopo e atualizar o
    planejamento caso alguma decisão seja alterada.

**Objetivo final:** entregar uma aplicação pessoal simples para
cadastrar a família, manter seus relacionamentos e navegar visualmente
pela árvore genealógica.
