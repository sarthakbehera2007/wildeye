import sys
import os
import socket
import uvicorn

backend_dir = os.path.dirname(os.path.abspath(__file__))
if backend_dir not in sys.path:
    sys.path.insert(0, backend_dir)

from app.main import app

def main():
    sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    sock.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    sock.bind(('0.0.0.0', 8000))
    sock.listen(128)

    config = uvicorn.Config(app, host='0.0.0.0', port=8000, log_level='info')
    server = uvicorn.Server(config)
    print("WildEye Backend Server running on http://0.0.0.0:8000 (SO_REUSEADDR enabled)", flush=True)
    server.run(sockets=[sock])

if __name__ == "__main__":
    main()

