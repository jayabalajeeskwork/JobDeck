from rest_framework import serializers
from .models import JobCategory


class JobCategorySerializer(serializers.ModelSerializer):

    class Meta:
        model = JobCategory
        fields = [
            "id",
            "name",
            "description",
            "is_active",
            "created_at",
        ]
        read_only_fields = ["id", "created_at"]

    def validate_name(self, value):
        value = value.strip()

        queryset = JobCategory.objects.filter(name__iexact=value)

        if self.instance:
            queryset = queryset.exclude(id=self.instance.id)

        if queryset.exists():
            raise serializers.ValidationError(
                "This category already exists."
            )

        return value