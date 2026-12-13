EMPOWER game models (made in Blender 5.3)

1. Put these files in Documents\EMPOWER Models.
2. In Blender's Python console: exec(open(r'C:\Users\<you>\Documents\EMPOWER Models\watcher.py').read())
3. Copy job.py into that folder. Blender builds every model, saves renders\ and out\*.json.
4. pack_models.py out\*.json -> shared/models/<game>.js (the games load these; old shapes stay as a backup).

j_bomb.py: bomb, fuse, checkpoint flag, inflatable pillar (Bomb Dash)
j_lawn.py: trimmer head and guard, shaft with motor and grips, robot helper, robot blade (Lawn Rush)
j_sky.py: wood, stone, ice, checkpoint and top platforms, tower piece, floating rock (Sky Spire)

Arms and hands (j_arms.py): armcap.py records every arm pose the games ask for (armposes.json),
Blender builds one fused skin per arm (voxel remesh of the anatomy parts), nails and sleeves on top.
arm_hook.js (added at the end of each shared/models file) swaps in the Blender arm when the pose matches.
If a game changes a hand pose, run armcap.py and j_arms.py again.
