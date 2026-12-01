
from django.core.management.base import BaseCommand
from django.db import transaction
from measurements.models import DressType


class Command(BaseCommand):

    help = "Create predefined dress types"

    @transaction.atomic
    def handle(self, *args, **options):

        dress_types = {
            "Blouse": [
                "Bust",
                "Waist",
                "Shoulder",
                "Blouse Length",
                "Armhole",
                "Sleeve Length",
                "Front Neck Depth",
                "Back Neck Depth",
            ],

            "Churidar": [
                "Bust",
                "Waist",
                "Hip",
                "Shoulder",
                "Top Length",
                "Sleeve Length",
                "Bottom Length",
                "Thigh",
                "Ankle",
            ],

            "Shirt": [
                "Chest",
                "Waist",
                "Shoulder",
                "Shirt Length",
                "Sleeve Length",
                "Collar",
                "Cuff",
            ],

            "Trousers": [
                "Waist",
                "Hip",
                "Thigh",
                "Knee",
                "Inseam",
                "Trouser Length",
                "Bottom Width",
            ],

            "Kurti": [
                "Bust",
                "Waist",
                "Hip",
                "Shoulder",
                "Kurti Length",
                "Sleeve Length",
                "Armhole",
                "Neck Depth",
            ],

            "Frock": [
                "Bust",
                "Waist",
                "Shoulder",
                "Full Length",
                "Sleeve Length",
                "Armhole",
            ],
        }

        for name, fields in dress_types.items():

            dress_type, created = DressType.objects.get_or_create(
                name=name,
                defaults={
                    "measurement_fields": fields,
                    "is_custom": False,
                },
            )

            if created:
                self.stdout.write(
                    self.style.SUCCESS(f"Created: {name}")
                )
            else:
                self.stdout.write(
                    f"Already exists: {name}"
                )

        self.stdout.write(
            self.style.SUCCESS(
                "Dress types initialized successfully."
            )
        )
