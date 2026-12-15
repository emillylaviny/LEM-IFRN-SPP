from django.contrib import messages
from django.db.models import Q
from django.http import JsonResponse
from django.shortcuts import get_object_or_404, render

from lem.forms import MaterialForm
from lem.models import LocalizacaoLab, Materiais

from .main import paginar, painel_required, query_sem_pagina

#Lista os materiais, busca por nome, código ou conceito, filtra por nível e localização e pagina.
def _contexto_tabela(request):
    materiais = Materiais.objects.select_related('localizacao').order_by('nome')

    busca = request.GET.get('q', '').strip()
    if busca:
        materiais = materiais.filter(
            Q(nome__icontains=busca)
            | Q(codigo__icontains=busca)
            | Q(conceito_matematico__icontains=busca)
        )

    nivel = request.GET.get('nivel')
    if nivel:
        materiais = materiais.filter(nivel=nivel)

    local = request.GET.get('local')
    if local and local.isdigit():
        materiais = materiais.filter(localizacao_id=int(local))

    return {'materiais': paginar(request, materiais, 10), 'query': query_sem_pagina(request)}

#Mostra a tela completa, incluindo as opções dos filtros.
@painel_required
def materiais(request):
    contexto = _contexto_tabela(request)
    contexto['niveis'] = (
        Materiais.objects.exclude(nivel='')
        .values_list('nivel', flat=True).distinct().order_by('nivel')
    )
    contexto['localizacoes'] = LocalizacaoLab.objects.order_by('nome')
    return render(request, 'dashboard/materiais.html', contexto)

#Devolve só a tabela.
@painel_required
def ajax_tabela_materiais(request):
    return render(request, 'dashboard/materiais.html',
                  {**_contexto_tabela(request), 'parte': 'tabela'})

#Monta o formulário, ajustando título e botão para cadastro ou edição.
def _form_material(request, form, material=None, status=200):
    return render(request, 'dashboard/form_material.html', {
        'form': form,
        'material': material,
        'titulo': 'Editar material' if material else 'Cadastrar material',
        'botao': 'Salvar alterações' if material else 'Cadastrar material',
    }, status=status)

#Mostra o formulário e cadastra o material, inclusive a imagem.
@painel_required
def novo_material(request):
    if request.method == 'POST':
        form = MaterialForm(request.POST, request.FILES)
        if form.is_valid():
            form.save()
            messages.success(request, 'Material cadastrado com sucesso!')
            return JsonResponse({'mensagem': 'Material cadastrado com sucesso!'}, status=201)
        messages.error(request, 'Não foi possível cadastrar. Verifique os campos.')
        return _form_material(request, form, status=400)

    return _form_material(request, MaterialForm())

#Carrega um material e salva as alterações.
@painel_required
def editar_material(request, material_id):
    material = get_object_or_404(Materiais, id=material_id)

    if request.method == 'POST':
        form = MaterialForm(request.POST, request.FILES, instance=material)
        if form.is_valid():
            form.save()
            messages.success(request, 'Material atualizado com sucesso!')
            return JsonResponse({'mensagem': 'Material atualizado com sucesso!'})
        messages.error(request, 'Não foi possível atualizar. Verifique os campos.')
        return _form_material(request, form, material, status=400)

    return _form_material(request, MaterialForm(instance=material), material)

#Mostra os detalhes no modal.
@painel_required
def visualizar_material(request, material_id):
    material = get_object_or_404(
        Materiais.objects.select_related('localizacao'), id=material_id
    )
    return render(request, 'dashboard/materiais.html', {'material': material, 'parte': 'detalhar'})

#Pede confirmação e, no POST, exclui.
@painel_required
def remover_material(request, material_id):
    material = get_object_or_404(Materiais, id=material_id)

    if request.method == 'POST':
        material.delete()
        messages.success(request, 'Material excluído com sucesso!')
        return JsonResponse({'mensagem': 'Material excluído com sucesso!'})

    return render(request, 'dashboard/materiais.html', {'material': material, 'parte': 'remover'})