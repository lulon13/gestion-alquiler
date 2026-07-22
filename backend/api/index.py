"""Entrypoint para Vercel: expone la app Flask como función WSGI."""
import sys
from pathlib import Path

# La raíz del proyecto backend (donde vive el paquete `app`)
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app import create_app

app = create_app()
