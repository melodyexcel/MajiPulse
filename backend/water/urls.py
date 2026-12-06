from django.urls import path

from .views import (
    NeighbourhoodListView,
    WaterReportListCreateView,
    NeighbourhoodIntelligenceView,
    VendorListView,
    VendorRegistrationView,
    VendorDashboardView,
    RecentActivityView,
    WaterAlertsView,
    WaterTrendView,
    NeighbourhoodComparisonView,
    WaterRiskDetectionView,
    RegisterView,
)

urlpatterns = [
    path(
        'neighbourhoods/',
        NeighbourhoodListView.as_view(),
        name='neighbourhood-list'
    ),

    path(
        'reports/',
        WaterReportListCreateView.as_view(),
        name='report-list-create'
    ),

    path(
        'intelligence/',
        NeighbourhoodIntelligenceView.as_view(),
        name='neighbourhood-intelligence'
    ),
    path('vendors/', VendorListView.as_view(), name='vendor-list'),
    path(
		'vendors/register/',
		VendorRegistrationView.as_view(),
		name='vendor-register'
	),
	path(
		'vendors/me/',
		VendorDashboardView.as_view(),
		name='vendor-dashboard'
	),
	path(
		'recent-activity/',
		RecentActivityView.as_view(),
		name='recent-activity'
	),
	path('alerts/', WaterAlertsView.as_view(), name='water-alerts'),
	path('trends/', WaterTrendView.as_view(), name='water-trends'),
	path(
		'neighbourhood-comparison/',
		NeighbourhoodComparisonView.as_view(),
		name='neighbourhood-comparison'
	),
	path(
		'risk-detection/',
		WaterRiskDetectionView.as_view(),
		name='risk-detection'
	),
	path('register/', RegisterView.as_view()),
]
