from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def datos_protegidos(request):
    return Response({
        "mensaje": "¡Éxito! Estás viendo datos protegidos desde Oracle",
        "usuario": request.user.username,
        "proyecto": "Gestión de Reservas Hotel Real Andino"
    })