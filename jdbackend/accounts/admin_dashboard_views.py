
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from .models import User, OrganizationProfile


class AdminDashboardSummaryView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        # Only admin users can access this dashboard summary.
        if request.user.role != "admin":
            return Response(
                {"message": "Admin access required."},
                status=403,
            )

        individual_count = User.objects.filter(
            role="individual"
        ).count()

        organization_count = User.objects.filter(
            role="organization"
        ).count()

        total_users = individual_count + organization_count

        pending_organizations = User.objects.filter(
            role="organization",
            verification_status="pending",
        ).count()

        verified_organizations = User.objects.filter(
            role="organization",
            verification_status="verified",
        ).count()

        rejected_organizations = User.objects.filter(
            role="organization",
            verification_status="rejected",
        ).count()

        active_users = User.objects.filter(
            role__in=["individual", "organization"],
            is_active=True,
        ).count()

        inactive_users = User.objects.filter(
            role__in=["individual", "organization"],
            is_active=False,
        ).count()

        return Response({
            "total_users": total_users,
            "individuals": individual_count,
            "organizations": organization_count,
            "total_jobs": 0,
            "pending_verification": pending_organizations,
            "verified_organizations": verified_organizations,
            "rejected_organizations": rejected_organizations,
            "active_users": active_users,
            "inactive_users": inactive_users,
        })
