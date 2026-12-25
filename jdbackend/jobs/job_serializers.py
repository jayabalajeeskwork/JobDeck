
from django.utils import timezone
from rest_framework import serializers

from .models import Job, JobCategory


class JobPostingSerializer(serializers.ModelSerializer):
    categories = serializers.PrimaryKeyRelatedField(
        many=True,
        queryset=JobCategory.objects.filter(is_active=True),
    )

    category_names = serializers.SerializerMethodField()

    posted_by_username = serializers.CharField(
        source="posted_by.username",
        read_only=True,
    )

    posted_by_name = serializers.CharField(
        source="posted_by.full_name",
        read_only=True,
    )

    is_expired = serializers.BooleanField(read_only=True)

    class Meta:
        model = Job
        fields = [
            "id",
            "posted_by",
            "posted_by_username",
            "posted_by_name",
            "title",
            "description",
            "job_type",
            "categories",
            "category_names",
            "skills",
            "deadline",
            "experience",
            "min_salary",
            "max_salary",
            "vacancies",
            "location",
            "city",
            "state",
            "pincode",
            "hr_name",
            "hr_email",
            "hr_phone",
            "location_url",
            "website",
            "verification_status",
            "is_active",
            "is_expired",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "posted_by",
            "posted_by_username",
            "posted_by_name",
            "category_names",
            "verification_status",
            "is_active",
            "is_expired",
            "created_at",
            "updated_at",
        ]

    def get_category_names(self, obj):
        return list(
            obj.categories.values_list("name", flat=True)
        )

    def validate_hr_phone(self, value):
        if value and (
            not value.isdigit() or len(value) != 10
        ):
            raise serializers.ValidationError(
                "HR phone number must contain exactly 10 digits."
            )
        return value

    def validate(self, attrs):
        request = self.context.get("request")
        user = request.user if request else None

        if not user or user.role not in [
            "individual",
            "organization",
        ]:
            raise serializers.ValidationError(
                "Only individual and organization accounts can manage jobs."
            )

        def get_value(field):
            if field in attrs:
                return attrs[field]

            if self.instance:
                if field == "categories":
                    return self.instance.categories.all()
                return getattr(self.instance, field, None)

            return None

        # Common required fields
        common_required = [
            "title",
            "deadline",
            "location",
            "city",
            "state",
            "pincode",
            "categories",
        ]

        for field in common_required:
            value = get_value(field)

            if value is None or value == "" or (
                field == "categories" and not value
            ):
                raise serializers.ValidationError({
                    field: "This field is required."
                })

        # Deadline validation
        deadline = get_value("deadline")

        if deadline and deadline < timezone.localdate():
            raise serializers.ValidationError({
                "deadline": "Deadline cannot be in the past."
            })

        # Salary validation
        min_salary = get_value("min_salary")
        max_salary = get_value("max_salary")

        if (
            min_salary is not None
            and max_salary is not None
            and min_salary > max_salary
        ):
            raise serializers.ValidationError({
                "max_salary": "Maximum salary cannot be less than minimum salary."
            })

        if min_salary is not None and min_salary < 0:
            raise serializers.ValidationError({
                "min_salary": "Salary cannot be negative."
            })

        if max_salary is not None and max_salary < 0:
            raise serializers.ValidationError({
                "max_salary": "Salary cannot be negative."
            })

        if (
            min_salary is None
            and max_salary is None
        ):
            if user.role == "organization":
                raise serializers.ValidationError({
                    "min_salary": "Please provide at least one salary value."
                })

        # Organization-specific required fields
        if user.role == "organization":
            organization_required = [
                "description",
                "job_type",
                "skills",
                "experience",
                "location",
                "city",
                "state",
                "pincode",
                "hr_name",
                "hr_email",
                "hr_phone",
                "location_url",
                "website",
            ]

            for field in organization_required:
                value = get_value(field)

                if value is None or (
                    isinstance(value, str) and not value.strip()
                ):
                    raise serializers.ValidationError({
                        field: "This field is required for organization job postings."
                    })

            if not get_value("categories"):
                raise serializers.ValidationError({
                    "categories": "Select at least one category."
                })

        return attrs
