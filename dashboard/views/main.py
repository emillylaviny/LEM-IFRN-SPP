from functools import wraps

from django.contrib.auth.views import redirect_to_login
from django.contrib.messages import get_messages
from django.core.paginator import Paginator
from django.http import JsonResponse
from django.shortcuts import render


# ---------- Controle de acesso ----------

def eh_ajax(request):
    return request.headers.get('X-Requested-With') == 'XMLHttpRequest'


def painel_required(view):
    """Protege as views do dashboard (exige apenas login).

    As views são chamadas pelo JavaScript (AJAX), então o decorator
    `login_required` não serve: ele responderia com um redirecionamento
    para a página de login, que o fetch seguiria em silêncio.

    - AJAX sem login   -> 401 com JSON (o JS avisa e manda para o login);
    - acesso normal (digitando a URL) -> comportamento padrão do Django.
    """
    @wraps(view)
    def _view(request, *args, **kwargs):
        if not request.user.is_authenticated:
            if eh_ajax(request):
                return JsonResponse(
                    {'mensagem': 'Sua sessão expirou. Faça login novamente.'},
                    status=401,
                )
            return redirect_to_login(request.get_full_path())

        return view(request, *args, **kwargs)

    return _view


# ---------- Paginação ----------

def paginar(request, queryset, por_pagina=10):
    """Pagina o queryset pelo parâmetro `pagina` da URL."""
    paginator = Paginator(queryset, por_pagina)
    return paginator.get_page(request.GET.get('pagina', 1))


def query_sem_pagina(request):
    """Filtros atuais da URL (sem `pagina`), prontos para montar os links de paginação.

    Ex.: 'q=abc&situacao=ativo&' (já termina com '&' quando não está vazio).
    """
    params = request.GET.copy()
    params.pop('pagina', None)
    texto = params.urlencode()
    return f'{texto}&' if texto else ''


# ---------- Páginas e mensagens ----------

@painel_required
def index(request):
    return render(request, 'dashboard/index.html')


@painel_required
def etiquetas(request):
    return render(request, 'dashboard/etiquetas.html')


@painel_required
def ajax_mensagens(request):
    """Devolve só o HTML das mensagens do Django (framework de messages).

    O JS chama esta view depois de cada requisição AJAX para mostrar
    as mensagens que a view criou com `messages.success(...)` etc.
    """
    return render(request, 'partials/_messages.html', {'messages': get_messages(request)})