# Configuração do Sistema LEM-IFRN-SPP

## 1. Configuração do Django

O projeto utiliza Django na versão 4.2.30.

As configurações principais estão definidas no arquivo `settings.py`, localizado no diretório `config`.

## 2. Aplicações instaladas

O sistema utiliza as seguintes aplicações:

- `django.contrib.admin`: administração do Django.
- `django.contrib.auth`: autenticação e gerenciamento de usuários.
- `django.contrib.contenttypes`: gerenciamento dos tipos de conteúdo.
- `django.contrib.sessions`: gerenciamento de sessões.
- `django.contrib.messages`: sistema de mensagens.
- `django.contrib.staticfiles`: gerenciamento de arquivos estáticos.
- `LEM`: aplicação principal do projeto.
- `crispy_forms`: biblioteca para renderização de formulários.
- `dashboard`: aplicação responsável pelo painel administrativo.

## 3. Banco de dados

O sistema utiliza SQLite como banco de dados.

A configuração está definida em `settings.py`:

```python
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.sqlite3',
        'NAME': BASE_DIR / 'db.sqlite3',
    }
}
```

O arquivo do banco de dados é denominado `db.sqlite3`.

## 4. Modelo de usuário

O sistema utiliza um modelo de usuário personalizado:

```python
AUTH_USER_MODEL = "LEM.User"
```

Isso significa que a autenticação utiliza o modelo `User` definido na aplicação `LEM`.

## 5. Idioma e fuso horário

As configurações de internacionalização são:

```python
LANGUAGE_CODE = 'pt-br'

TIME_ZONE = 'America/Sao_Paulo'

USE_I18N = True

USE_TZ = True
```

O sistema está configurado para utilizar o idioma português do Brasil e o fuso horário de São Paulo.

## 6. Arquivos estáticos e de mídia

Os arquivos estáticos são configurados por:

```python
STATIC_URL = 'static/'
```

Os arquivos de mídia, como imagens enviadas pelos usuários e materiais, são armazenados no diretório `media`:

```python
MEDIA_URL = 'media/'

MEDIA_ROOT = BASE_DIR / 'media'
```

## 7. Autenticação e redirecionamentos

O sistema utiliza as seguintes configurações:

```python
LOGIN_URL = "login"

LOGIN_REDIRECT_URL = "dashboard"

LOGOUT_REDIRECT_URL = "home"
```

Essas configurações determinam os redirecionamentos após o login e o logout.

## 8. Configurações de desenvolvimento

Durante o desenvolvimento, o projeto utiliza:

```python
DEBUG = True
```

Essa configuração deve ser desativada em ambientes de produção.

A chave secreta (`SECRET_KEY`) deve ser mantida em segurança e não deve ser disponibilizada publicamente no repositório.

