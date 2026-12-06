import json
from pathlib import Path

from django.core.management.base import BaseCommand

from water.models import Vendor


class Command(BaseCommand):
    help = 'Export vendors to water/seed/vendors.json'

    def handle(self, *args, **options):
        data = [
            {
                'name': v.name,
                'phone_number': v.phone_number,
                'neighbourhood': v.neighbourhood.name,
                'description': v.description,
                'water_price': str(v.water_price),
                'availability': v.availability,
                'delivery_available': v.delivery_available,
            }
            for v in Vendor.objects.select_related('neighbourhood')
        ]
        path = Path(__file__).resolve().parents[2] / 'seed' / 'vendors.json'
        path.parent.mkdir(exist_ok=True)
        path.write_text(json.dumps(data, indent=2))
        self.stdout.write(f'Exported {len(data)} vendors to {path}')
