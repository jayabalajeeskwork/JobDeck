
from rest_framework import serializers
from .models import User, OrganizationProfile


class AdminOrganizationProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrganizationProfile
        fields = [
            "organization_name",
            "office_phone",
            "organization_email",
            "gst_registered",
            "gst_number",
            "address",
            "city",
            "state",
            "pincode",
            "owner_name",
            "owner_email",
            "verification_remarks",
        ]


class AdminUserSerializer(serializers.ModelSerializer):
    organization_profile = AdminOrganizationProfileSerializer(
        read_only=True
    )

    class Meta:
        model = User
        fields = [
            "id",
            "username",
            "full_name",
            "role",
            "email",
            "phone",
            "verification_status",
            "is_active",
            "date_joined",
            "organization_profile",
        ]
        read_only_fields = [
            "id",
            "username",
            "verification_status",
            "date_joined",
            "organization_profile",
        ]


class AdminUserUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = [
            "full_name",
            "email",
            "phone",
            "role",
            "is_active",
        ]

    def validate_role(self, value):
        if value not in ["individual", "organization"]:
            raise serializers.ValidationError(
                "Only individual and organization roles are allowed."
            )
        return value

    def validate_phone(self, value):
        if value and (
            len(value) != 10 or not value.isdigit()
        ):
            raise serializers.ValidationError(
                "Phone number must contain exactly 10 digits."
            )
        return value
