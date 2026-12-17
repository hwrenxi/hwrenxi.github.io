"""Serve the built site locally with HTTP range support for video seeking."""
from functools import partial
from http.server import ThreadingHTTPServer
from RangeHTTPServer import RangeRequestHandler

if __name__ == '__main__':
    handler = partial(RangeRequestHandler, directory='dist')
    with ThreadingHTTPServer(('127.0.0.1', 8797), handler) as server:
        print('http://127.0.0.1:8797/')
        server.serve_forever()
