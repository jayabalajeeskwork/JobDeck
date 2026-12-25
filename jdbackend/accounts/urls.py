
from django.urls import path

from .views import (
    IndividualRegisterView,
    OrganizationRegisterView,
    LoginView,
    MyProfileView,
)

urlpatterns = [
    path(
        "register/individual/",
        IndividualRegisterView.as_view(),
        name="individual-register"
    ),

    path(
        "register/organization/",
        OrganizationRegisterView.as_view(),
        name="organization-register"
    ),

    path(
        "login/",
        LoginView.as_view(),
        name="login"
    ),

    path(
        "profile/",
        MyProfileView.as_view(),
        name="my-profile"
    ),
]
