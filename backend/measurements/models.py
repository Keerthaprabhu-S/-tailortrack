
from django.db import models
from customers.models import Customer


class DressType(models.Model):

    name = models.CharField(
        max_length=100,
        unique=True
    )

    measurement_fields = models.JSONField(
        default=list,
        blank=True
    )

    is_custom = models.BooleanField(default=True)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name


class Measurement(models.Model):

    UNIT_CHOICES = [
        ("in", "Inches"),
        ("cm", "Centimetres"),
    ]

    customer = models.ForeignKey(
        Customer,
        on_delete=models.CASCADE
    )

    dress_type = models.ForeignKey(
        DressType,
        on_delete=models.PROTECT,
        null=True,
        blank=True
    )

    profile_name = models.CharField(
        max_length=100,
        default="Regular"
    )

    values = models.JSONField(
        default=dict,
        blank=True
    )

    unit = models.CharField(
        max_length=2,
        choices=UNIT_CHOICES,
        default="in"
    )

    notes = models.TextField(blank=True, default="")

    # Existing fields retained for data compatibility

    chest = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        null=True,
        blank=True
    )

    waist = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        null=True,
        blank=True
    )

    shoulder = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        null=True,
        blank=True
    )

    sleeve = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        null=True,
        blank=True
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    def __str__(self):
        return f"{self.customer.name} - {self.profile_name}"
