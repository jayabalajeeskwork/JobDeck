
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from .models import JobCategory
from .serializers import JobCategorySerializer


class ActiveJobCategoryView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        categories = JobCategory.objects.filter(
            is_active=True
        ).order_by("name")

        serializer = JobCategorySerializer(
            categories,
            many=True,
        )

        return Response({
            "count": categories.count(),
            "categories": serializer.data,
        })
