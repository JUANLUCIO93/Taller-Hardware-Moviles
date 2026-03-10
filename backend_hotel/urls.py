from django.contrib import admin
from django.urls import path
# Importamos las vistas de Simple JWT para generar los tokens
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)
# Importamos la vista que creamos en tu app para probar el GET
from autenticacion.views import datos_protegidos 

urlpatterns = [
    path('admin/', admin.site.urls),

    # 1. RUTA POST: Para obtener el token (La que ya te funcionó)
    path('api/login/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    
    # 2. RUTA POST: Para renovar el token cuando expire
    path('api/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),

    # 3. RUTA GET: La que usaremos para probar la seguridad con el Token
    path('datos-protegidos/', datos_protegidos, name='datos_protegidos'),
]