from django.contrib import messages
from django.contrib.auth.views import redirect_to_login
from django.shortcuts import redirect, render
from django.urls import reverse
from django.utils import timezone

from lem.forms import DuvidaForm
from lem.models import Card, Duvida, FAQ, HorarioFuncionamento

def index(request):
#timezone.localtime() e identifica o dia da semana (0 é segunda-feira).
    agora = timezone.localtime()
    hoje = agora.weekday()

    # Formulário de nova dúvida
    if request.method == "POST" and "enviar_duvida" in request.POST:

        if not request.user.is_authenticated:
            return redirect_to_login(request.get_full_path())

        form = DuvidaForm(request.POST)

        if form.is_valid():
            duvida = form.save(commit=False)
            duvida.usuario = request.user
            duvida.save()

            messages.success(
                request,
                "Pergunta enviada! Nossa equipe vai responder em breve."
            )

            return redirect(reverse("website:index") + "#duvidas")

        abrir_modal_duvida = True

    else:
        form = DuvidaForm()
        abrir_modal_duvida = False

    cadastrados = {
        h.dia_semana: h
        for h in HorarioFuncionamento.objects.all()
    }

    horarios = []
    aberto_agora = False

    for dia, _nome in HorarioFuncionamento.DIAS:
        h = cadastrados.get(dia) or HorarioFuncionamento(dia_semana=dia)

        h.eh_hoje = (dia == hoje)

        if h.eh_hoje and h.esta_aberto(agora.time()):
            aberto_agora = True

        horarios.append(h)

    context = {
        "card": Card.objects.all(),
        "faqs": FAQ.objects.filter(ativa=True).order_by("ordem", "id"),
        "horarios": horarios,
        "aberto_agora": aberto_agora,
        "tem_horarios": bool(cadastrados),

        # Dados do formulário do modal
        "form_duvida": form,
        "abrir_modal_duvida": abrir_modal_duvida,

        # Perguntas enviadas pelo usuário
        "minhas_duvidas": (
            Duvida.objects.filter(usuario=request.user)
            if request.user.is_authenticated
            else Duvida.objects.none()
        ),
    }

    return render(request, "website/index.html", context)