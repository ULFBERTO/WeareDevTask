import time
from functools import wraps
from django.db import OperationalError

def with_db_retry(max_retries=3, delay=0.2):

    def decorator(func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            retries = 0
            while retries < max_retries:
                try:
                    return func(*args, **kwargs)
                except OperationalError as e:
                    retries +=1
                    if retries >= max_retries:
                        raise e
                    time.sleep(delay * (2 ** retries))
        return wrapper
    return decorator
    