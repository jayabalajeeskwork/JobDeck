
from django.db.models import Q
from django.shortcuts import get_object_or_404

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated

from .models import User
from .admin_serializers import (
    AdminUserSerializer,
    AdminUserUpdateSerializer,
)


# ==========================================
# ADMIN USER MANAGEMENT
# ==========================================

class AdminUserManagementView(APIView):
    permission_classes = [IsAuthenticated]

    def check_admin(self, request):
        return request.user.role == "admin"

    def get(self, request):
        if not self.check_admin(request):
            return Response(
                {"message": "Admin access required."},
                status=status.HTTP_403_FORBIDDEN,
            )

        users = User.objects.exclude(
            role="admin"
        ).order_by("-date_joined")

        search = request.query_params.get(
            "search", ""
        ).strip()

        role = request.query_params.get(
            "role", ""
        ).strip()

        account_status = request.query_params.get(
            "status", ""
        ).strip()

        if search:
            users = users.filter(
                Q(full_name__icontains=search)
                | Q(username__icontains=search)
                | Q(email__icontains=search)
                | Q(phone__icontains=search)
            )

        if role in ["individual", "organization"]:
            users = users.filter(role=role)

        if account_status == "active":
            users = users.filter(is_active=True)

        elif account_status == "inactive":
            users = users.filter(is_active=False)

        elif account_status == "pending":
            users = users.filter(
                verification_status="pending"
            )

        elif account_status == "verified":
            users = users.filter(
                verification_status="verified"
            )

        elif account_status == "rejected":
            users = users.filter(
                verification_status="rejected"
            )

        serializer = AdminUserSerializer(
            users,
            many=True,
        )

        return Response({
            "message": "Users retrieved successfully.",
            "count": users.count(),
            "users": serializer.data,
        })


# ==========================================
# ADMIN USER DETAIL
# ==========================================

class AdminUserDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def check_admin(self, request):
        return request.user.role == "admin"

    def get_user(self, user_id):
        return get_object_or_404(
            User.objects.exclude(role="admin"),
            id=user_id,
        )

    def get(self, request, user_id):
        if not self.check_admin(request):
            return Response(
                {"message": "Admin access required."},
                status=status.HTTP_403_FORBIDDEN,
            )

        user = self.get_user(user_id)

        return Response({
            "user": AdminUserSerializer(user).data
        })

    def patch(self, request, user_id):
        if not self.check_admin(request):
            return Response(
                {"message": "Admin access required."},
                status=status.HTTP_403_FORBIDDEN,
            )

        user = self.get_user(user_id)

        serializer = AdminUserUpdateSerializer(
            user,
            data=request.data,
            partial=True,
        )

        if serializer.is_valid():
            serializer.save()

            return Response({
                "message": "User updated successfully.",
                "user": AdminUserSerializer(user).data,
            })

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST,
        )


# ==========================================
# ADMIN DASHBOARD SUMMARY
# ==========================================

class AdminDashboardSummaryView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.role != "admin":
            return Response(
                {"message": "Admin access required."},
                status=status.HTTP_403_FORBIDDEN,
            )

        # Exclude admin accounts from user statistics
        all_users = User.objects.exclude(
            role="admin"
        )

        organizations = User.objects.filter(
            role="organization"
        )

        individuals = User.objects.filter(
            role="individual"
        )

        # Dashboard statistics
        return Response({

            # User statistics
            "total_users": all_users.count(),
            "individuals": individuals.count(),
            "organizations": organizations.count(),

            # Job statistics
            # Will connect to Job model after job API implementation
            "total_jobs": 0,

            # Organization verification statistics
            "pending_verification": organizations.filter(
                verification_status="pending"
            ).count(),

            "verified_organizations": organizations.filter(
                verification_status="verified"
            ).count(),

            "rejected_organizations": organizations.filter(
                verification_status="rejected"
            ).count(),

            # Account statistics
            "active_users": all_users.filter(
                is_active=True
            ).count(),

            "inactive_users": all_users.filter(
                is_active=False
            ).count(),
        })
