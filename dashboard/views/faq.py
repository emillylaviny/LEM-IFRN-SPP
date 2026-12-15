from django.contrib import messages
from django.db.models import Q
from django.http import JsonResponse
from django.shortcuts import get_object_or_404, render
from django.utils import timezone
from django.views.decorators.http import require_POST

from lem.forms import FAQForm
from lem.models import Duvida, FAQ

from .main import paginar, painel_required, query_sem_pagina

#Aplica busca, situação (publicada ou rascunho) e ordenação.
def _faqs_filtradas(request):
    faqs = FAQ.objects.all()

    busca = request.GET.get('q', '').strip()
    if busca:
        faqs = faqs.filter(Q(pergunta__icontains=busca) | Q(resposta__icontains=busca))

    situacao = request.GET.get('situacao')
    if situacao == 'publicada':
        faqs = faqs.filter(ativa=True)
    elif situacao == 'rascunho':
        faqs = faqs.filter(ativa=False)

    ordem = request.GET.get('ordem')
    if ordem == 'recentes':
        return faqs.order_by('-atualizada_em', '-id')
    if ordem == 'antigas':
        return faqs.order_by('atualizada_em', 'id')
    return faqs.order_by('ordem', 'id')

#Pagina o resultado de 5 em 5.
def _contexto_tabela(request):
    return {
        'faqs': paginar(request, _faqs_filtradas(request), 5),
        'query': query_sem_pagina(request),
    }

#Mostra a tela completa de perguntas frequentes.
@painel_required
def perguntasfaq(request):
    return render(request, 'dashboard/perguntasfaq.html', _contexto_tabela(request))

#Devolve só a tabela.
@painel_required
def ajax_tabela_faqs(request):
    return render(request, 'dashboard/perguntasfaq.html',
                  {**_contexto_tabela(request), 'parte': 'tabela'})

#Mostra o formulário e cria a pergunta.
@painel_required
def faq_cadastrar(request):
    if request.method == 'POST':
        form = FAQForm(request.POST)
        if form.is_valid():
            form.save()
            messages.success(request, 'Pergunta cadastrada com sucesso!')
            return JsonResponse({'mensagem': 'Pergunta cadastrada com sucesso!'}, status=201)
        messages.error(request, 'Não foi possível cadastrar. Verifique os campos.')
        status = 400  # o JS troca o corpo do modal pelo form com os erros
    else:
        form = FAQForm(initial={'ativa': True})
        status = 200
    return render(request, 'dashboard/perguntasfaq.html',
                  {'form': form, 'parte': 'form'}, status=status)

#Mostra uma pergunta no modal.
@painel_required
def faq_detalhar(request, id):
    faq = get_object_or_404(FAQ, id=id)
    return render(request, 'dashboard/perguntasfaq.html', {'faq': faq, 'parte': 'detalhar'})

#Carrega e atualiza uma pergunta.
@painel_required
def faq_editar(request, id):
    faq = get_object_or_404(FAQ, id=id)
    if request.method == 'POST':
        form = FAQForm(request.POST, instance=faq)
        if form.is_valid():
            form.save()
            messages.success(request, 'Pergunta atualizada com sucesso!')
            return JsonResponse({'mensagem': 'Pergunta atualizada com sucesso!'})
        messages.error(request, 'Não foi possível atualizar. Verifique os campos.')
        status = 400
    else:
        form = FAQForm(instance=faq)
        status = 200
    return render(request, 'dashboard/perguntasfaq.html',
                  {'form': form, 'faq': faq, 'parte': 'form'}, status=status)

#Pede confirmação e exclui.
@painel_required
def faq_excluir(request, id):
    faq = get_object_or_404(FAQ, id=id)
    if request.method == 'POST':
        faq.delete()
        messages.success(request, 'Pergunta excluída com sucesso!')
        return JsonResponse({'mensagem': 'Pergunta excluída com sucesso!'})
    return render(request, 'dashboard/perguntasfaq.html', {'faq': faq, 'parte': 'remover'})

#Só aceita POST. Publica como FAQ uma dúvida já respondida e marca a dúvida com o status FAQ.
@painel_required
@require_POST
def transformar_em_faq(request, duvida_id):
    duvida = get_object_or_404(Duvida, id=duvida_id)

    if not duvida.resposta.strip():
        messages.error(request, 'É necessário responder à dúvida antes de transformá-la em FAQ.')
        return JsonResponse({'mensagem': 'A dúvida ainda não foi respondida.'}, status=400)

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
    return JsonResponse({'mensagem': 'Pergunta adicionada às perguntas frequentes!'}, status=201)