from rest_framework import status
from apps.common import redis_client
import json
from django.http import JsonResponse
from apps.common.redis_client import get_redis_client

class IdempotencyMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        if request.method == 'POST':
            idempotency_key = request.headers.get('X-Idempotency-Key')
            if idempotency_key:
                redis_client = get_redis_client()
                cache_key = f"idempotency:{idempotency_key}"

                cached_response = redis_client.get(cache_key)
                if cached_response:
                    data = json.loads(cached_response)
                    return JsonResponse(data, status=data.get('status', 200))

                lock_acquired = redis_client.set(f"lock:{idempotency_key}","processing",nx=True, ex=10)
                if not lock_acquired:
                    return JsonResponse({
                        "data":
                            {
                            "error": "Petición duplicada en proceso"
                            },
                        "status":409,
                        "pagination": 
                        { 
                            "page":1,
                            "pageSize":0,
                            "pageNext": None     
                        }
                    }, status=409)

                response = self.get_response(request)

                if 200 <= response.status_code < 300:
                    redis_client.setex(cache_key,86400,response.content.decode('utf-8'))
                
                redis_client.delete(f"lock:{idempotency_key}")
                return response
                
        return self.get_response(request)


        
