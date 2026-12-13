import os
res = {}
for f in ('j_bomb.py', 'j_lawn.py', 'j_sky.py'):
    g = {'__name__': '__empower_job__', 'D': D}
    exec(compile(open(os.path.join(D, f), encoding='utf-8').read(), f, 'exec'), g)
    for k, v in g.items():
        if k.startswith('result_'): res.update(v)
result = res
