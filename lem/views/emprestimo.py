# @login_required
# def emprestimo_solicitar(request):
#     if request.method == "POST":
#         form = EmprestimoForm(request.POST)
#         if form.is_valid():
#             emprestimo = form.save(commit=False)
#             emprestimo.professor = request.user
#             emprestimo.save()
#             messages.success(request, 'Empréstimo solicitado com sucesso!')
#             return redirect("meus_emprestimos")
#     else:
#         form = EmprestimoForm()

#     context = {
#         "form": form,
#     }
#     return render(request, "LEM/form_emprestimo.html", context)

# @login_required
# def meus_emprestimos(request):
#     context = {
#         "emprestimos": Emprestimo.objects.filter(professor=request.user).select_related("material"),
#     }
#     return render(request, "LEM/meus_emprestimos.html", context)
