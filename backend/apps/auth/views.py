import time

from drf_yasg.utils import swagger_auto_schema
from drf_yasg import openapi
from core.authentication import (BlackListJWTAuthentication,
                                 blacklist_access_token)
from core.permissions import IsActiveUser
from core.services.jwt_service import ActivateToken, JWTService, RecoveryToken
from rest_framework import status
from rest_framework.exceptions import PermissionDenied
from rest_framework.generics import GenericAPIView
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.tokens import RefreshToken

from apps.auth.serializers import PasswordSerializer
from apps.user.serializers import UserSerializer


class ActivateManagerView(GenericAPIView):
    permission_classes = (AllowAny,)

    @swagger_auto_schema(request_body=PasswordSerializer,
                         responses={200: openapi.Response(description="OK", schema=UserSerializer())})
    def patch(self, request, *args, **kwargs):
        data = self.request.data
        token = kwargs["token"]
        serializer = PasswordSerializer(data=data)
        serializer.is_valid(raise_exception=True)
        user = JWTService.verify_token(token, ActivateToken)
        if user.is_banned:
            raise PermissionDenied('User is banned')
        user.set_password(serializer.validated_data['password'])
        user.is_active = True
        user.save()
        serializer = UserSerializer(user)
        return Response(serializer.data, status=status.HTTP_200_OK)


class MeView(GenericAPIView):
    authentication_classes = (BlackListJWTAuthentication,)
    permission_classes = (IsAuthenticated, IsActiveUser,)

    @swagger_auto_schema(responses={200: openapi.Response(description="OK", schema=UserSerializer())})
    def get(self, request):
        user = request.user
        serializer = UserSerializer(user)
        return Response(serializer.data, status=status.HTTP_200_OK)


class RecoverPasswordView(GenericAPIView):
    permission_classes = (AllowAny,)

    @swagger_auto_schema(request_body=PasswordSerializer,
                         responses={200: openapi.Response(description="OK", schema=UserSerializer())})
    def post(self, request, *args, **kwargs):
        data = self.request.data
        token = kwargs["token"]
        serializer = PasswordSerializer(data=data)
        serializer.is_valid(raise_exception=True)
        user = JWTService.verify_token(token, RecoveryToken)
        if user.is_banned:
            raise PermissionDenied('User is banned')
        user.set_password(serializer.validated_data['password'])
        user.save()
        serializer = UserSerializer(user)
        return Response(serializer.data, status=status.HTTP_200_OK)


class LogoutView(GenericAPIView):
    authentication_classes = (BlackListJWTAuthentication,)
    permission_classes = (IsAuthenticated,)

    @swagger_auto_schema(
        request_body=openapi.Schema(
            type=openapi.TYPE_OBJECT,
            required=['refresh'],
            properties={'refresh': openapi.Schema(type=openapi.TYPE_STRING)},
        ),
        responses={205: 'Logged out', 400: 'Invalid or missing refresh token'},
    )
    def post(self, request, *args, **kwargs):
        refresh_token = request.data.get("refresh")

        if not refresh_token:
            return Response({"detail": "Refresh token is required"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            RefreshToken(refresh_token).blacklist()
        except TokenError:
            return Response({"detail": "Invalid or expired token"}, status=status.HTTP_400_BAD_REQUEST)

        access = request.auth
        ttl = int(access['exp'] - time.time())
        if ttl > 0:
            blacklist_access_token(access['jti'], ttl)

        return Response(status=status.HTTP_205_RESET_CONTENT)
