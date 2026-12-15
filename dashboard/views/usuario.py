import re

from django.contrib import messages
from django.db.models import Q
from django.db.models.deletion import ProtectedError
from django.http import JsonResponse
from django.shortcuts import get_object_or_404, render

from usuarios.forms import UsuarioAdminForm
from usuarios.models import Instituicao, Usuario

from .main import paginar, painel_required, query_sem_pagina

#Lista os usuários por nome, busca por nome, e-mail, CPF, escola ou cidade, filtra por situação e pagina de 10 em 10.
def _contexto_tabela(request):
    usuarios = (
        Usuario.objects.prefetch_related('vinculos_profissionais')
        .order_by('nome_completo')
    )

    busca = request.GET.get('q', '').strip()
    if busca:
        filtro = (
            Q(nome_completo__icontains=busca)
            | Q(email__icontains=busca)
            | Q(vinculos_profissionais__nome__icontains=busca)
            | Q(vinculos_profissionais__cidade_escola__icontains=busca)
        )
        cpf = re.sub(r'\D', '', busca)   # aceita CPF com ou sem pontuação
        if cpf:
            filtro |= Q(cpf__contains=cpf)
        usuarios = usuarios.filter(filtro).distinct()

    situacao = request.GET.get('situacao')
    if situacao == 'ativo':
        usuarios = usuarios.filter(ativo=True)
    elif situacao == 'inativo':
        usuarios = usuarios.filter(ativo=False)

    return {'usuarios': paginar(request, usuarios, 10), 'query': query_sem_pagina(request)}

#Mostra a tela completa de usuários.
@painel_required
def usuarios(request):
    return render(request, 'dashboard/usuarios.html', _contexto_tabela(request))

#Devolve só a tabela, para busca, filtro e paginação.
@painel_required
def ajax_tabela_usuarios(request):
    return render(request, 'dashboard/usuarios.html',
                  {**_contexto_tabela(request), 'parte': 'tabela'})

#No GET mostra o formulário; no POST valida e cria o usuário (201) ou devolve os erros (400).
@painel_required
def usuario_cadastrar(request):
    escolas = Instituicao.objects.order_by('nome')

    if request.method == 'POST':
        form = UsuarioAdminForm(request.POST, request.FILES)
        if form.is_valid():
            form.save()
            messages.success(request, 'Usuário cadastrado com sucesso!')
            return JsonResponse({'mensagem': 'Usuário cadastrado com sucesso!'}, status=201)
        messages.error(request, 'Não foi possível cadastrar. Verifique os campos.')
        status = 400  # o JS mostra de novo o formulário com os erros
    else:
        form = UsuarioAdminForm()
        status = 200

    return render(request, 'dashboard/form_usuario.html', {
        'form': form,
        'escolas': escolas,
    }, status=status)

# ---------- Detalhes e exclusão (abertos no modal) ----------
#Mostra os dados de um usuário no modal.
@painel_required
def usuario_visualizar(request, id):
    usuario = get_object_or_404(Usuario, id=id)
    return render(request, 'dashboard/usuarios.html', {'usuario': usuario, 'parte': 'detalhar'})

#No GET pede confirmação; no POST exclui. Recusa (409) excluir a si mesmo ou quem tem empréstimos ou visitas.
@painel_required
def usuario_excluir(request, id):
    usuario = get_object_or_404(Usuario, id=id)

    if request.method != 'POST':
        return render(request, 'dashboard/usuarios.html', {'usuario': usuario, 'parte': 'remover'})

    if usuario == request.user:
        mensagem = 'Você não pode excluir o próprio usuário.'
        messages.error(request, mensagem)
        return JsonResponse({'mensagem': mensagem}, status=409)

    try:
        usuario.delete()
    except ProtectedError:
        mensagem = ('Este usuário possui empréstimos ou visitas e não pode ser excluído. '
                    'Desative-o em vez de excluir.')
        messages.error(request, mensagem)
        return JsonResponse({'mensagem': mensagem}, status=409)

    messages.success(request, 'Usuário excluído com sucesso!')
    return JsonResponse({'mensagem': 'Usuário excluído com sucesso!'})