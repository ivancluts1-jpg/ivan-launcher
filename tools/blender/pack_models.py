# turns Blender JSON exports (x y z nx ny nz r g b per corner) into a small JS file the games load
import json, sys, base64, struct, os
import numpy as np
def pack(path):
    v = np.array(json.load(open(path))['v'], dtype=np.float32).reshape(-1, 9)
    ext = float(np.abs(v[:, :3]).max()) or 1.0
    s = ext / 32760.0
    q = np.empty((len(v), 7 + 3), dtype=np.int32)
    pos = np.round(v[:, :3] / s).astype(np.int16)
    nor = np.round(np.clip(v[:, 3:6], -1, 1) * 127).astype(np.int8)
    col = np.round(np.clip(v[:, 6:9], 0, 1) * 255).astype(np.uint8)
    key = np.concatenate([pos.view(np.uint8).reshape(-1, 6), nor.view(np.uint8), col], axis=1)
    uniq, idx = np.unique(key, axis=0, return_inverse=True)
    idx = idx.reshape(-1)
    nv = len(uniq)
    big = nv > 65535
    blob = uniq.tobytes()  # 12 bytes per vertex: int16 x3, int8 x3, uint8 x3
    blob += (idx.astype(np.uint32) if big else idx.astype(np.uint16)).tobytes()
    return {'s': s, 'nv': nv, 'ni': len(idx), 'big': big, 'b64': base64.b64encode(blob).decode()}
out, files = sys.argv[1], sys.argv[2:]
models = {os.path.basename(f)[:-5]: pack(f) for f in files}
js = ['/* EMPOWER models made in Blender (tools/blender). Each vertex: position, normal, colour. */',
      'window.EMPOWER_MODELS=Object.assign(window.EMPOWER_MODELS||{},' + json.dumps(models, separators=(',', ':')) + ');',
      '''window.EmpowerModel=function(name,o){
  o=o||{}; const M=window.EMPOWER_MODELS[name]; if(!M) return null;
  const bin=atob(M.b64), u8=new Uint8Array(bin.length); for(let i=0;i<bin.length;i++) u8[i]=bin.charCodeAt(i);
  const vb=u8.buffer, nv=M.nv, ib=nv*12, I=M.big?new Uint32Array(vb.slice(ib,ib+M.ni*4)):new Uint16Array(vb.slice(ib,ib+M.ni*2));
  const dv=new DataView(vb), sc=o.scale||[1,1,1], off=o.offset||[0,0,0], tint=o.tint||[1,1,1], s=M.s;
  const V=new Float32Array(nv*9);
  for(let i=0;i<nv;i++){ const b=i*12;
    const x=dv.getInt16(b,true)*s, y=dv.getInt16(b+2,true)*s, z=dv.getInt16(b+4,true)*s;
    let nx=dv.getInt8(b+6)/127/sc[0], ny=dv.getInt8(b+7)/127/sc[1], nz=dv.getInt8(b+8)/127/sc[2]; const l=Math.hypot(nx,ny,nz)||1;
    V.set([x*sc[0]+off[0],y*sc[1]+off[1],z*sc[2]+off[2],nx/l,ny/l,nz/l,u8[b+9]/255*tint[0],u8[b+10]/255*tint[1],u8[b+11]/255*tint[2]],i*9); }
  const out=new Array(M.ni*9); for(let k=0;k<M.ni;k++){ const j=I[k]*9; for(let c=0;c<9;c++) out[k*9+c]=V[j+c]; }
  return out;
};''']
open(out, 'w').write('\n'.join(js) + '\n')
print(out, {k: (m['nv'], m['ni'] // 3, len(m['b64'])) for k, m in models.items()})
