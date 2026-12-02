# 李垚飞 · 24001010723 · 2026-12-01 整理
from argparse import ArgumentParser
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import webbrowser

ROOT = Path(__file__).resolve().parent
HOST = '127.0.0.1'
DEFAULT_PORT = 8785

# Preview only exposes public site files, never backend source/configuration.
PUBLIC_PAGES = frozenset({
    'index.html', 'account.html', 'login.html', 'register.html', 'activities.html', 'activity-detail.html',
    'venues.html', 'venue-detail.html', 'booking.html', 'bookings.html', 'profile.html',
    'settings.html', 'admin.html', 'iconfont-source.html', 'ai.html', 'ai-kb.html',
    'wy_prompt.md', 'frontend/index.html',
})
PUBLIC_EXTENSIONS = {
    'css': {'.css'}, 'js': {'.js'}, 'assets': {'.js', '.svg', '.json', '.txt'},
    'images': {'.svg', '.webp', '.png', '.jpg', '.jpeg'}, 'mock': {'.json'},
}

class PreviewFiles(SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.path.split('?', 1)[0] == '/api/config':
            payload = b'{"code":200,"message":"OK","data":{"mode":"offline"}}'
            self.send_response(200)
            self.send_header('Content-Type', 'application/json; charset=utf-8')
            self.send_header('Content-Length', str(len(payload)))
            self.send_header('Cache-Control', 'no-store')
            self.end_headers()
            self.wfile.write(payload)
            return
        super().do_GET()

    def send_head(self):
        try:
            file = Path(self.translate_path(self.path)).resolve()
            relative = file.relative_to(ROOT)
        except (ValueError, OSError, RuntimeError):
            self.send_error(404)
            return None
        if not relative.parts:
            self.path = '/index.html'
        elif relative.as_posix() not in PUBLIC_PAGES and not (
            len(relative.parts) > 1
            and not any(part.startswith('.') for part in relative.parts)
            and file.suffix.lower() in PUBLIC_EXTENSIONS.get(relative.parts[0], set())
            and file.is_file()
        ):
            self.send_error(404)
            return None
        return super().send_head()

    extensions_map = {
        **SimpleHTTPRequestHandler.extensions_map,
        '.html': 'text/html; charset=utf-8',
        '.js': 'text/javascript; charset=utf-8',
        '.css': 'text/css; charset=utf-8',
        '.json': 'application/json; charset=utf-8',
        '.webp': 'image/webp',
        '.md': 'text/plain; charset=utf-8',
    }


def main():
    parser = ArgumentParser(description='跃动校园 · 纯前端练习模式（仅本机预览）')
    parser.add_argument('--port', type=int, default=DEFAULT_PORT)
    parser.add_argument('--no-browser', action='store_true')
    args = parser.parse_args()
    if not 1024 <= args.port <= 65535:
        parser.error('端口须介于 1024 和 65535 之间。')
    url = f'http://{HOST}:{args.port}/index.html'
    try:
        service = ThreadingHTTPServer((HOST, args.port), partial(PreviewFiles, directory=str(ROOT)))
    except OSError as error:
        print(f'无法启动 {url}：{error}。若预览已在运行，可直接打开该链接；否则可用 --port 8787。', flush=True)
        return 1
    with service:
        print(f'跃动校园 · 纯前端练习模式\n{url}\n预览时请保持这个窗口打开，Ctrl+C 停止。', flush=True)
        if not args.no_browser:
            webbrowser.open(url)
        try:
            service.serve_forever()
        except KeyboardInterrupt:
            pass
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
