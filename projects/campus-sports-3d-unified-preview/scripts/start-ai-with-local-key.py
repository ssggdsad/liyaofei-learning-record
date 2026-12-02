# 李垚飞 · 24001010723 · 2026-12-01 整理
"""Optional Windows bridge: gives only the Node AI process access to the existing key."""
import os
import re
import subprocess
from pathlib import Path

project = Path(__file__).resolve().parents[1]
private_config = project / 'backend' / '.env'
env = os.environ.copy()
with_local_config = False
if private_config.is_file():
    try:
        with_local_config = bool(re.search(r'^\s*(?:VALECLOUDS_API_KEY|LLM_API_KEY)\s*=\s*[^\s#]', private_config.read_text(encoding='utf-8-sig'), re.M))
    except (OSError, UnicodeError):
        pass
if not with_local_config and not (env.get('VALECLOUDS_API_KEY') or env.get('LLM_API_KEY')):
    try:
        import win32cred
        blob = win32cred.CredRead('CodexSkill:ValeClouds:Sunburst', win32cred.CRED_TYPE_GENERIC)['CredentialBlob']
        if isinstance(blob, bytes):
            blob = blob.decode('utf-16-le' if b'\x00' in blob else 'utf-8').strip('\x00')
        if blob.strip():
            env['VALECLOUDS_API_KEY'] = blob.strip()
    except Exception:
        pass  # Missing optional key is handled by the application, without printing private values.
raise SystemExit(subprocess.call(['node.exe', 'start.js'], cwd=project / 'backend' / 'ai', env=env,
                                 creationflags=getattr(subprocess, 'CREATE_NO_WINDOW', 0)))
