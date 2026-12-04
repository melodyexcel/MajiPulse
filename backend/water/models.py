
from django.db import models
from django.contrib.auth.models import User

class Neighbourhood(models.Model):

    name = models.CharField(max_length=100, unique=True)

    county = models.CharField(
        max_length=100,
        default="Mombasa"
    )

    description = models.TextField(blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name


class WaterReport(models.Model):

    AVAILABILITY_CHOICES = [
        ('available', 'Water Available'),
        ('unavailable', 'No Water'),
        ('intermittent', 'Intermittent Supply'),
    ]
    reporter = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='water_reports'
    )
    neighbourhood = models.ForeignKey(
        Neighbourhood,
        on_delete=models.CASCADE,
        related_name='reports'
    )

    availability = models.CharField(
        max_length=20,
        choices=AVAILABILITY_CHOICES
    )

    last_checked = models.DateTimeField()

    observation = models.TextField(blank=True)

    is_verified = models.BooleanField(default=False)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.neighbourhood.name} - {self.availability}"

    class Meta:
        ordering = ['-created_at']

class Vendor(models.Model):
    AVAILABILITY_CHOICES = [
        ('available', 'Available'),
        ('unavailable', 'Unavailable'),
        ('busy', 'Currently Busy'),
    ]

    name = models.CharField(max_length=150)
    phone_number = models.CharField(max_length=20)
    neighbourhood = models.ForeignKey(
        Neighbourhood,
        on_delete=models.CASCADE,
        related_name='vendors'
    )
    owner = models.OneToOneField(
		User,
		on_delete=models.CASCADE,
		related_name='vendor_profile',
		null=True,
		blank=True
	)
    description = models.TextField(blank=True)
    water_price = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        help_text="Price in KSh"
    )
    availability = models.CharField(
        max_length=20,
        choices=AVAILABILITY_CHOICES,
        default='available'
    )
    delivery_available = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name

    class Meta:
        ordering = ['name']
