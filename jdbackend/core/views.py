from rest_framework.decorators import api_view
from rest_framework.response import Response


@api_view(["GET"])
def health_check(request):

    return Response({
        "message": "JobDeck API is running successfully",
        "project": "JobDeck",
        "status": "success"
    })