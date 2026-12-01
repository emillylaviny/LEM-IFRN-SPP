from django.contrib import messages
from django.contrib.auth.decorators import login_required
from django.shortcuts import redirect
from django.urls import reverse

from lem.forms import DuvidaForm


@login_required
def duvida_enviar(request):
    if request.method != "POST":
        return redirect(reverse("website:index") + "#duvidas")

    form = DuvidaForm(request.POST)

    if form.is_valid():
        duvida = form.save(commit=False)
        duvida.usuario = request.user
        duvida.save()
        messages.success(
            request,
            "Pergunta enviada! Nossa equipe vai responder em breve."
        )
    else:
        messages.error(request, "Não foi possível enviar a pergunta. Confira o texto.")

    return redirect(reverse("website:index") + "#duvidas")