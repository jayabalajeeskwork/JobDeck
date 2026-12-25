
from django.db import transaction
from rest_framework import serializers
from .models import User, OrganizationProfile


class IndividualRegisterSerializer(serializers.ModelSerializer):

    password = serializers.CharField(
        write_only=True,
        trim_whitespace=False
    )

    class Meta:
        model = User
        fields = [
            "full_name",
            "username",
            "phone",
            "email",
            "password",
        ]

    def validate_username(self, value):
        if User.objects.filter(username__iexact=value).exists():
            raise serializers.ValidationError(
                "This username is already taken."
            )
        return value

    def create(self, validated_data):
        password = validated_data.pop("password")

        user = User(
            **validated_data,
            role="individual",
            verification_status="pending"
        )

        user.set_password(password)
        user.save()

        return user


class OrganizationRegisterSerializer(serializers.Serializer):

    username = serializers.CharField(max_length=150)
    password = serializers.CharField(
        write_only=True,
        trim_whitespace=False
    )

    organization_name = serializers.CharField(max_length=200)
    office_phone = serializers.CharField(max_length=15)
    organization_email = serializers.EmailField()

    gst_registered = serializers.BooleanField(default=False)
    gst_number = serializers.CharField(
        required=False,
        allow_blank=True
    )

    address = serializers.CharField()
    city = serializers.CharField(max_length=100)
    state = serializers.CharField(max_length=100)
    pincode = serializers.CharField(max_length=10)

    owner_name = serializers.CharField(max_length=150)
    owner_email = serializers.EmailField()

    def validate_username(self, value):
        if User.objects.filter(username__iexact=value).exists():
            raise serializers.ValidationError(
                "This username is already taken."
            )
        return value

    def validate(self, attrs):
        if attrs.get("gst_registered") and not attrs.get("gst_number"):
            raise serializers.ValidationError({
                "gst_number": "GST number is required for GST-registered organizations."
            })

        if attrs.get("gst_number") and not attrs.get("gst_registered"):
            raise serializers.ValidationError({
                "gst_number": "Select GST registered to provide a GST number."
            })

        return attrs

    @transaction.atomic
    def create(self, validated_data):

        password = validated_data.pop("password")

        organization_data = {
            "organization_name": validated_data.pop("organization_name"),
            "office_phone": validated_data.pop("office_phone"),
            "organization_email": validated_data.pop("organization_email"),
            "gst_registered": validated_data.pop("gst_registered"),
            "gst_number": validated_data.pop("gst_number", ""),
            "address": validated_data.pop("address"),
            "city": validated_data.pop("city"),
            "state": validated_data.pop("state"),
            "pincode": validated_data.pop("pincode"),
            "owner_name": validated_data.pop("owner_name"),
            "owner_email": validated_data.pop("owner_email"),
        }

        user = User(
            username=validated_data["username"],
            full_name=organization_data["owner_name"],
            email=organization_data["organization_email"],
            phone=organization_data["office_phone"],
            role="organization",
            verification_status="pending"
        )

        user.set_password(password)
        user.save()

        OrganizationProfile.objects.create(
            user=user,
            **organization_data
        )

        return user


class UserProfileSerializer(serializers.ModelSerializer):

    organization_profile = serializers.SerializerMethodField()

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
            "organization_profile",
        ]
        read_only_fields = [
            "id",
            "username",
            "role",
            "verification_status",
            "is_active",
        ]

    def get_organization_profile(self, obj):

        if obj.role != "organization":
            return None

        try:
            profile = obj.organization_profile

            return {
                "organization_name": profile.organization_name,
                "office_phone": profile.office_phone,
                "organization_email": profile.organization_email,
                "gst_registered": profile.gst_registered,
                "gst_number": profile.gst_number,
                "address": profile.address,
                "city": profile.city,
                "state": profile.state,
                "pincode": profile.pincode,
                "owner_name": profile.owner_name,
                "owner_email": profile.owner_email,
            }

        except OrganizationProfile.DoesNotExist:
            return None
