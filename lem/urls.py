from django.urls import path

from . import views

app_name = 'lem'

urlpatterns = [
    path('redirecionar/', views.redirecionar, name='redirecionar'),
    path('', views.index, name='index'),
    path('duvidas/nova/', views.duvida_enviar, name='duvida-enviar'),
    path('ajax-mensagens/', views.ajax_mensagens, name='ajax-mensagens'),
]