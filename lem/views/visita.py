#VISITAS 

# @login_required
# def visita_agendar(request):
#     if request.method == "POST":
#         form = VisitaForm(request.POST)
#         if form.is_valid():
#             visita = form.save(commit=False)
#             visita.professor = request.user
#             visita.save()
#             messages.success(request, 'Visita agendada com sucesso!')
#             return redirect("minhas_visitas")
#     else:
#         form = VisitaForm()

#     context = {
#         "form": form,
#     }
#     return render(request, "LEM/visita_agendar.html", context)

# @login_required
# def minhas_visitas(request):
#     context = {
#         "visitas": Visita.objects.filter(professor=request.user),
#     }
#     return render(request, "LEM/minhas_visitas.html", context)
