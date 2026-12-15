# Manual Técnico — Instalação do LEM-IFRN-SPP

## 1. Requisitos necessários

Para executar o sistema, é necessário possuir:

- Python instalado;
- Git instalado;
- Pip para instalação das dependências;
- Navegador de internet;
- Sistema operacional compatível com Python.

## 2. Tecnologias utilizadas

O projeto utiliza:

| Tecnologia | Versão |
|---|---|
| Django | 4.2.30 |
| asgiref | 3.11.1 |
| django-crispy-forms | 2.5 |
| Pillow | 11.3.0 |
| sqlparse | 0.5.5 |
| typing-extensions | 4.16.0 |
| Banco de dados | SQLite |

## 3. Clonar o repositório

Abra o terminal e execute:

```bash
git clone URL_DO_REPOSITORIO
```

Entre na pasta do projeto:

```bash
cd LEM-IFRN-SPP
```

Substitua `URL_DO_REPOSITORIO` pelo endereço real do repositório no GitHub.

## 4. Criar o ambiente virtual

Execute:

No Linux:

```bash
python3 -m venv venv
```

No Windows:

```bash
python -m venv venv
```

## 5. Ativar o ambiente virtual

No Linux:

```bash
source venv/bin/activate
```

No Windows:

```bash
venv\Scripts\activate
```

## 6. Instalar as dependências

Com o ambiente virtual ativado, execute:

```bash
pip install -r requirements.txt
```

Esse comando instala as bibliotecas necessárias para executar o sistema.

## 7. Preparar o banco de dados

Execute:

```bash
python manage.py migrate
```

Esse comando aplica as migrações do Django e prepara o banco de dados SQLite.

## 8. Executar o sistema

Inicie o servidor de desenvolvimento:

```bash
python manage.py runserver
```

Após iniciar o servidor, acesse:

http://127.0.0.1:8000/

## 9. Encerrar o servidor

Para interromper a execução, utilize:

```bash
CTRL + C
```