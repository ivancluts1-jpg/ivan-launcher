import bpy, os, traceback
EMP_DIR = os.path.join(os.path.expanduser('~'), 'Documents', 'EMPOWER Models')

def _empower_job_watch():
    j = os.path.join(EMP_DIR, 'job.py')
    if os.path.exists(j):
        try:
            src = open(j, encoding='utf-8').read()
            os.remove(j)
        except Exception:
            return 1.0
        g = {'__name__': '__empower_job__', 'D': EMP_DIR}
        try:
            exec(compile(src, j, 'exec'), g)
            out = 'OK\n' + str(g.get('result', ''))
        except Exception:
            out = 'ERR\n' + traceback.format_exc()
        with open(os.path.join(EMP_DIR, 'job.out'), 'w', encoding='utf-8') as f:
            f.write(out)
    return 1.0

if not bpy.app.timers.is_registered(_empower_job_watch):
    bpy.app.timers.register(_empower_job_watch, first_interval=1.0, persistent=True)
print('EMPOWER job watcher on')
