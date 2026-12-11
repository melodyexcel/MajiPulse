from django.contrib import admin
from water.views import CustomLoginView
from django.urls import path, include


urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include('water.urls')),
    path('api-token-auth/', CustomLoginView.as_view(), name='api_token_auth'),
]
