import os
from functools import lru_cache

from supabase import create_client, Client


@lru_cache(maxsize=1)
def get_supabase_admin() -> Client:
    """Cliente con service_role key. SOLO se usa en el backend:
    bypassa RLS, nunca debe exponerse al frontend."""
    url = os.environ["SUPABASE_URL"]
    key = os.environ["SUPABASE_SERVICE_ROLE_KEY"]
    return create_client(url, key)


@lru_cache(maxsize=1)
def get_supabase_anon() -> Client:
    """Cliente con anon key, sujeto a RLS. Se usa para validar tokens."""
    url = os.environ["SUPABASE_URL"]
    key = os.environ["SUPABASE_ANON_KEY"]
    return create_client(url, key)
