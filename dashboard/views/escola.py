from django.contrib import messages
from django.contrib.auth.decorators import login_required
from django.db.models.deletion import ProtectedError
from django.http import JsonResponse
from django.shortcuts import get_object_or_404, redirect, render

from usuarios.forms import InstituicaoForm
from usuarios.models import Instituicao


@login_required
@login_required
def escolas(request):
    lista_escolas = Instituicao.objects.order_by('nome')
    return render(request, 'dashboard/escolas.html', {'escolas': lista_escolas})


@login_required
@login_required
def escola_cadastrar(request):
    if request.method == 'POST':
        form = InstituicaoForm(request.POST)
        if form.is_valid():
            form.save()
            messages.success(request, 'Instituição cadastrada com sucesso!')
        else:
            messages.error(request, 'Não foi possível cadastrar a instituição. Verifique os campos.')
    return redirect('dashboard:escolas')


@login_required
@login_required
def escola_editar(request, id):
    escola = get_object_or_404(Instituicao, id=id)
    if request.method == 'POST':
        form = InstituicaoForm(request.POST, instance=escola)
        if form.is_valid():
            form.save()
            messages.success(request, 'Instituição atualizada com sucesso!')
        else:
            messages.error(request, 'Não foi possível atualizar a instituição. Verifique os campos.')
    return redirect('dashboard:escolas')


@login_required
@login_required
def escola_excluir(request, id):
    if request.method != 'POST':
        return JsonResponse({'ok': False, 'mensagem': 'Método não permitido.'}, status=405)

    escola = get_object_or_404(Instituicao, id=id)

    if escola.profissionais.exists():
        messages.error(
            request,
            'Esta instituição possui usuários vinculados e não pode ser excluída. Desative-a em vez de excluir.',
        )
        return redirect('dashboard:escolas')

    try:
        escola.delete()
        messages.success(request, 'Instituição excluída com sucesso!')
    except ProtectedError:
        messages.error(request, 'Esta instituição possui registros vinculados e não pode ser excluída.')

    return redirect('dashboard:escolas')