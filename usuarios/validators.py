import re 
from django import forms

#xige 6 caracteres, maiúscula, número e caractere especial.
def validar_regras_senha(senha):
    erros = []

    if len(senha) < 6:
        erros.append("A senha deve ter no mínimo 6 caracteres.")

    if not re.search(r'[A-Z]', senha):
        erros.append("A senha deve conter pelo menos uma letra maiúscula.")

    if not re.search(r'[^A-Za-z0-9]', senha):
        erros.append("A senha deve conter pelo menos um caractere especial.")

    if not re.search(r'\d', senha):
        erros.append("A senha deve conter pelo menos um número.")

    if erros:
        raise forms.ValidationError(erros)

#confere os dois dígitos verificadores e rejeita sequências repetidas. Espera o CPF só com números.
def cpf_valido(cpf):
    if len(cpf) != 11 or cpf == cpf[0] * 11:
        return False
    for i in (9, 10):
        soma = sum(int(cpf[n]) * (i + 1 - n) for n in range(i))
        digito = (soma * 10 % 11) % 10
        if digito != int(cpf[i]):
            return False
    return True