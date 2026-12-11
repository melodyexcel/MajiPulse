from datetime import timedelta
from django.db.models import Count, Q
from django.db.models.functions import TruncDate
from django.utils import timezone
from django.shortcuts import get_object_or_404
from rest_framework.views import APIView
from rest_framework.response import Response
from .services.confidence import calculate_confidence
from rest_framework import generics
from rest_framework.permissions import AllowAny, IsAuthenticated
from .models import Neighbourhood, WaterReport, Vendor
from rest_framework.permissions import AllowAny
from rest_framework import status
from .serializers import (
    NeighbourhoodSerializer,
    WaterReportSerializer,
    VendorSerializer,
    VendorRegistrationSerializer,
    VendorManageSerializer,
)
from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from rest_framework.authtoken.views import ObtainAuthToken
from rest_framework.authtoken.models import Token
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle
from rest_framework.views import APIView


class RegisterRateThrottle(AnonRateThrottle):
    scope = 'register'


class RegisterView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []
    throttle_classes = [RegisterRateThrottle]

    def post(self, request):
        username = (request.data.get('username') or '').strip()
        email = (request.data.get('email') or '').strip()
        password = request.data.get('password') or ''

        if len(username) < 3:
            return Response({'error': 'Username must be at least 3 characters.'}, status=400)

        if User.objects.filter(username__iexact=username).exists():
            return Response({'error': 'That username is already taken.'}, status=400)

        try:
            validate_password(password)
        except ValidationError as e:
            return Response({'error': ' '.join(e.messages)}, status=400)

        user = User.objects.create_user(username=username, email=email, password=password)
        token, _ = Token.objects.get_or_create(user=user)
        return Response({'token': token.key}, status=201)

class NeighbourhoodListView(generics.ListAPIView):

    queryset = Neighbourhood.objects.all()

    serializer_class = NeighbourhoodSerializer


class WaterReportListCreateView(
    generics.ListCreateAPIView
):
    def get_permissions(self):
        if self.request.method == 'POST':
            return [IsAuthenticated()]

        return [AllowAny()]

    def perform_create(self, serializer):
        serializer.save(reporter=self.request.user)
    serializer_class = WaterReportSerializer

    def get_queryset(self):

        queryset = WaterReport.objects.select_related(
            'neighbourhood'
        ).all()

        neighbourhood_id = self.request.query_params.get(
            'neighbourhood'
        )

        if neighbourhood_id:
            queryset = queryset.filter(
                neighbourhood_id=neighbourhood_id
            )

        return queryset

class NeighbourhoodIntelligenceView(APIView):

    def get(self, request):
        neighbourhoods = Neighbourhood.objects.all()

        results = []

        for neighbourhood in neighbourhoods:
            intelligence = calculate_confidence(neighbourhood)

            results.append({
                'id': neighbourhood.id,
                'name': neighbourhood.name,
                'county': neighbourhood.county,
                **intelligence,
            })

        return Response(results)
 

class WaterAlertsView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        neighbourhoods = Neighbourhood.objects.all()
        alerts = []

        for neighbourhood in neighbourhoods:
            intelligence = calculate_confidence(neighbourhood)

            score = intelligence['confidence_score']
            water_status = intelligence['status']
            report_count = intelligence['report_count']

            alert = None

            if report_count == 0:
                alert = {
                    'severity': 'info',
                    'type': 'insufficient_data',
                    'message': 'Not enough recent reports to assess water availability.'
                }

            elif water_status == 'unavailable':
                alert = {
                    'severity': 'critical',
                    'type': 'water_unavailable',
                    'message': 'Community reports indicate that water is unavailable.'
                }

            elif water_status == 'intermittent':
                alert = {
                    'severity': 'warning',
                    'type': 'intermittent_supply',
                    'message': 'Community reports indicate an intermittent water supply.'
                }

            elif score < 45:
                alert = {
                    'severity': 'warning',
                    'type': 'low_confidence',
                    'message': 'Water availability information has low confidence.'
                }

            if alert:
                alerts.append({
                    'id': neighbourhood.id,
                    'neighbourhood': neighbourhood.name,
                    'status': water_status,
                    'confidence_score': score,
                    'report_count': report_count,
                    **alert,
                })

        return Response(alerts)
   
   
class WaterTrendView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        cutoff = timezone.now() - timedelta(days=30)

        reports = WaterReport.objects.filter(
            created_at__gte=cutoff
        )

        neighbourhood_id = request.query_params.get('neighbourhood')

        if neighbourhood_id:
            reports = reports.filter(
                neighbourhood_id=neighbourhood_id
            )

        trends = (
            reports
            .annotate(report_date=TruncDate('created_at'))
            .values('report_date')
            .annotate(
                available=Count(
                    'id',
                    filter=Q(availability='available')
                ),
                unavailable=Count(
                    'id',
                    filter=Q(availability='unavailable')
                ),
                intermittent=Count(
                    'id',
                    filter=Q(availability='intermittent')
                ),
                total=Count('id')
            )
            .order_by('report_date')
        )

        results = []

        for item in trends:
            results.append({
                'date': item['report_date'],
                'available': item['available'],
                'unavailable': item['unavailable'],
                'intermittent': item['intermittent'],
                'total': item['total'],
            })

        return Response(results)


