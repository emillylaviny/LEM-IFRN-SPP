from django.contrib import messages
from django.contrib.messages import get_messages
from django.http import JsonResponse
from django.shortcuts import redirect, render
from django.urls import reverse
from django.views.decorators.http import require_POST

from lem.forms import DuvidaForm

#Diz se a requisição veio do JavaScript.
def _eh_ajax(request):
    return request.headers.get("X-Requested-With") == "XMLHttpRequest"

#Só aceita POST. Valida e salva a dúvida do usuário logado. Responde 201 se der certo, 400 se o texto for inválido e 401 sem login (no AJAX). Sem JavaScript, redireciona.
@require_POST
def duvida_enviar(request):
    if not request.user.is_authenticated:
        if _eh_ajax(request):
            return JsonResponse(
                {"mensagem": "Faça login para enviar uma pergunta.",
                 "login_url": reverse("usuarios:login") + "?next=" + reverse("website:index") + "%23duvidas"},
                status=401,
            )
        return redirect(reverse("usuarios:login") + "?next=" + reverse("website:index"))

    form = DuvidaForm(request.POST)

    if form.is_valid():
        duvida = form.save(commit=False)
        duvida.usuario = request.user
        duvida.save()
        mensagem = "Pergunta enviada! Nossa equipe vai responder em breve."
        messages.success(request, mensagem)
        if _eh_ajax(request):
            return JsonResponse({"mensagem": mensagem}, status=201)
        return redirect(reverse("website:index") + "#duvidas")

    if _eh_ajax(request):
        erros = [erro for lista in form.errors.values() for erro in lista]
        return JsonResponse({"erros": erros}, status=400)

    messages.error(request, "Não foi possível enviar a pergunta. Confira o texto.")
    return redirect(reverse("website:index") + "#duvidas")

#Devolve o HTML das mensagens do Django.
def ajax_mensagens(request):
    return render(request, "partials/_messages.html", {"messages": get_messages(request)})