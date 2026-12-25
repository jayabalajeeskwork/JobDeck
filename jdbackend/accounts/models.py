
from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):

    ROLE_CHOICES = [
        ("admin", "Admin"),
        ("individual", "Individual"),
        ("organization", "Organization"),
    ]

    VERIFICATION_CHOICES = [
        ("pending", "Pending"),
        ("verified", "Verified"),
        ("rejected", "Rejected"),
    ]

    full_name = models.CharField(
        max_length=150
    )

    role = models.CharField(
        max_length=20,
        choices=ROLE_CHOICES,
        default="individual"
    )

    phone = models.CharField(
        max_length=15,
        blank=True,
        default=""
    )

    verification_status = models.CharField(
        max_length=20,
        choices=VERIFICATION_CHOICES,
        default="pending"
    )

    def __str__(self):
        return f"{self.username} - {self.role}"


class OrganizationProfile(models.Model):

    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name="organization_profile"
    )

    organization_name = models.CharField(
        max_length=200
    )

    office_phone = models.CharField(
        max_length=15
    )

    organization_email = models.EmailField()

    gst_registered = models.BooleanField(
        default=False
    )

    gst_number = models.CharField(
        max_length=20,
        blank=True,
        default=""
    )

    address = models.TextField()

    city = models.CharField(
        max_length=100
    )

    state = models.CharField(
        max_length=100
    )

    pincode = models.CharField(
        max_length=10
    )

    owner_name = models.CharField(
        max_length=150
    )

    owner_email = models.EmailField()

    verification_remarks = models.TextField(
        blank=True,
        default=""
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    def __str__(self):
        return self.organization_name
