from django.contrib.auth.models import User
from django.db import transaction 
from rest_framework import serializers
from .models import Neighbourhood, WaterReport, Vendor


class NeighbourhoodSerializer(serializers.ModelSerializer):

    class Meta:
        model = Neighbourhood
        fields = '__all__'


class WaterReportSerializer(serializers.ModelSerializer):

    neighbourhood_name = serializers.CharField(
        source='neighbourhood.name',
        read_only=True
    )

    class Meta:
        model = WaterReport

        fields = [
            'id',
            'neighbourhood',
            'neighbourhood_name',
            'availability',
            'last_checked',
            'observation',
            'is_verified',
            'created_at',
            'reporter',
        ]

        read_only_fields = [
            'id',
            'is_verified',
            'created_at',
            'reporter',
        ]
class VendorSerializer(serializers.ModelSerializer):
    neighbourhood_name = serializers.CharField(
        source='neighbourhood.name',
        read_only=True
    )

    class Meta:
        model = Vendor
        fields = [
            'id',
            'name',
            'phone_number',
            'neighbourhood',
            'neighbourhood_name',
            'description',
            'water_price',
            'availability',
            'delivery_available',
            'created_at',
        ]
class VendorRegistrationSerializer(serializers.Serializer):
    username = serializers.CharField(max_length=150)
    email = serializers.EmailField()
    password = serializers.CharField(
        write_only=True,
        min_length=8
    )

    name = serializers.CharField(max_length=150)
    phone_number = serializers.CharField(max_length=20)
    neighbourhood = serializers.PrimaryKeyRelatedField(
        queryset=Neighbourhood.objects.all()
    )
    description = serializers.CharField(
        required=False,
        allow_blank=True
    )
    water_price = serializers.DecimalField(
        max_digits=10,
        decimal_places=2
    )
    availability = serializers.ChoiceField(
        choices=Vendor.AVAILABILITY_CHOICES,
        default='available'
    )
    delivery_available = serializers.BooleanField(
        default=False
    )

    def validate_username(self, value):
        if User.objects.filter(username=value).exists():
            raise serializers.ValidationError(
                'This username is already taken.'
            )
        return value

    def validate_email(self, value):
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError(
                'An account with this email already exists.'
            )
        return value

    @transaction.atomic
    def create(self, validated_data):
        password = validated_data.pop('password')

        user = User.objects.create_user(
            username=validated_data.pop('username'),
            email=validated_data.pop('email'),
            password=password
        )

        vendor = Vendor.objects.create(
            owner=user,
            **validated_data
        )

        return vendor      

class VendorManageSerializer(serializers.ModelSerializer):
    neighbourhood_name = serializers.CharField(
        source='neighbourhood.name',
        read_only=True
    )

    class Meta:
        model = Vendor
        fields = [
            'id',
            'name',
            'phone_number',
            'neighbourhood',
            'neighbourhood_name',
            'description',
            'water_price',
            'availability',
            'delivery_available',
            'created_at',
        ]
        read_only_fields = ['id', 'created_at']

    class Meta:
        model = Vendor
        fields = '__all__'