class NeighbourhoodComparisonView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        neighbourhoods = Neighbourhood.objects.all()

        selected_ids = request.query_params.get('ids')

        if selected_ids:
            try:
                ids = [
                    int(value.strip())
                    for value in selected_ids.split(',')
                ]
            except ValueError:
                return Response(
                    {'error': 'Invalid neighbourhood IDs.'},
                    status=status.HTTP_400_BAD_REQUEST
                )

            neighbourhoods = neighbourhoods.filter(id__in=ids)

        cutoff = timezone.now() - timedelta(days=30)

        results = []

        for neighbourhood in neighbourhoods:
            intelligence = calculate_confidence(neighbourhood)

            recent_reports = WaterReport.objects.filter(
                neighbourhood=neighbourhood,
                created_at__gte=cutoff
            )

            results.append({
                'id': neighbourhood.id,
                'name': neighbourhood.name,
                'county': neighbourhood.county,
                'status': intelligence['status'],
                'confidence_score': intelligence['confidence_score'],
                'confidence_level': intelligence['confidence_level'],
                'contributor_count': intelligence['contributor_count'],
                'recent_report_count': recent_reports.count(),
            })

        return Response(results)


class WaterRiskDetectionView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        neighbourhoods = Neighbourhood.objects.all()
        cutoff = timezone.now() - timedelta(days=7)

        results = []

        for neighbourhood in neighbourhoods:
            reports = list(
                WaterReport.objects.filter(
                    neighbourhood=neighbourhood,
                    created_at__gte=cutoff,
                    reporter__isnull=False
                ).select_related('reporter').order_by('-created_at')
            )

            # Keep only the latest report from each contributor
            latest_by_reporter = {}

            for report in reports:
                if report.reporter_id not in latest_by_reporter:
                    latest_by_reporter[report.reporter_id] = report

            evidence = list(latest_by_reporter.values())

            total = len(evidence)

            available = sum(
                1 for r in evidence if r.availability == 'available'
            )

            unavailable = sum(
                1 for r in evidence if r.availability == 'unavailable'
            )

            intermittent = sum(
                1 for r in evidence if r.availability == 'intermittent'
            )

            if total == 0:
                risk_level = 'insufficient_data'
                risk_score = 0

            else:
                risk_score = round(
                    ((unavailable + (intermittent * 0.5)) / total) * 100
                )

                if total >= 3 and risk_score >= 60:
                    risk_level = 'high'

                elif total >= 2 and risk_score >= 35:
                    risk_level = 'moderate'

                else:
                    risk_level = 'low'

            results.append({
                'id': neighbourhood.id,
                'neighbourhood': neighbourhood.name,
                'risk_level': risk_level,
                'risk_score': risk_score,
                'total_contributors': total,
                'available_reports': available,
                'unavailable_reports': unavailable,
                'intermittent_reports': intermittent,
            })

        return Response(results)
    

class RecentActivityView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        reports = (
            WaterReport.objects
            .select_related('neighbourhood', 'reporter')
            .order_by('-created_at')[:10]
        )

        results = []

        for report in reports:
            results.append({
                'id': report.id,
                'neighbourhood': report.neighbourhood.name,
                'availability': report.availability,
                'observation': report.observation,
                'created_at': report.created_at,
                'reporter': (
                    report.reporter.username
                    if report.reporter else 'Anonymous'
                ),
            })

        return Response(results)


class VendorListView(generics.ListAPIView):
    serializer_class = VendorSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        queryset = Vendor.objects.select_related(
            'neighbourhood'
        ).all()

        neighbourhood = self.request.query_params.get(
            'neighbourhood'
        )

        if neighbourhood:
            queryset = queryset.filter(
                neighbourhood__name__iexact=neighbourhood
            )

        return queryset
class VendorRegistrationView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = VendorRegistrationSerializer(
            data=request.data
        )

        if serializer.is_valid():
            vendor = serializer.save()

            return Response(
                {
                    'message': 'Vendor account created successfully.',
                    'vendor_id': vendor.id,
                    'username': vendor.owner.username,
                },
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

class VendorDashboardView(APIView):
    permission_classes = [IsAuthenticated]

    def get_vendor(self, user):
        return get_object_or_404(
            Vendor.objects.select_related('neighbourhood'),
            owner=user
        )

    def get(self, request):
        vendor = self.get_vendor(request.user)
        serializer = VendorManageSerializer(vendor)
        return Response(serializer.data)

    def patch(self, request):
        vendor = self.get_vendor(request.user)
        serializer = VendorManageSerializer(
            vendor,
            data=request.data,
            partial=True
        )

        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )
class CustomLoginView(ObtainAuthToken):
    def post(self, request, *args, **kwargs):
        serializer = self.serializer_class(
            data=request.data, context={'request': request}
        )
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data['user']
        token, _ = Token.objects.get_or_create(user=user)
        return Response({
            'token': token.key,
            'is_vendor': Vendor.objects.filter(owner=user).exists(),
        })
