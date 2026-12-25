
from django.contrib.auth import authenticate
from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated

from rest_framework_simplejwt.tokens import RefreshToken

from .serializers import (
    IndividualRegisterSerializer,
    OrganizationRegisterSerializer,
    UserProfileSerializer,
)


def get_tokens_for_user(user):

    refresh = RefreshToken.for_user(user)

    return {
        "refresh": str(refresh),
        "access": str(refresh.access_token),
    }


class IndividualRegisterView(APIView):

    permission_classes = [AllowAny]

    def post(self, request):

        serializer = IndividualRegisterSerializer(
            data=request.data
        )

        if serializer.is_valid():
            user = serializer.save()

            return Response({
                "message": "Individual account created successfully.",
                "user": UserProfileSerializer(user).data,
            }, status=status.HTTP_201_CREATED)

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )


class OrganizationRegisterView(APIView):

    permission_classes = [AllowAny]

    def post(self, request):

        serializer = OrganizationRegisterSerializer(
            data=request.data
        )

        if serializer.is_valid():
            user = serializer.save()

            return Response({
                "message": "Organization registered successfully.",
                "user": UserProfileSerializer(user).data,
            }, status=status.HTTP_201_CREATED)

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )


class LoginView(APIView):

    permission_classes = [AllowAny]

    def post(self, request):

        username = request.data.get("username", "").strip()
        password = request.data.get("password", "")

        if not username or not password:
            return Response({
                "message": "Username and password are required."
            }, status=status.HTTP_400_BAD_REQUEST)

        user = authenticate(
            request,
            username=username,
            password=password
        )

        if user is None:
            return Response({
                "message": "Invalid username or password."
            }, status=status.HTTP_401_UNAUTHORIZED)

        if not user.is_active:
            return Response({
                "message": "Your account is inactive. Contact admin."
            }, status=status.HTTP_403_FORBIDDEN)

        tokens = get_tokens_for_user(user)

        return Response({
            "message": "Login successful.",
            "tokens": tokens,
            "user": UserProfileSerializer(user).data,
        }, status=status.HTTP_200_OK)


class MyProfileView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        return Response({
            "user": UserProfileSerializer(request.user).data
        })

    def patch(self, request):

        user = request.user

        allowed_fields = [
            "full_name",
            "email",
            "phone",
        ]

        for field in allowed_fields:
            if field in request.data:
                setattr(user, field, request.data[field])

        user.save()

        return Response({
            "message": "Profile updated successfully.",
            "user": UserProfileSerializer(user).data,
        })
