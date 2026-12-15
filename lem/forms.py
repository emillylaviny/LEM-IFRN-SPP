from django import forms

from .models import Duvida, FAQ, Materiais

#Cadastro e edição de materiais.
class MaterialForm(forms.ModelForm):
    class Meta:
        model = Materiais
        fields = [
            'nome',
            'codigo',
            'descricao',
            'orientacao_uso',
            'conceito_matematico',
            'nivel',
            'series',
            'quantidade',
            'quantidade_disponivel',
            'imagem',
            'localizacao',
            'ativo',
        ]

        widgets = {
            'nome': forms.TextInput(attrs={
                'class': 'form-control',
                'placeholder': 'Nome do material',
            }),
            'codigo': forms.TextInput(attrs={
                'class': 'form-control',
                'placeholder': 'Código do material',
            }),
            'descricao': forms.Textarea(attrs={
                'class': 'form-control',
                'rows': 3,
            }),
            'orientacao_uso': forms.Textarea(attrs={
                'class': 'form-control',
                'rows': 3,
            }),
            'conceito_matematico': forms.TextInput(attrs={
                'class': 'form-control',
            }),
            'nivel': forms.TextInput(attrs={
                'class': 'form-control',
            }),
            'series': forms.TextInput(attrs={
                'class': 'form-control',
            }),
        }

#Cadastro e edição de perguntas frequentes.
class FAQForm(forms.ModelForm):
    class Meta:
        model = FAQ
        fields = [
            "pergunta", 
            "resposta", 
            "ativa", 
            "ordem"
        ]

#Envio de dúvidas.
class DuvidaForm(forms.ModelForm):
    class Meta:
        model = Duvida
        fields = ["pergunta"]
        labels = {"pergunta": "Sua pergunta"}
        widgets = {
            "pergunta": forms.Textarea(attrs={
                "rows": 5,
                "class": "form-control dv-textarea",
                "placeholder": "Escreva aqui a sua dúvida...",
            }),
        }

#Exige que a dúvida tenha de 10 a 1000 caracteres.
    def clean_pergunta(self):
        pergunta = self.cleaned_data["pergunta"].strip()
        if len(pergunta) < 10:
            raise forms.ValidationError("Escreva a sua dúvida com pelo menos 10 caracteres.")
        if len(pergunta) > 1000:
            raise forms.ValidationError("A pergunta pode ter no máximo 1000 caracteres.")
        return pergunta
    
