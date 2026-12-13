EMPOWER game models (made in Blender 5.3)

1. Put these files in Documents\EMPOWER Models.
2. In Blender's Python console: exec(open(r'C:\Users\<you>\Documents\EMPOWER Models\watcher.py').read())
3. Copy job.py into that folder. Blender builds every model, saves renders\ and out\*.json.
4. pack_models.py out\*.json -> shared/models/<game>.js (the games load these; old shapes stay as a backup).

j_bomb.py: bomb, fuse, checkpoint flag, inflatable pillar (Bomb Dash)
j_lawn.py: trimmer head and guard, shaft with motor and grips, robot helper, robot blade (Lawn Rush)
j_sky.py: wood, stone, ice, checkpoint and top platforms, tower piece, floating rock (Sky Spire)
