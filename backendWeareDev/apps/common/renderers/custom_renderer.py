from rest_framework.renderers import JSONRenderer

class StandardJSONRenderer(JSONRenderer):

    def render(self, data, accepted_media_type=None,renderer_context=None):
        response = renderer_context.get('response') if renderer_context else None
        status_code = response.status_code if response else 200

        if isinstance(data, dict) and ('access' in data or 'refresh' in data):
            return super().render(data, accepted_media_type, renderer_context)

        if isinstance(data, dict) and 'pagination' in data and 'data' in data:
            data['status'] = status_code
            return super().render(data, accepted_media_type, renderer_context)

        if status_code >= 400:
            formatted_response = {
                "data": {"error": data},
                "status": status_code,
                "pagination": {
                    "page": 1,
                    "pageSize": 0,
                    "pageNext": None
                }
            }
            return super().render(formatted_response, accepted_media_type, renderer_context)

        formatted_response = {
            "data": data,
            "status": status_code,
            "pagination": {
                "page": 1,
                "pageSize": len(data) if isinstance(data, list) else 1,
                "pageNext": None
            }
        }
        return super().render(formatted_response, accepted_media_type, renderer_context)