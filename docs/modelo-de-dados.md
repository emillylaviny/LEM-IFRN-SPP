# Modelo de Dados — LEM-IFRN-SPP

## 1. Visão geral

O banco de dados do LEM-IFRN-SPP utiliza SQLite e é estruturado por meio dos modelos definidos na aplicação `LEM`.

Os modelos representam as principais entidades do sistema e estabelecem os relacionamentos necessários para organizar as informações do laboratório.

## 2. Descrição dos modelos

### 2.1. Card

Armazena informações dos cartões apresentados na área de materiais da página inicial.

Principais atributos:

- imagem;
- titulo;
- descricao.

### 2.2. Instituicao

Armazena as instituições de ensino cadastradas no sistema.

Principais atributos:

- nome;
- ativa;
- cidade_escola.

Uma instituição pode estar associada a vários usuários, por meio do relacionamento muitos-para-muitos com o modelo User.

### 2.3. User

Representa os usuários do sistema e estende o modelo `AbstractUser` do Django.

Armazena informações pessoais, profissionais e de acesso.

Principais atributos:

- cpf;
- nome_completo;
- apelido;
- data_nascimento;
- foto;
- declaracao_escola;
- cidade_escola;
- email;
- telefone;
- cidade_residencia;
- ativo;
- data_cadastro;
- vinculo_profissional;
- historico_escola.

O modelo também possui um relacionamento muitos-para-muitos com Instituicao, permitindo associar um usuário a diferentes instituições.

### 2.4. LocalizacaoLab

Armazena as localizações dos materiais dentro do laboratório.

Principais atributos:

- nome;
- descricao.

Uma localização pode estar associada a vários materiais.

### 2.5. Materiais

Armazena os materiais disponíveis no laboratório.

Principais atributos:

- nome;
- codigo;
- descricao;
- orientacao_uso;
- conceito_matematico;
- nivel;
- series;
- quantidade;
- quantidade_disponivel;
- imagem;
- localizacao;
- ativo;
- data_cadastro;
- data_atualizacao.

Cada material pode estar associado a uma localização do laboratório.

### 2.6. Emprestimo

Armazena as solicitações e informações relacionadas aos empréstimos de materiais.

Principais atributos:

- professor;
- material;
- quantidade;
- data_solicitacao;
- data_retirada;
- data_devolucao_prevista;
- data_devolucao;
- status;
- observacao.

O modelo possui relacionamentos com User e Materiais.

O campo status permite identificar situações como pendente, aprovado, negado, devolvido, atrasado e cancelado.

### 2.7. Visita

Armazena as solicitações de visitas ao laboratório.

Principais atributos:

- professor;
- data;
- horario;
- quantidade_visitantes;
- finalidade;
- status;
- observacao;
- data_solicitacao.

O campo status permite identificar situações como pendente, aprovada, negada, realizada e cancelada.

Cada visita está associada a um usuário.

### 2.8. HorarioFuncionamento

Armazena os horários de funcionamento do laboratório durante os dias da semana.

Principais atributos:

- dia_semana;
- fechado;
- abertura_1;
- fechamento_1;
- abertura_2;
- fechamento_2.

O modelo permite configurar até dois períodos de funcionamento por dia e também registrar dias em que o laboratório permanece fechado.

### 2.9. Duvida

Armazena as dúvidas enviadas pelos usuários do sistema.

Principais atributos:

- usuario;
- pergunta;
- resposta;
- ordem;
- status;
- enviada_em;
- respondida_em.

Cada dúvida está associada a um usuário.

O campo status permite identificar dúvidas pendentes, respondidas ou transformadas em perguntas frequentes.

### 2.10. FAQ

Armazena as perguntas frequentes disponibilizadas no sistema.

Principais atributos:

- duvida_origem;
- pergunta;
- resposta;
- ativa;
- ordem;
- criada_em;
- atualizada_em.

Uma pergunta frequente pode estar associada a uma dúvida de origem. Esse relacionamento é opcional e permite que uma dúvida cadastrada seja utilizada como origem de uma FAQ.

### 2.11. HistoricoAlteracao

Armazena registros de alterações realizadas no sistema.

Principais atributos:

- administrador;
- acao;
- modulo;
- objeto_id;
- descricao;
- data_hora.

O modelo permite registrar qual administrador realizou uma ação, em qual módulo ela ocorreu e quando foi executada.

## 3. Relacionamentos entre os modelos

Os principais relacionamentos são:

| Relacionamento | Tipo |
|---|---|
| User e Instituicao | Muitos para muitos |
| LocalizacaoLab e Materiais | Um para muitos |
| User e Emprestimo | Um para muitos |
| Materiais e Emprestimo | Um para muitos |
| User e Visita | Um para muitos |
| User e Duvida | Um para muitos |
| Duvida e FAQ | Um para um |
| User e HistoricoAlteracao | Um para muitos |

## 4. Considerações sobre os relacionamentos

Os relacionamentos utilizam diferentes comportamentos de exclusão:

- `PROTECT`: impede a exclusão de usuários ou materiais que possuem empréstimos associados e de usuários que possuem visitas associadas.
- `SET_NULL`: mantém o registro relacionado, mas remove sua referência quando a localização, a dúvida de origem de uma FAQ ou o administrador é excluído.
- `CASCADE`: permite que as dúvidas associadas sejam excluídas quando o usuário relacionado é excluído.

Essas regras ajudam a preservar a integridade dos dados armazenados no banco de dados.