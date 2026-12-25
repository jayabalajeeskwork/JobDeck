from django.shortcuts import get_object_or_404

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status

from .models import JobCategory
from .serializers import JobCategorySerializer


class AdminCategoryManagementView(APIView):
    permission_classes = [IsAuthenticated]

    def check_admin(self, request):
        return request.user.role == "admin"

    # GET: List all categories
    # POST: Create category
    def get(self, request):

        if not self.check_admin(request):
            return Response(
                {"message": "Admin access required."},
                status=status.HTTP_403_FORBIDDEN,
            )

        categories = JobCategory.objects.all()

        search = request.query_params.get("search", "").strip()
        category_status = request.query_params.get("status", "").strip()

        if search:
            categories = categories.filter(name__icontains=search)

        if category_status == "active":
            categories = categories.filter(is_active=True)

        elif category_status == "inactive":
            categories = categories.filter(is_active=False)

        serializer = JobCategorySerializer(categories, many=True)

        return Response({
            "message": "Categories retrieved successfully.",
            "count": categories.count(),
            "categories": serializer.data,
        })

    def post(self, request):

        if not self.check_admin(request):
            return Response(
                {"message": "Admin access required."},
                status=status.HTTP_403_FORBIDDEN,
            )

        serializer = JobCategorySerializer(data=request.data)

        if serializer.is_valid():
            serializer.save()

            return Response(
                {
                    "message": "Category created successfully.",
                    "category": serializer.data,
                },
                status=status.HTTP_201_CREATED,
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST,
        )


class AdminCategoryDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def check_admin(self, request):
        return request.user.role == "admin"

    def get_category(self, category_id):
        return get_object_or_404(
            JobCategory,
            id=category_id,
        )

    # GET: View category
    def get(self, request, category_id):

        if not self.check_admin(request):
            return Response(
                {"message": "Admin access required."},
                status=status.HTTP_403_FORBIDDEN,
            )

        category = self.get_category(category_id)

        return Response({
            "category": JobCategorySerializer(category).data
        })

    # PATCH: Edit category
    def patch(self, request, category_id):

        if not self.check_admin(request):
            return Response(
                {"message": "Admin access required."},
                status=status.HTTP_403_FORBIDDEN,
            )

        category = self.get_category(category_id)

        serializer = JobCategorySerializer(
            category,
            data=request.data,
            partial=True,
        )

        if serializer.is_valid():
            serializer.save()

            return Response({
                "message": "Category updated successfully.",
                "category": serializer.data,
            })

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST,
        )

    # DELETE: Soft deactivate category
    def delete(self, request, category_id):

        if not self.check_admin(request):
            return Response(
                {"message": "Admin access required."},
                status=status.HTTP_403_FORBIDDEN,
            )

        category = self.get_category(category_id)

        category.is_active = False
        category.save(update_fields=["is_active"])

        return Response({
            "message": "Category deactivated successfully."
        })