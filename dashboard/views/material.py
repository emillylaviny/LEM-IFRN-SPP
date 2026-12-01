from django.contrib import messages
from django.contrib.auth.decorators import login_required
from django.core.paginator import Paginator
from django.shortcuts import get_object_or_404, redirect, render
from django.urls import reverse

from lem.forms import MaterialForm
from lem.models import Materiais


def _voltar_para_materiais():
    return redirect(reverse('dashboard:index') + '?pagina=materiais')


@login_required
@login_required
def materiais(request):
    lista_materiais = Materiais.objects.order_by('nome')
    paginator = Paginator(lista_materiais, 5)
    lista_materiais = paginator.get_page(request.GET.get('pagina', 1))
    return render(request, 'dashboard/materiais.html', {'materiais': lista_materiais})


@login_required
@login_required
def novo_material(request):
    if request.method == 'POST':
        form = MaterialForm(request.POST, request.FILES)
        if form.is_valid():
            form.save()
            messages.success(request, 'Material cadastrado com sucesso!')
            return _voltar_para_materiais()
        messages.error(request, 'Não foi possível cadastrar. Verifique os campos.')
    else:
        form = MaterialForm()

    return render(request, 'dashboard/form_material.html', {
        'form': form,
        'titulo': 'Cadastrar material',
        'botao': 'Salvar material',
        'modo': 'novo',
    })


@login_required
@login_required
def visualizar_material(request, material_id):
    material = get_object_or_404(
        Materiais.objects.select_related('localizacao'), id=material_id
    )
    return render(request, 'dashboard/visualizar_material.html', {'material': material})


@login_required
@login_required
def editar_material(request, material_id):
    material = get_object_or_404(Materiais, id=material_id)

    if request.method == 'POST':
        form = MaterialForm(request.POST, request.FILES, instance=material)
        if form.is_valid():
            form.save()
            messages.success(request, 'Material atualizado com sucesso!')
            return _voltar_para_materiais()
        messages.error(request, 'Não foi possível atualizar. Verifique os campos.')
    else:
        form = MaterialForm(instance=material)

    return render(request, 'dashboard/form_material.html', {
        'form': form,
        'material': material,
        'titulo': 'Editar material',
        'botao': 'Salvar alterações',
        'modo': 'editar',
    })


@login_required
@login_required
def remover_material(request, material_id):
    material = get_object_or_404(Materiais, id=material_id)
    if request.method == 'POST':
        material.delete()
        messages.success(request, 'Material excluído com sucesso!')
    return _voltar_para_materiais()