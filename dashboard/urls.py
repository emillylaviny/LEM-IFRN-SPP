from django.urls import path

from . import views

app_name = 'dashboard'

urlpatterns = [
    path('', views.index, name='index'),
    path('ajax-mensagens/', views.ajax_mensagens, name='ajax-mensagens'),

    path('perguntasfaq/', views.perguntasfaq, name='faqs'),
    path('perguntasfaq/ajax-tabela/', views.ajax_tabela_faqs, name='ajax-tabela-faqs'),
    path('faq/cadastrar/', views.faq_cadastrar, name='faq-criar'),
    path('faq/<int:id>/', views.faq_detalhar, name='faq-detalhar'),
    path('faq/<int:id>/editar/', views.faq_editar, name='faq-editar'),
    path('faq/<int:id>/excluir/', views.faq_excluir, name='faq-remover'),
    path('duvidas/<int:duvida_id>/transformar-em-faq/', views.transformar_em_faq, name='duvida-transformar-em-faq'),

    path('materiais/', views.materiais, name='materiais'),
    path('materiais/ajax-tabela/', views.ajax_tabela_materiais, name='ajax-tabela-materiais'),
    path('materiais/novo/', views.novo_material, name='material-criar'),
    path('materiais/<int:material_id>/visualizar/', views.visualizar_material, name='material-detalhar'),
    path('materiais/<int:material_id>/editar/', views.editar_material, name='material-editar'),
    path('materiais/<int:material_id>/remover/', views.remover_material, name='material-remover'),

    path('usuarios/', views.usuarios, name='usuarios'),
    path('usuarios/ajax-tabela/', views.ajax_tabela_usuarios, name='ajax-tabela-usuarios'),
    path('usuarios/novo/', views.usuario_cadastrar, name='usuario-criar'),
    path('usuarios/formulario/', views.usuario_cadastrar, name='usuario-formulario'),
    path('usuarios/visualizar/<int:id>/', views.usuario_visualizar, name='usuario-detalhar'),
    path('usuarios/excluir/<int:id>/', views.usuario_excluir, name='usuario-remover'),

    path('etiquetas/', views.etiquetas, name='etiquetas'),

    path('escolas/', views.escolas, name='escolas'),
    path('escolas/ajax-tabela/', views.ajax_tabela_escolas, name='ajax-tabela-escolas'),
    path('escolas/novo/', views.escola_cadastrar, name='escola-criar'),
    path('escolas/<int:id>/', views.escola_detalhar, name='escola-detalhar'),
    path('escolas/editar/<int:id>/', views.escola_editar, name='escola-editar'),
    path('escolas/excluir/<int:id>/', views.escola_excluir, name='escola-remover'),
]