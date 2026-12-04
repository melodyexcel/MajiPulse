
from django.contrib import admin
from .models import Neighbourhood, WaterReport, Vendor



@admin.register(Neighbourhood)
class NeighbourhoodAdmin(admin.ModelAdmin):
    list_display = ('name', 'county', 'created_at')
    search_fields = ('name', 'county')


@admin.register(WaterReport)
class WaterReportAdmin(admin.ModelAdmin):
    list_display = (
        'neighbourhood',
        'availability',
        'last_checked',
        'is_verified',
        'created_at'
    )

    list_filter = (
        'availability',
        'is_verified',
        'neighbourhood'
    )

    search_fields = ('neighbourhood__name',)
@admin.register(Vendor)
class VendorAdmin(admin.ModelAdmin):
    list_display = (
        'name',
        'phone_number',
        'neighbourhood',
        'water_price',
        'availability',
        'delivery_available',
    )

    list_filter = ('availability', 'neighbourhood', 'delivery_available')
    search_fields = ('name', 'phone_number')
