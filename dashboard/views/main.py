from functools import wraps

from django.contrib.auth.views import redirect_to_login
from django.contrib.messages import get_messages
from django.core.paginator import Paginator
from django.http import JsonResponse
from django.shortcuts import render

#Diz se a requisição veio do JavaScript(AJAX), olhando o cabeçalho X-Requested-With.
def eh_ajax(request):
    return request.headers.get('X-Requested-With') == 'XMLHttpRequest'

#Decorator que protege as views. Sem login, responde 401 em JSON (AJAX) ou redireciona para o login (acesso normal).
def painel_required(view):
    @wraps(view)
    #Função interna do decorator, que faz a checagem e depois chama a view original.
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
#Divide os resultados em páginas e devolve a indicada em ?pagina=.
def paginar(request, queryset, por_pagina=10):
    paginator = Paginator(queryset, por_pagina)
    return paginator.get_page(request.GET.get('pagina', 1))

#Devolve os filtros da URL sem pagina, para os botões de paginação não perderem a busca.
def query_sem_pagina(request):
    params = request.GET.copy()
    params.pop('pagina', None)
    texto = params.urlencode()
    return f'{texto}&' if texto else ''

# ---------- Páginas e mensagens ----------
#Abre a página principal do dashboard adm.
@painel_required
def index(request):
    return render(request, 'dashboard/index.html')

#Abre a tela de etiquetas.
@painel_required
def etiquetas(request):
    return render(request, 'dashboard/etiquetas.html')

#Devolve o HTML das mensagens de sucesso ou erro do Django.
@painel_required
def ajax_mensagens(request):
    return render(request, 'partials/_messages.html', {'messages': get_messages(request)})