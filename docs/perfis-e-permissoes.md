# Perfis e Permissões — LEM-IFRN-SPP

## 1. Visão geral

O sistema LEM-IFRN-SPP utiliza o mecanismo de autenticação do Django para controlar o acesso às funcionalidades.

O projeto possui um modelo de usuário personalizado, definido na aplicação `LEM`, que estende `AbstractUser`.

As permissões são verificadas principalmente por meio dos decorators de autenticação e controle de acesso disponibilizados pelo Django.

## 2. Usuários do sistema

### 2.1. Usuário autenticado

É o usuário que possui uma conta cadastrada e realizou o login no sistema.

O acesso às funcionalidades protegidas pelo decorator `login_required` depende da autenticação.

Entre as funcionalidades protegidas estão:

- Acesso ao dashboard;
- Gerenciamento de usuários;
- Cadastro e gerenciamento de materiais;
- Gerenciamento de instituições;
- Gerenciamento de perguntas frequentes;
- Envio de dúvidas;
- Visualização de informações protegidas.

### 2.2. Administrador

O sistema utiliza o atributo `is_staff`, disponibilizado pelo modelo de usuário do Django, para identificar usuários autorizados a acessar determinadas operações administrativas.

No código atual, a função `transformar_em_faq` utiliza uma verificação adicional:

```python
@login_required
@user_passes_test(lambda user: user.is_staff)
def transformar_em_faq(request, duvida_id):
```

Essa verificação exige que o usuário esteja autenticado e possua `is_staff=True` para executar a funcionalidade.

## 3. Controle de acesso

### 3.1. Decorator login_required

O decorator `login_required` impede que usuários não autenticados acessem as views protegidas.

Quando uma pessoa não autenticada tenta acessar essas funcionalidades, o Django a redireciona para a página de login.

### 3.2. Decorator user_passes_test

O decorator `user_passes_test` permite definir uma condição adicional para autorizar o acesso a uma funcionalidade.

No projeto, é utilizado para verificar se o usuário possui o atributo `is_staff` habilitado.

## 4. Restrições específicas

O sistema também possui algumas regras de proteção de dados:

- Um administrador não pode excluir a própria conta pela funcionalidade de exclusão de usuários.
- Usuários que possuem empréstimos ou visitas associados não podem ser excluídos quando essa exclusão é impedida pela proteção de integridade do banco.
- Instituições que possuem usuários vinculados não podem ser excluídas pela funcionalidade de exclusão de instituições.
- A transformação de uma dúvida em pergunta frequente exige que ela tenha sido respondida.

## 5. Cadastro e autenticação

O sistema disponibiliza cadastro de usuários por meio de formulário próprio.

Após realizar o cadastro, o usuário recebe uma mensagem de confirmação e é direcionado para a página de login.

O login é realizado por uma classe personalizada baseada em `LoginView` do Django.

O logout utiliza uma classe baseada em `LogoutView`.

## 6. Considerações

As permissões descritas neste documento correspondem às verificações encontradas no código das views.

A existência de autenticação não significa necessariamente que uma funcionalidade seja exclusiva de administradores. Para estabelecer essa restrição, é necessário implementar uma verificação específica de perfil ou permissão nas respectivas views.