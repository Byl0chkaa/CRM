from django_filters import rest_framework as filters

from apps.orders.models import (NEW_Q, CourseFormatModel, CourseModel,
                                CourseTypeModel, OrderModel, OrderStatusModel)


class OrderFilter(filters.FilterSet):
    order = filters.OrderingFilter(fields=(
        ('id', 'id'),
        ('name', 'name'),
        ('surname', 'surname'),
        ('email', 'email'),
        ('phone', 'phone'),
        ('age', 'age'),
        ('course', 'course'),
        ('course_format', 'course_format'),
        ('course_type', 'course_type'),
        ('status', 'status'),
        ('sum', 'sum'),
        ('alreadyPaid', 'alreadyPaid'),
        ('group__group_name', 'group'),
        ('manager__name', 'manager'),
        ('created_at', 'created_at'),
    ))
    name = filters.CharFilter(field_name='name', lookup_expr='icontains')
    surname = filters.CharFilter(field_name='surname', lookup_expr='icontains')
    email = filters.CharFilter(field_name='email', lookup_expr='icontains')
    phone = filters.CharFilter(field_name='phone', lookup_expr='icontains')
    age = filters.NumberFilter(field_name='age', lookup_expr='exact')
    start_date = filters.DateFilter(field_name='created_at', lookup_expr='date__gte')
    end_date = filters.DateFilter(field_name='created_at', lookup_expr='date__lte')
    course = filters.ChoiceFilter(choices=CourseModel.choices)
    course_format = filters.ChoiceFilter(choices = CourseFormatModel.choices)
    course_type = filters.ChoiceFilter(choices = CourseTypeModel.choices)
    status = filters.ChoiceFilter(choices=OrderStatusModel.choices, method='filter_status')
    def filter_status(self, queryset, name, value):
        if value == OrderStatusModel.NEW:
            return queryset.filter(NEW_Q)
        return queryset.filter(status=value)
    group = filters.CharFilter(field_name='group__group_name', lookup_expr='exact')

    filter_my=filters.BooleanFilter(method='filter_my_orders')

    class Meta:
        model = OrderModel
        fields = []

    def filter_my_orders(self, queryset, name, value):
        if value:
            current_manager = self.request.user
            return queryset.filter(manager=current_manager)
        return queryset