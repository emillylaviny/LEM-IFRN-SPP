from django.contrib import messages
from django.contrib.auth.decorators import login_required
from django.core.paginator import Paginator
from django.shortcuts import get_object_or_404, redirect, render
from django.urls import reverse
from django.utils import timezone
from django.views.decorators.http import require_POST

from lem.forms import FAQForm
from lem.models import Duvida, FAQ


def _voltar_para_faq():
    return redirect(reverse('dashboard:index') + '?pagina=perguntas')


@login_required
@login_required
def perguntasfaq(request):
    lista_faqs = FAQ.objects.order_by('ordem', 'id')
    paginator = Paginator(lista_faqs, 5)
    faqs = paginator.get_page(request.GET.get('pagina', 1))
    return render(request, 'dashboard/perguntasfaq.html', {'faqs': faqs})


@login_required
@login_required
def faq_cadastrar(request):
    if request.method == 'POST':
        form = FAQForm(request.POST)
        if form.is_valid():
            form.save()
            messages.success(request, 'Pergunta cadastrada com sucesso!')
        else:
            messages.error(request, 'Não foi possível cadastrar. Verifique os campos.')
    return _voltar_para_faq()


@login_required
@login_required
def faq_editar(request, id):
    faq = get_object_or_404(FAQ, id=id)
    if request.method == 'POST':
        form = FAQForm(request.POST, instance=faq)
        if form.is_valid():
            form.save()
            messages.success(request, 'Pergunta atualizada com sucesso!')
        else:
            messages.error(request, 'Não foi possível atualizar. Verifique os campos.')
    return _voltar_para_faq()


@login_required
@login_required
def faq_excluir(request, id):
    faq = get_object_or_404(FAQ, id=id)
    if request.method == 'POST':
        faq.delete()
        messages.success(request, 'Pergunta excluída com sucesso!')
    return _voltar_para_faq()


@login_required
@login_required
@require_POST
def transformar_em_faq(request, duvida_id):
    duvida = get_object_or_404(Duvida, id=duvida_id)

    if not duvida.resposta.strip():
        messages.error(request, 'É necessário responder à dúvida antes de transformá-la em FAQ.')
        return _voltar_para_faq()

    FAQ.objects.update_or_create(
        duvida_origem=duvida,
        defaults={
            'pergunta': duvida.pergunta[:255],
            'resposta': duvida.resposta,
            'ativa': True,
            'ordem': duvida.ordem,
        },
    )

    duvida.status = 'FAQ'
    if not duvida.respondida_em:
        duvida.respondida_em = timezone.now()
    duvida.save()

    messages.success(request, 'Pergunta adicionada às perguntas frequentes!')
    return _voltar_para_faq()