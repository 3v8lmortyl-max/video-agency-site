"""Serve the site on this computer, with video seeking.

    python tools/serve.py            -> http://localhost:5173
    python tools/serve.py 8080       -> another port

Python's built-in server ignores HTTP Range requests, so browsers cannot jump around inside a
video (the timeline and the edit list would snap back to the start). This one answers them.
Real hosts such as Netlify or Cloudflare Pages already do this, so it only matters locally.
"""
import functools
import http.server
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 5173


class Handler(http.server.SimpleHTTPRequestHandler):
    _left = None  # bytes still to send for a range reply

    def end_headers(self):
        self.send_header('Accept-Ranges', 'bytes')
        self.send_header('Cache-Control', 'no-cache')  # edits show up on a plain refresh
        super().end_headers()

    def send_head(self):
        rng = self.headers.get('Range')
        path = self.translate_path(self.path)
        if not rng or os.path.isdir(path):
            return super().send_head()
        m = re.match(r'bytes=(\d*)-(\d*)$', rng.strip())
        try:
            f = open(path, 'rb')
        except OSError:
            self.send_error(404, 'File not found')
            return None
        size = os.fstat(f.fileno()).st_size
        if not m or m.groups() == ('', ''):
            start, end = 0, size - 1
        elif m.group(1) == '':
            start, end = max(0, size - int(m.group(2))), size - 1
        else:
            start = int(m.group(1))
            end = min(int(m.group(2)) if m.group(2) else size - 1, size - 1)
        if start >= size or start > end:
            f.close()
            self.send_response(416)
            self.send_header('Content-Range', 'bytes */%d' % size)
            self.end_headers()
            return None
        self.send_response(206)
        self.send_header('Content-Type', self.guess_type(path))
        self.send_header('Content-Range', 'bytes %d-%d/%d' % (start, end, size))
        self.send_header('Content-Length', str(end - start + 1))
        self.end_headers()
        f.seek(start)
        self._left = end - start + 1
        return f

    def copyfile(self, source, outputfile):
        left, self._left = self._left, None
        try:
            if left is None:
                return super().copyfile(source, outputfile)
            while left > 0:
                chunk = source.read(min(256 * 1024, left))
                if not chunk:
                    break
                outputfile.write(chunk)
                left -= len(chunk)
        except (ConnectionError, OSError):
            pass  # the browser stopped this request to ask for another part; normal for video

    def log_message(self, fmt, *args):
        pass  # keep the window quiet


if __name__ == '__main__':
    handler = functools.partial(Handler, directory=ROOT)
    try:
        server = http.server.ThreadingHTTPServer(('127.0.0.1', PORT), handler)
    except OSError:
        print('Port %d is already in use. The site is probably already running in another window.' % PORT)
        sys.exit(1)
    print('Serving %s at http://localhost:%d' % (ROOT, PORT))
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
