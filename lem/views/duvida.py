from django.contrib import messages
from django.contrib.messages import get_messages
from django.http import JsonResponse
from django.shortcuts import redirect, render
from django.urls import reverse
from django.views.decorators.http import require_POST

from lem.forms import DuvidaForm


def _eh_ajax(request):
    return request.headers.get("X-Requested-With") == "XMLHttpRequest"


@require_POST
def duvida_enviar(request):
    """Recebe a nova dúvida do modal do site.

    - via AJAX: 201 + JSON se deu certo; 400 + JSON com os erros
      se for inválido; 401 + JSON se o usuário não estiver logado;
    - sem AJAX (JavaScript desligado): volta para a seção de dúvidas, como antes.
    """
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


def ajax_mensagens(request):
    """Só o HTML das mensagens do Django, para o JS exibir depois de uma ação AJAX."""
    return render(request, "partials/_messages.html", {"messages": get_messages(request)})