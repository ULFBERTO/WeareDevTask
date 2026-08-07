from rest_framework.pagination import PageNumberPagination
from rest_framework.response import Response

class StandardPageNumberPagination(PageNumberPagination):
    page_size = 10
    page_size_query_param = 'page_size'
    max_page_size = 100

    def get_paginated_response(self, data):
        page_number = self.page.number
        next_page_number = self.page.next_page_number() if self.page.has_next() else None
        
        return Response({
            "data": data,
            "status": 200,
            "pagination": {
                "page": page_number,
                "pageSize": self.get_page_size(self.request),
                "pageNext": next_page_number
            }
        })