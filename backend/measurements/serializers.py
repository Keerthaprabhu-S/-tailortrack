
import math

from rest_framework import serializers
from .models import DressType, Measurement


class DressTypeSerializer(serializers.ModelSerializer):

    class Meta:
        model = DressType
        fields = [
            "id",
            "name",
            "measurement_fields",
            "is_custom",
        ]

        read_only_fields = ["id", "is_custom"]

    def validate_name(self, value):

        value = value.strip()

        if not value:
            raise serializers.ValidationError(
                "Dress type name cannot be empty."
            )

        queryset = DressType.objects.filter(
            name__iexact=value
        )

        if self.instance:
            queryset = queryset.exclude(
                pk=self.instance.pk
            )

        if queryset.exists():
            raise serializers.ValidationError(
                "This dress type already exists."
            )

        return value

    def validate_measurement_fields(self, value):

        if not isinstance(value, list):
            raise serializers.ValidationError(
                "Measurement fields must be a list."
            )

        cleaned_fields = []
        seen = set()

        for field in value:

            if not isinstance(field, str):
                raise serializers.ValidationError(
                    "Field names must be text."
                )

            field = field.strip()

            if not field or len(field) > 100:
                raise serializers.ValidationError(
                    "Invalid measurement field name."
                )

            if field.casefold() in seen:
                raise serializers.ValidationError(
                    "Duplicate measurement field."
                )

            seen.add(field.casefold())
            cleaned_fields.append(field)

        return cleaned_fields


class MeasurementSerializer(serializers.ModelSerializer):

    customer_name = serializers.CharField(
        source="customer.name",
        read_only=True
    )

    customer_phone = serializers.CharField(
        source="customer.phone",
        read_only=True
    )

    dress_type_name = serializers.CharField(
        source="dress_type.name",
        read_only=True,
        default=None
    )

    class Meta:
        model = Measurement

        fields = [
            "id",
            "customer",
            "customer_name",
            "customer_phone",
            "dress_type",
            "dress_type_name",
            "profile_name",
            "values",
            "unit",
            "notes",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "created_at",
            "updated_at",
        ]

        extra_kwargs = {
            "dress_type": {
                "required": True,
                "allow_null": False,
            },
            "values": {
                "required": True,
            },
        }
    def to_representation(self, instance):

        data = super().to_representation(instance)

        if not data.get("values"):

            legacy_values = {
                "Chest": instance.chest,
                "Waist": instance.waist,
                "Shoulder": instance.shoulder,
                "Sleeve Length": instance.sleeve,
            }

            data["values"] = {
                name: float(value)
                for name, value in legacy_values.items()
                if value is not None
            }

        return data
    def validate_profile_name(self, value):

        value = value.strip()

        if not value:
            raise serializers.ValidationError(
                "Profile name cannot be empty."
            )

        return value

    def validate_values(self, value):

        if not isinstance(value, dict):
            raise serializers.ValidationError(
                "Measurements must be a JSON object."
            )

        if not value:
            raise serializers.ValidationError(
                "Enter at least one measurement."
            )

        cleaned_values = {}
        seen = set()

        for field, measurement in value.items():

            field = field.strip()

            if not field or len(field) > 100:
                raise serializers.ValidationError(
                    "Invalid measurement field name."
                )

            if field.casefold() in seen:
                raise serializers.ValidationError(
                    f"Duplicate field: {field}"
                )

            if isinstance(measurement, bool):
                raise serializers.ValidationError(
                    f"{field} must be a number."
                )

            try:
                measurement = float(measurement)

            except (ValueError, TypeError, OverflowError):
                raise serializers.ValidationError(
                    f"{field} must be a valid number."
                )

            if not math.isfinite(measurement):
                raise serializers.ValidationError(
                    f"{field} must be a finite number."
                )

            if measurement <= 0:
                raise serializers.ValidationError(
                    f"{field} must be greater than zero."
                )

            seen.add(field.casefold())
            cleaned_values[field] = measurement

        return cleaned_values

    def validate(self, attrs):

        dress_type = attrs.get(
            "dress_type",
            getattr(self.instance, "dress_type", None)
        )

        values = attrs.get(
            "values",
            getattr(self.instance, "values", {})
        )

        if dress_type is None:
            raise serializers.ValidationError({
                "dress_type": "Select a dress type."
            })

        if not values:
            raise serializers.ValidationError({
                "values": "Enter at least one measurement."
            })

        return attrs
