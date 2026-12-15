from django.contrib.auth.decorators import login_required
from django.shortcuts import redirect

#Exige login e envia a equipe (is_staff) ao painel e os demais ao site. Hoje o login não passa por ela, pois vai direto ao painel adm.
@login_required
def redirecionar(request):
    if request.user.is_staff:
        return redirect('dashboard:index')
    return redirect('website:index')

#Exige login e redireciona para o site. É provisória, até existir o painel do usuário professor.
@login_required
def index(request):
    return redirect('website:index')