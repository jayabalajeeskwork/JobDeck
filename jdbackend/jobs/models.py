
from django.conf import settings
from django.db import models
from django.utils import timezone


class JobCategory(models.Model):
    name = models.CharField(max_length=100, unique=True)
    description = models.TextField(blank=True, default="")
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["name"]
        verbose_name_plural = "Job Categories"

    def __str__(self):
        return self.name


class Job(models.Model):

    JOB_TYPE_CHOICES = [
        ("full-time", "Full Time"),
        ("part-time", "Part Time"),
        ("freelance", "Freelance"),
        ("contract", "Contract"),
        ("internship", "Internship"),
    ]

    VERIFICATION_CHOICES = [
        ("pending", "Pending"),
        ("verified", "Verified"),
        ("rejected", "Rejected"),
    ]

    posted_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="posted_jobs",
    )

    title = models.CharField(max_length=200)
    description = models.TextField(blank=True, default="")

    job_type = models.CharField(
        max_length=20,
        choices=JOB_TYPE_CHOICES,
        blank=True,
        default="",
    )

    categories = models.ManyToManyField(
        JobCategory,
        related_name="jobs",
    )

    skills = models.TextField(blank=True, default="")

    deadline = models.DateField()

    experience = models.CharField(
        max_length=100,
        blank=True,
        default="",
    )

    min_salary = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        null=True,
        blank=True,
    )

    max_salary = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        null=True,
        blank=True,
    )

    vacancies = models.PositiveIntegerField(
        null=True,
        blank=True,
    )

    # Job location
    location = models.TextField()
    city = models.CharField(max_length=100)
    state = models.CharField(max_length=100)
    pincode = models.CharField(max_length=10)

    # Contact details
    hr_name = models.CharField(
        max_length=150,
        blank=True,
        default="",
    )

    hr_email = models.EmailField(
        blank=True,
        default="",
    )

    hr_phone = models.CharField(
        max_length=10,
        blank=True,
        default="",
    )

    location_url = models.URLField(
        blank=True,
        default="",
    )

    website = models.URLField(
        blank=True,
        default="",
    )

    verification_status = models.CharField(
        max_length=20,
        choices=VERIFICATION_CHOICES,
        default="pending",
    )

    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return self.title

    @property
    def is_expired(self):
        return self.deadline < timezone.localdate()

class SavedJob(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="saved_jobs",
    )

    job = models.ForeignKey(
        Job,
        on_delete=models.CASCADE,
        related_name="saved_by_users",
    )

    saved_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-saved_at"]
        constraints = [
            models.UniqueConstraint(
                fields=["user", "job"],
                name="unique_saved_job_per_user",
            )
        ]

    def __str__(self):
        return f"{self.user.username} - {self.job.title}"
