from django.contrib import messages
from django.contrib.auth.views import LoginView, LogoutView
from django.db import IntegrityError
from django.shortcuts import redirect, render

from .forms import CadastroForm, LoginForm
from .models import Instituicao

#mostra o formulário e, no envio, salva e redireciona para o login, exibindo mensagens de erro ou sucesso.
def cadastro(request):
    escolas = Instituicao.objects.filter(ativa=True).order_by("nome")

    if request.method == 'POST':
        form = CadastroForm(request.POST, request.FILES)

        if form.is_valid():
            try:
                form.save()

            except IntegrityError as erro:
                messages.error(request, f'Erro de integridade: {erro}')

            except Exception as erro:
                print("ERRO AO CADASTRAR USUÁRIO:", erro)
                messages.error(
                    request,
                    'Ocorreu um erro inesperado ao realizar o cadastro.'
                )

            else:
                messages.success(
                    request,
                    'Cadastro realizado com sucesso! Faça login para continuar.'
                )
                return redirect('usuarios:login')

        else:
            messages.error(
                request,
                'Não foi possível concluir o cadastro. Corrija os itens a seguir:'
            )
            for erros in form.errors.values():
                for erro in erros:
                    messages.error(request, erro)

    else:
        form = CadastroForm()

    return render(request, 'registration/cadastro.html', {
        'form': form,
        'escolas': escolas,
    })

#usa o LoginForm, avisa quem tentou abrir uma página protegida e saúda o usuário.
class UsuarioLoginView(LoginView):
    template_name = 'registration/login.html'
    authentication_form = LoginForm

    def get(self, request, *args, **kwargs):
        if request.GET.get(self.redirect_field_name) and not request.user.is_authenticated:
            messages.warning(request, 'Faça login para acessar essa página.')
        return super().get(request, *args, **kwargs)

    def form_valid(self, form):
        # Precisa ser lido antes do login, que atualiza o last_login
        ja_acessou = form.get_user().last_login is not None

        response = super().form_valid(form)

        nome = form.get_user().nome_exibicao
        boas_vindas = 'Bem-vindo(a) de volta' if ja_acessou else 'Bem-vindo(a)'
        saudacao = f'{boas_vindas}, {nome}!' if nome else f'{boas_vindas}!'
        messages.success(self.request, saudacao)

        return response

    def form_invalid(self, form):
        messages.error(
            self.request,
            'CPF/e-mail ou senha incorretos. Verifique os dados e tente novamente.'
        )
        return super().form_invalid(form)

#faz o logout e mostra uma despedida.
class UsuarioLogoutView(LogoutView):
    def post(self, request, *args, **kwargs):
        response = super().post(request, *args, **kwargs)
        messages.info(request, 'Você saiu da sua conta. Até logo!')
        return response