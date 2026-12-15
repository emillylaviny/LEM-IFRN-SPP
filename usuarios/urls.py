from django.urls import include, path

from . import views

app_name = 'usuarios'

urlpatterns = [
    path('cadastro/', views.cadastro, name='cadastro'),
    path('login/',
         views.UsuarioLoginView.as_view(redirect_authenticated_user=True),
         name='login'),
    path('logout/', views.UsuarioLogoutView.as_view(), name='logout'),
    path('', include('django.contrib.auth.urls')),
]