# Problemas Comuns — LEM-IFRN-SPP

## 1. Erro ao instalar dependências

**Problema:** o comando `pip install -r requirements.txt` apresenta erros.

**Possíveis soluções:**

- Verificar se o Python está instalado.
- Confirmar se o ambiente virtual está ativado.
- Atualizar o pip:

```bash
python -m pip install --upgrade pip
```

- Executar novamente a instalação:

```bash
pip install -r requirements.txt
```

## 2. Erro ao executar migrações

**Problema:** o comando `python manage.py migrate` apresenta erros.

**Possíveis soluções:**

- Verificar se o ambiente virtual está ativado.
- Confirmar se as dependências foram instaladas.
- Verificar se os arquivos de migração estão disponíveis.
- Consultar a mensagem apresentada no terminal para identificar a causa.

## 3. Erro ao iniciar o servidor

**Problema:** o comando `python manage.py runserver` não inicia o sistema.

**Possíveis soluções:**

- Verificar se o comando está sendo executado na pasta que contém `manage.py`.
- Confirmar se as dependências foram instaladas.
- Verificar se existe algum erro de configuração no projeto.
- Consultar o traceback apresentado no terminal.

## 4. Erro de autenticação

**Problema:** o usuário não consegue acessar o sistema.

**Possíveis soluções:**

- Conferir se o CPF ou e-mail informado está correto.
- Verificar se a senha está correta.
- Confirmar se o cadastro foi realizado.
- Verificar se o usuário possui autorização para acessar a funcionalidade.

## 5. Imagens e arquivos não aparecem

**Problema:** imagens ou documentos enviados não são exibidos.

**Possíveis soluções:**

- Verificar se os arquivos foram enviados corretamente.
- Conferir as configurações `MEDIA_URL` e `MEDIA_ROOT` no arquivo `settings.py`.
- Verificar se a pasta `media` existe.
- Confirmar se o formulário utiliza o envio de arquivos.

## 6. Erro de acesso a uma página

**Problema:** o usuário é redirecionado para o login ao acessar determinada funcionalidade.

**Possível causa:**

A página pode estar protegida pelo decorator `login_required`.

**Solução:**

Realizar o login antes de acessar a funcionalidade.

## 7. Problemas com o banco de dados

**Problema:** o sistema apresenta erros relacionados ao banco de dados.

**Possíveis soluções:**

- Verificar se o arquivo `db.sqlite3` está disponível.
- Executar as migrações pendentes.
- Conferir se as configurações do banco estão corretas.

## 8. Suporte

Caso o problema persista, consulte os registros apresentados no terminal e procure a equipe responsável pelo desenvolvimento do sistema.