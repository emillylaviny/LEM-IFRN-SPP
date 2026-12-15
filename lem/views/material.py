#MATERIAIS 

#materiais disponiveis
# def materiais_cadastrados(request):
#     materiais = Materiais.objects.filter(ativo=True)
#     paginator = Paginator(materiais, 10)  # Separa em páginas de 10 materiais
#     numero_da_pagina = request.GET.get('pagina')  # Pega o número da página da URL
#     numero_da_pagina = numero_da_pagina if numero_da_pagina else 1
#     materiais_paginados = paginator.get_page(numero_da_pagina)
#     range_elided = paginator.get_elided_page_range(numero_da_pagina, on_each_side=1, on_ends=1)

#     context = {
    #     "materiais": materiais_paginados,
    #     "range_elided": range_elided,
    # }
    # return render(request, "LEM/materiais_cadastrados.html", context)

#acesso a um material específico do acervo
# def material_informacoes(request, material_id):
#     context = {
#         "material": get_object_or_404(CadastroMateriais, id=material_id),
#     }
#     return render(request, "LEM/material_informacoes.html", context)
