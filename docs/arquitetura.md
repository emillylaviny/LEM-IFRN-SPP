# Arquitetura do Sistema LEM-IFRN-SPP

## 1. Visão geral

O LEM-IFRN-SPP é um sistema web desenvolvido para auxiliar no gerenciamento do Laboratório de Ensino de Matemática do IFRN – Campus São Paulo do Potengi.

O projeto foi desenvolvido utilizando o framework Django, que utiliza o padrão arquitetural MVT (Model-View-Template).

Essa arquitetura organiza o sistema em três componentes principais:

- **Model:** responsável pela representação e pelo gerenciamento dos dados armazenados no banco de dados.
- **View:** responsável pelo processamento das requisições, aplicação das regras de negócio e comunicação entre os modelos e os templates.
- **Template:** responsável pela apresentação das informações e pela interface visual do sistema.

## 2. Tecnologias utilizadas

- Python: linguagem de programação utilizada no desenvolvimento.
- Django 4.2.30: framework responsável pela estrutura e pelo funcionamento da aplicação.
- SQLite: banco de dados utilizado para armazenar as informações.
- HTML, CSS e JavaScript: tecnologias utilizadas na construção das interfaces.
- Pillow: biblioteca utilizada para trabalhar com imagens.
- django-crispy-forms: biblioteca utilizada para auxiliar na renderização de formulários.

## 3. Organização das aplicações

O projeto possui duas aplicações principais:

### 3.1. Aplicação LEM

A aplicação `LEM` concentra os modelos e funcionalidades relacionados ao sistema principal.

Entre suas responsabilidades estão:

- Gerenciamento de usuários;
- Gerenciamento de instituições;
- Cadastro e gerenciamento de materiais;
- Gerenciamento de localizações do laboratório;
- Controle de empréstimos;
- Gerenciamento de visitas;
- Configuração dos horários de funcionamento;
- Gerenciamento de dúvidas e perguntas frequentes;
- Registro de alterações realizadas no sistema.

### 3.2. Aplicação dashboard

A aplicação `dashboard` é responsável pelo painel administrativo do sistema, reunindo as interfaces utilizadas para o gerenciamento das funcionalidades do laboratório.

## 4. Configuração das rotas

O arquivo `config/urls.py` centraliza a configuração das rotas do projeto.

Atualmente, são incluídas as rotas das aplicações `LEM` e `dashboard`, além da rota de administração do Django.

As configurações são:

```python
urlpatterns = [
    path('', include('LEM.urls')),
    path('', include('dashboard.urls')),
    path('admin/', admin.site.urls),
]
```

As rotas de arquivos de mídia também são configuradas utilizando `settings.MEDIA_URL` e `settings.MEDIA_ROOT`, permitindo o acesso aos arquivos enviados durante o desenvolvimento.

## 5. Banco de dados

O sistema utiliza SQLite como banco de dados.

A configuração é realizada no arquivo `settings.py`, e as tabelas são gerenciadas por meio dos modelos Django e de suas respectivas migrações.

## 6. Arquivos de mídia

O sistema permite o armazenamento de imagens e documentos enviados pelos usuários.

Os arquivos são armazenados no diretório `media`, organizado de acordo com os caminhos definidos nos campos dos modelos.

Exemplos:

- `media/usuarios/`: fotografias dos usuários.
- `media/materiais/`: imagens dos materiais.
- `media/declaracoes/`: declarações escolares.
- `media/historicos/`: históricos escolares.

## 7. Autenticação

O projeto utiliza o sistema de autenticação do Django, com um modelo de usuário personalizado definido na aplicação `LEM`.

A configuração é realizada por meio de:

```python
AUTH_USER_MODEL = "LEM.User"
```

O sistema também define as rotas de redirecionamento após o login e o logout no arquivo `settings.py`.