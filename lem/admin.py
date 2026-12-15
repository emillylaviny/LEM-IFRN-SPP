from django.contrib import admin
from django.utils import timezone

from .models import (
    Card, LocalizacaoLab, Materiais, Emprestimo,
    Visita, Duvida, FAQ, HistoricoAlteracao, HorarioFuncionamento,
)

admin.site.register([Card, LocalizacaoLab, Materiais, Emprestimo, Visita, FAQ, HistoricoAlteracao])

@admin.register(HorarioFuncionamento)
class HorarioFuncionamentoAdmin(admin.ModelAdmin):
    list_display = ("dia", "horario", "fechado")

#Criam as colunas da lista de horários.
    @admin.display(description="Dia", ordering="dia_semana")
    def dia(self, obj):
        return obj.get_dia_semana_display()

    @admin.display(description="Horário")
    def horario(self, obj):
        return obj.texto_horario()

@admin.register(Duvida)
class DuvidaAdmin(admin.ModelAdmin):
    list_display = ("resumo", "autor", "status", "enviada_em")
    list_filter = ("status",)
    search_fields = ("pergunta", "usuario__first_name", "usuario__last_name", "usuario__email")
    readonly_fields = ("usuario", "pergunta", "enviada_em", "respondida_em")

#Mostra os primeiros 60 caracteres da dúvida.
    @admin.display(description="Pergunta")
    def resumo(self, obj):
        return obj.pergunta[:60] + ("..." if len(obj.pergunta) > 60 else "")

#Mostra o nome ou o e-mail de quem perguntou.
    @admin.display(description="Enviada por")
    def autor(self, obj):
        return obj.usuario.get_full_name() or obj.usuario.email

#Ao salvar uma dúvida, marca como respondida e registra a data.
    def save_model(self, request, obj, form, change):
        if obj.resposta and obj.status == "PENDENTE":
            obj.status = "RESPONDIDA"
        if obj.status in ("RESPONDIDA", "FAQ") and not obj.respondida_em:
            obj.respondida_em = timezone.now()
        super().save_model(request, obj, form, change)
