from django.contrib import messages
from django.db.models import Q
from django.db.models.deletion import ProtectedError
from django.http import JsonResponse
from django.shortcuts import get_object_or_404, render

from usuarios.forms import InstituicaoForm
from usuarios.models import Instituicao

from .main import paginar, painel_required, query_sem_pagina

#Lista as instituições, busca por nome ou cidade, filtra ativas ou inativas e pagina.
def _contexto_tabela(request):
    escolas = Instituicao.objects.order_by('nome')

    busca = request.GET.get('q', '').strip()
    if busca:
        escolas = escolas.filter(Q(nome__icontains=busca) | Q(cidade_escola__icontains=busca))

    situacao = request.GET.get('situacao')
    if situacao == 'ativa':
        escolas = escolas.filter(ativa=True)
    elif situacao == 'inativa':
        escolas = escolas.filter(ativa=False)

    return {'escolas': paginar(request, escolas, 10), 'query': query_sem_pagina(request)}

#Mostra a tela completa.
@painel_required
def escolas(request):
    return render(request, 'dashboard/escolas.html', _contexto_tabela(request))

#Devolve só a tabela.
@painel_required
def ajax_tabela_escolas(request):
    return render(request, 'dashboard/escolas.html',
                  {**_contexto_tabela(request), 'parte': 'tabela'})

#Mostra o formulário e cria a instituição.
@painel_required
def escola_cadastrar(request):
    if request.method == 'POST':
        form = InstituicaoForm(request.POST)
        if form.is_valid():
            form.save()
            messages.success(request, 'Instituição cadastrada com sucesso!')
            return JsonResponse({'mensagem': 'Instituição cadastrada com sucesso!'}, status=201)
        messages.error(request, 'Não foi possível cadastrar a instituição. Verifique os campos.')
        status = 400
    else:
        form = InstituicaoForm(initial={'ativa': True})
        status = 200
    return render(request, 'dashboard/escolas.html',
                  {'form': form, 'parte': 'form'}, status=status)

#Mostra os dados e o total de usuários vinculados.
@painel_required
def escola_detalhar(request, id):
    escola = get_object_or_404(Instituicao, id=id)
    return render(request, 'dashboard/escolas.html', {
        'parte': 'detalhar',
        'escola': escola,
        'total_usuarios': escola.profissionais.count(),
    })

#Carrega e atualiza a instituição.
@painel_required
def escola_editar(request, id):
    escola = get_object_or_404(Instituicao, id=id)
    if request.method == 'POST':
        form = InstituicaoForm(request.POST, instance=escola)
        if form.is_valid():
            form.save()
            messages.success(request, 'Instituição atualizada com sucesso!')
            return JsonResponse({'mensagem': 'Instituição atualizada com sucesso!'})
        messages.error(request, 'Não foi possível atualizar a instituição. Verifique os campos.')
        status = 400
    else:
        form = InstituicaoForm(instance=escola)
        status = 200
    return render(request, 'dashboard/escolas.html',
                  {'form': form, 'escola': escola, 'parte': 'form'}, status=status)

#Pede confirmação e exclui, recusando (409) se houver vínculos.
@painel_required
def escola_excluir(request, id):
    escola = get_object_or_404(Instituicao, id=id)

    if request.method != 'POST':
        return render(request, 'dashboard/escolas.html', {
            'parte': 'remover',
            'escola': escola,
            'total_usuarios': escola.profissionais.count(),
        })

    if escola.profissionais.exists():
        mensagem = ('Esta instituição possui usuários vinculados e não pode ser excluída. '
                    'Desative-a em vez de excluir.')
        messages.error(request, mensagem)
        return JsonResponse({'mensagem': mensagem}, status=409)

    try:
        escola.delete()
    except ProtectedError:
        mensagem = 'Esta instituição possui registros vinculados e não pode ser excluída.'
        messages.error(request, mensagem)
        return JsonResponse({'mensagem': mensagem}, status=409)

    messages.success(request, 'Instituição excluída com sucesso!')
    return JsonResponse({'mensagem': 'Instituição excluída com sucesso!'})