from django.contrib.auth.decorators import login_required
from django.shortcuts import redirect


@login_required
def redirecionar(request):
    """Para onde o usuário vai depois do login."""
    if request.user.is_staff:
        return redirect('dashboard:index')
    return redirect('website:index')


@login_required
def index(request):
    # Provisório: troque pelo painel do professor quando ele existir.
    return redirect('website:index')