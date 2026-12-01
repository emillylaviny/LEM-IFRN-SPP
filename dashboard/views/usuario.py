from django.contrib import messages
from django.contrib.auth.decorators import login_required
from django.db.models.deletion import ProtectedError
from django.http import JsonResponse
from django.shortcuts import get_object_or_404, redirect, render
from django.urls import reverse
from django.views.decorators.http import require_POST

from usuarios.forms import UsuarioAdminForm
from usuarios.models import Instituicao, Usuario


@login_required
@login_required
def usuarios(request):
    lista_usuarios = Usuario.objects.prefetch_related(
        'vinculos_profissionais'
    ).order_by('nome_completo')
    return render(request, 'dashboard/usuarios.html', {'usuarios': lista_usuarios})


@login_required
@login_required
def usuario_cadastrar(request):
    escolas = Instituicao.objects.order_by('nome')

    if request.method == 'POST':
        form = UsuarioAdminForm(request.POST, request.FILES)
        if form.is_valid():
            form.save()
            messages.success(request, 'Usuário cadastrado com sucesso!')
            return redirect(reverse('dashboard:index') + '?pagina=usuarios')
    else:
        form = UsuarioAdminForm()

    return render(request, 'dashboard/form_usuario.html', {
        'form': form,
        'escolas': escolas,
    })


@login_required
@login_required
def usuario_visualizar(request, id):
    usuario = get_object_or_404(Usuario, id=id)
    return render(request, 'dashboard/visualizar_usuario.html', {'usuario': usuario})


@login_required
@login_required
@require_POST
def usuario_excluir(request, id):
    usuario = get_object_or_404(Usuario, id=id)

    if usuario == request.user:
        return JsonResponse(
            {'ok': False, 'mensagem': 'Você não pode excluir o próprio usuário.'},
            status=403,
        )

    try:
        usuario.delete()
    except ProtectedError:
        return JsonResponse(
            {'ok': False, 'mensagem': 'Este usuário possui empréstimos ou visitas e não pode ser excluído. Desative-o em vez de excluir.'},
            status=409,
        )

    return JsonResponse({'ok': True, 'mensagem': 'Usuário excluído com sucesso!'})