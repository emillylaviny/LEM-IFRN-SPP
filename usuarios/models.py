from django.contrib.auth.models import AbstractUser
from django.db import models

#representa uma escola: nome (único), cidade_escola e ativa, ordenada por nome.
class Instituicao(models.Model):
    nome = models.CharField(max_length=150, unique=True)
    ativa = models.BooleanField(default=True)
    cidade_escola = models.CharField(max_length=150)

    class Meta:
        ordering = ['nome']
        verbose_name = 'Instituição'
        verbose_name_plural = 'Instituições'

    def __str__(self):
        return self.nome

#estende AbstractUser, então herda senha, username, is_staff, is_active etc. Acrescenta CPF e e-mail únicos, dados pessoais, foto, documentos e a relação muitos-para-muitos vinculos_profissionais com Instituicao.
class Usuario(AbstractUser):
    vinculo_profissional = models.CharField(max_length=300, blank=True)
    vinculos_profissionais = models.ManyToManyField(
        Instituicao, blank=True, related_name='profissionais'
    )
    cpf = models.CharField(max_length=14, unique=True)
    nome_completo = models.CharField(max_length=300)
    apelido = models.CharField(max_length=300, blank=True)
    data_nascimento = models.DateField(null=True, blank=True)
    foto = models.ImageField(upload_to='usuarios/', blank=True, null=True)
    declaracao_escola = models.FileField(upload_to='declaracoes/', blank=True, null=True)
    cidade_escola = models.CharField(max_length=150)
    email = models.EmailField(unique=True)
    telefone = models.CharField(max_length=150)
    cidade_residencia = models.CharField(max_length=150)
    ativo = models.BooleanField(default=True)
    data_cadastro = models.DateTimeField(auto_now_add=True)
    historico_escola = models.FileField(upload_to='historicos/%Y/%m/', blank=True, null=True)

    class Meta:
        verbose_name = 'Usuário'
        verbose_name_plural = 'Usuários'
        ordering = ['nome_completo']

    def __str__(self):
        return self.nome_completo

#devolve as iniciais dos dois primeiros nomes, usadas na tabela do painel.
    @property
    def iniciais(self):
        nomes = self.nome_completo.split()
        return ''.join(nome[0] for nome in nomes[:2]).upper()

#devolve o apelido ou, se não houver, o primeiro nome. É usado na saudação do login.
    @property
    def nome_exibicao(self):
        apelido = (self.apelido or '').strip()
        if apelido:
            return apelido
        partes = (self.nome_completo or '').split()
        return partes[0] if partes else ''