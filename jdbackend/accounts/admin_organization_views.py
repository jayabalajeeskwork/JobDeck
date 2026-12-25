
from django.db import transaction
from django.db.models import Q
from django.shortcuts import get_object_or_404

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status

from .models import User
from .admin_serializers import AdminUserSerializer


class AdminOrganizationManagementView(APIView):
    permission_classes = [IsAuthenticated]

    def is_admin(self, request):
        return request.user.role == "admin"

    def get_queryset(self):
        return User.objects.filter(
            role="organization"
        ).select_related("organization_profile").order_by("-date_joined")

    def get(self, request):
        if not self.is_admin(request):
            return Response(
                {"message": "Admin access required."},
                status=status.HTTP_403_FORBIDDEN,
            )

        organizations = self.get_queryset()

        search = request.query_params.get("search", "").strip()
        verification = request.query_params.get("verification", "").strip()

        if search:
            organizations = organizations.filter(
                Q(full_name__icontains=search)
                | Q(username__icontains=search)
                | Q(email__icontains=search)
                | Q(organization_profile__organization_name__icontains=search)
                | Q(organization_profile__organization_email__icontains=search)
            )

        if verification in ["pending", "verified", "rejected"]:
            organizations = organizations.filter(
                verification_status=verification
            )

        return Response({
            "count": organizations.count(),
            "organizations": AdminUserSerializer(
                organizations, many=True
            ).data,
        })

    def patch(self, request, user_id):
        if not self.is_admin(request):
            return Response(
                {"message": "Admin access required."},
                status=status.HTTP_403_FORBIDDEN,
            )

        organization = get_object_or_404(
            self.get_queryset(),
            id=user_id,
        )

        verification_status = request.data.get("verification_status")
        remarks = request.data.get("verification_remarks", None)

        if verification_status not in ["pending", "verified", "rejected"]:
            return Response(
                {
                    "message": (
                        "A valid verification status is required: "
                        "pending, verified or rejected."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        if remarks is not None and not isinstance(remarks, str):
            return Response(
                {"message": "Verification remarks must be text."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        with transaction.atomic():
            organization.verification_status = verification_status
            organization.save(update_fields=["verification_status"])

            profile = organization.organization_profile
            if remarks is not None:
                profile.verification_remarks = remarks.strip()
                profile.save(update_fields=["verification_remarks"])

        return Response({
            "message": "Organization verification updated successfully.",
            "organization": AdminUserSerializer(organization).data,
        })
