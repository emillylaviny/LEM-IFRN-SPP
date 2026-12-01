from django.contrib import admin

from .models import Instituicao, Usuario

admin.site.register([Usuario, Instituicao])