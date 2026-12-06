import os

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand

from water.models import Neighbourhood

NEIGHBOURHOODS = [
    'Nyali', 'Bamburi', 'Changamwe', 'Kisauni',
    'Likoni', 'Mvita', 'Jomvu', 'Shanzu',
]


class Command(BaseCommand):
    help = 'Create starting neighbourhoods and an admin user (safe to run repeatedly).'

    def handle(self, *args, **options):
        for name in NEIGHBOURHOODS:
            _, created = Neighbourhood.objects.get_or_create(name=name)
            if created:
                self.stdout.write(f'Created neighbourhood: {name}')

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
