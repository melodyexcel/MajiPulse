import json
import os
from decimal import Decimal
from pathlib import Path

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand

from water.models import Neighbourhood, Vendor

NEIGHBOURHOODS = [
    'Nyali', 'Bamburi', 'Changamwe', 'Kisauni',
    'Likoni', 'Mvita', 'Jomvu', 'Shanzu',
]

SEED_DIR = Path(__file__).resolve().parents[2] / 'seed'


class Command(BaseCommand):
    help = 'Create starting neighbourhoods, vendors and an admin user (safe to repeat).'

    def handle(self, *args, **options):
        self.seed_neighbourhoods()
        self.seed_vendors()
        self.seed_admin()

    def seed_neighbourhoods(self):
        for name in NEIGHBOURHOODS:
            _, created = Neighbourhood.objects.get_or_create(name=name)
            if created:
                self.stdout.write(f'Created neighbourhood: {name}')

    def seed_vendors(self):
        vendors_file = SEED_DIR / 'vendors.json'
        if not vendors_file.exists():
            self.stdout.write('No vendors.json found, skipping vendors.')
            return

        for item in json.loads(vendors_file.read_text()):
            neighbourhood = Neighbourhood.objects.filter(
                name=item['neighbourhood']
            ).first()
            if not neighbourhood:
                continue

            _, created = Vendor.objects.get_or_create(
                name=item['name'],
                neighbourhood=neighbourhood,
                defaults={
                    'phone_number': item['phone_number'],
                    'description': item.get('description', ''),
                    'water_price': Decimal(item['water_price']),
                    'availability': item.get('availability', 'available'),
                    'delivery_available': item.get('delivery_available', False),
                },
            )
            if created:
                self.stdout.write(f"Created vendor: {item['name']}")

    def seed_admin(self):
        username = os.environ.get('DJANGO_SUPERUSER_USERNAME')
        password = os.environ.get('DJANGO_SUPERUSER_PASSWORD')
        email = os.environ.get('DJANGO_SUPERUSER_EMAIL', '')

        if username and password:
            User = get_user_model()
            if not User.objects.filter(username=username).exists():
                User.objects.create_superuser(username, email, password)
                self.stdout.write(f'Created admin user: {username}')
        else:
            self.stdout.write('No admin variables set, skipping admin user.')
