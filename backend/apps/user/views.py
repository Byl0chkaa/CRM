from core.pagination import PagePagination
from core.permissions import IsActiveUser, IsAdminRole
from core.services.jwt_service import ActivateToken, JWTService, RecoveryToken
from django.db.models import Count, Q
from rest_framework import status
from rest_framework.generics import (CreateAPIView, GenericAPIView,
                                     ListAPIView, get_object_or_404)
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from apps.orders.models import OrderStatusModel
from apps.user.models import UserRole
from apps.user.serializers import (ManagerCreateSerializer, UserModel,
                                   UserSerializer)
from drf_yasg import openapi
from drf_yasg.utils import swagger_auto_schema, no_body


class ManagerListView(ListAPIView):
    serializer_class = UserSerializer

    def get_queryset(self):
        return UserModel.objects.filter(role=UserRole.MANAGER).annotate(total_orders=Count('orders'),
                                                                        in_work=Count('orders', filter=Q(
                                                                            orders__status=OrderStatusModel.INWORK)),
                                                                        agreed=Count('orders', filter=Q(
                                                                            orders__status=OrderStatusModel.AGREED)),
                                                                        disagreed=Count('orders', filter=Q(
                                                                            orders__status=OrderStatusModel.DISAGREED)),
                                                                        dubbing=Count('orders', filter=Q(
                                                                            orders__status=OrderStatusModel.DUBBING)),
                                                                        new=Count('orders', filter=Q(
                                                                            orders__status=OrderStatusModel.NEW) | Q(
                                                                            orders__status__isnull=True) | Q(
                                                                            orders__status=''))).order_by('-id')

    permission_classes = [IsAuthenticated, IsAdminRole, IsActiveUser]
    pagination_class = PagePagination


class CreateManagerView(CreateAPIView):
    queryset = UserModel.objects.all()
    serializer_class = ManagerCreateSerializer
    permission_classes = [IsAuthenticated, IsAdminRole, IsActiveUser]

    @swagger_auto_schema(responses={201: openapi.Schema(
        type=openapi.TYPE_OBJECT,
        properties={
            'activation_link': openapi.Schema(type=openapi.TYPE_STRING),
            'user': openapi.Schema(type=openapi.TYPE_OBJECT),
        },
    )})
    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        instance = serializer.save(role=UserRole.MANAGER)
        token = JWTService.create_token(instance, ActivateToken)
        activation_link = f'activate/{token}'
        return Response({'activation_link': activation_link, 'user': serializer.data},
                        status=status.HTTP_201_CREATED)


class GenerateRecoveryLinkView(GenericAPIView):
    queryset = UserModel.objects.all()
    permission_classes = [IsAuthenticated, IsAdminRole, IsActiveUser]

    @swagger_auto_schema(request_body=no_body, responses={200: openapi.Schema(type=openapi.TYPE_OBJECT, properties={
        'recovery_link': openapi.Schema(type=openapi.TYPE_STRING)}, )},)
    def patch(self, request, *args, **kwargs):
        pk = kwargs['pk']
        user = get_object_or_404(UserModel, id=pk, role=UserRole.MANAGER)

        if user.is_banned:
            return Response({'error': 'User is banned'}, status=status.HTTP_400_BAD_REQUEST)

        if user.is_active:
            token = JWTService.create_token(user, RecoveryToken)
            recovery_link = f'recovery/{token}'
        else:
            token = JWTService.create_token(user, ActivateToken)
            recovery_link = f'activate/{token}'
        return Response({'recovery_link': recovery_link}, status=status.HTTP_200_OK)


class BanUnbanUserView(GenericAPIView):
    queryset = UserModel.objects.all()
    permission_classes = [IsAuthenticated, IsAdminRole, IsActiveUser]

    @swagger_auto_schema(
        operation_description='is_active=false bans the manager, is_active=true unbans.',
        request_body=openapi.Schema(
            type=openapi.TYPE_OBJECT,
            required=['is_active'],
            properties={'is_active': openapi.Schema(type=openapi.TYPE_BOOLEAN)},
        ),
        responses={200: openapi.Schema(
            type=openapi.TYPE_OBJECT,
            properties={'user': openapi.Schema(type=openapi.TYPE_OBJECT)},
        )},
    )
    def patch(self, request, *args, **kwargs):
        user = get_object_or_404(UserModel, id=kwargs['pk'])
        is_active = request.data.get('is_active')

        if not isinstance(is_active, bool):
            return Response({'error': 'is_active is required'}, status=400)

        if user.role != UserRole.MANAGER:
            return Response({'error': 'Only manager accounts can be banned or unbanned'}, status=400)

        ban = not is_active
        if user.is_banned == ban:
            state = 'banned' if ban else 'not banned'
            return Response({'error': f'User is already {state}'}, status=400)

        user.is_banned = ban
        user.is_active = False if ban else user.has_usable_password()
        user.save()
        return Response({'user': UserSerializer(user).data}, status=status.HTTP_200_OK)
