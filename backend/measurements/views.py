
from rest_framework import viewsets, mixins, filters
from rest_framework.permissions import IsAuthenticated

from .models import DressType, Measurement
from .serializers import (
    DressTypeSerializer,
    MeasurementSerializer,
)


class DressTypeViewSet(
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    mixins.CreateModelMixin,
    viewsets.GenericViewSet
):

    queryset = DressType.objects.all().order_by("name")

    serializer_class = DressTypeSerializer

    permission_classes = [IsAuthenticated]

    filter_backends = [filters.SearchFilter]

    search_fields = ["name"]


class MeasurementViewSet(viewsets.ModelViewSet):

    serializer_class = MeasurementSerializer

    permission_classes = [IsAuthenticated]

    filter_backends = [
        filters.SearchFilter,
        filters.OrderingFilter,
    ]

    search_fields = [
        "customer__name",
        "customer__phone",
        "dress_type__name",
        "profile_name",
    ]

    ordering_fields = [
        "created_at",
        "updated_at",
        "customer__name",
    ]

    ordering = ["-updated_at"]

    def get_queryset(self):

        queryset = Measurement.objects.select_related(
            "customer",
            "dress_type"
        ).all()

        customer_id = self.request.query_params.get(
            "customer"
        )

        dress_type_id = self.request.query_params.get(
            "dress_type"
        )

        if customer_id:
            if not customer_id.isdecimal():
                return queryset.none()

            queryset = queryset.filter(
                customer_id=customer_id
            )

        if dress_type_id:
            if not dress_type_id.isdecimal():
                return queryset.none()

            queryset = queryset.filter(
                dress_type_id=dress_type_id
            )

        return queryset
