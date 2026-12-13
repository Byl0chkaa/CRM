from rest_framework import serializers

from apps.orders.models import (CommentModel, GroupModel, OrderModel,
                                OrderStatusModel)
from apps.user.models import UserModel


class OrderSerializer(serializers.ModelSerializer):
    group = serializers.SlugRelatedField(slug_field='group_name', queryset=GroupModel.objects.all(), required=False, allow_null=True)
    manager = serializers.SlugRelatedField(slug_field='name', read_only=True)
    manager_id = serializers.IntegerField(read_only=True)

    class Meta:
        model = OrderModel
        fields = ('id', 'name', 'surname', 'email', 'phone', 'age', 'course', 'course_format', 'course_type', 'status',
                  'sum', 'alreadyPaid', 'group', 'created_at', 'manager', 'message', 'utm', 'manager_id')
        read_only_fields = ('id', 'utm', 'created_at', 'manager_id', )

    def update(self, instance, validated_data):
        status = validated_data.get('status')
        if 'status' in validated_data and status in(None, '', OrderStatusModel.NEW):
            instance.manager = None
        return super().update(instance, validated_data)

    def create(self, validated_data):
        group_name = validated_data.pop('group', None)
        if group_name:
            group_obj, created = GroupModel.objects.get_or_create(
                group_name=group_name
            )
            validated_data['group'] = group_obj

        return super().create(validated_data)

    def validate(self, attrs):
        total = attrs.get('sum', getattr(self.instance, 'sum', None))
        paid = attrs.get('alreadyPaid', getattr(self.instance, 'alreadyPaid', None))

        if total is not None and total < 0:
            raise serializers.ValidationError({'sum': 'Must not be negative'})
        if paid is not None and paid < 0:
            raise serializers.ValidationError({'alreadyPaid': 'Must not be negative'})
        if total is not None and paid is not None and paid > total:
            raise serializers.ValidationError({'alreadyPaid': 'Cannot be greater than sum'})
        return attrs

class CommentSerializer(serializers.ModelSerializer):
    user = serializers.StringRelatedField()
    message = serializers.CharField()

    class Meta:
        model = CommentModel
        fields = ('id', 'order', 'user', 'message', 'created_at')
        read_only_fields = ('order', 'user', 'created_at', 'id')


class OrdersStatisticsSerializer(serializers.Serializer):
    total = serializers.IntegerField()
    agreed = serializers.IntegerField()
    in_work = serializers.IntegerField()
    disagreed = serializers.IntegerField()
    dubbing = serializers.IntegerField()
    new = serializers.IntegerField()

class GroupSerializer(serializers.ModelSerializer):
    class Meta:
        model = GroupModel
        fields = ('id', 'group_name')
