# bake.py glb out.bin previewdir N  — level, cut, sample N surface points with normals, class, luminance
import trimesh, numpy as np, sys, struct, colorsys, resource
from PIL import Image
glb, outbin, prev, N = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4])
RX, RY, RZ, CUT = 40, 10, 0, 1.30
sc = trimesh.load(glb, force='scene')
g = list(sc.geometry.values())[0]
T, _ = sc.graph[list(sc.graph.nodes_geometry)[0]]
g.apply_transform(T)
g.apply_transform(trimesh.transformations.euler_matrix(np.radians(RX), np.radians(RY), np.radians(RZ), 'sxyz'))
V = g.vertices
tex = np.asarray(g.visual.material.baseColorTexture.convert('RGB')).astype(np.float32)/255
H, W, _ = tex.shape
def texcol(uv):
    return tex[np.clip(((1-uv[:,1])*(H-1)).astype(int),0,H-1), np.clip((uv[:,0]*(W-1)).astype(int),0,W-1)]
vcol = texcol(g.visual.uv)
lum = vcol @ np.array([0.3,0.59,0.11])
# keep: above the cut, and drop the dark shirt collar behind/below the jaw (glasses are dark too but sit at the front)
keepv = (V[:,1] > CUT) & ~((lum < 0.13) & (V[:,1] < 1.62) & (V[:,2] < 0.75))
fmask = keepv[g.faces].all(axis=1)
g.update_faces(fmask); g.remove_unreferenced_vertices()
# weld by position (the scan has one vertex per face corner) for connectivity + smoothing, keep the original for uv
import scipy.sparse as sp
_, uniq, inv = np.unique(np.round(g.vertices, 5), axis=0, return_index=True, return_inverse=True)
inv = inv.ravel()
wf = inv[g.faces]
adj = trimesh.graph.face_adjacency(faces=wf)
comps = trimesh.graph.connected_components(adj, nodes=np.arange(len(wf)), engine='scipy')
big = max(comps, key=len)
fm = np.zeros(len(g.faces), bool); fm[big] = True
g.update_faces(fm); g.remove_unreferenced_vertices()
print('head verts', len(g.vertices), 'faces', len(g.faces), 'of', len(comps), 'pieces', flush=True)
_, uniq, inv = np.unique(np.round(g.vertices, 5), axis=0, return_index=True, return_inverse=True)
inv = inv.ravel(); nu = len(uniq)
wf = inv[g.faces]
e = np.vstack([wf[:,[0,1]], wf[:,[1,2]], wf[:,[2,0]]])
A = sp.coo_matrix((np.ones(len(e)), (e[:,0], e[:,1])), shape=(nu,nu)).tocsr(); A = A + A.T; A.data[:] = 1
deg = np.asarray(A.sum(1)).ravel(); deg[deg==0] = 1
Dinv = sp.diags(1/deg)
X = g.vertices[uniq].copy()
for _ in range(10):   # taubin: shrink then inflate
    X += 0.5*(Dinv @ (A @ X) - X)
    X -= 0.53*(Dinv @ (A @ X) - X)
g.vertices = X[inv]
# sample
pts, fidx = trimesh.sample.sample_surface(g, N)
pts = np.asarray(pts); fidx = np.asarray(fidx)
tri = g.vertices[g.faces[fidx]]
bary = trimesh.triangles.points_to_barycentric(tri, pts)
wm = trimesh.Trimesh(vertices=X, faces=wf, process=False)
vn = wm.vertex_normals
nrm = (vn[wf[fidx]] * bary[:,:,None]).sum(1)
from scipy.spatial import cKDTree
kd = cKDTree(pts)
_, nn = kd.query(pts, k=24)
nrm = nrm[nn].mean(1); nrm /= np.linalg.norm(nrm, axis=1, keepdims=True) + 1e-9
uvs = (g.visual.uv[g.faces[fidx]] * bary[:,:,None]).sum(1)
col = texcol(uvs)
lum = col @ np.array([0.3,0.59,0.11])
hsv = np.array([colorsys.rgb_to_hsv(*c) for c in col])
hue = hsv[:,0]*360; sat = hsv[:,1]; val = hsv[:,2]
# centre + scale: head height → 3.4 units, centred on bbox centre
lo, hi = pts.min(0), pts.max(0)
c = (lo+hi)/2; s = 3.4/(hi[1]-lo[1])
P = (pts - c)*s
print('scaled bounds', np.round(P.min(0),2).tolist(), np.round(P.max(0),2).tolist())
# classes: 0 skin 1 beanie 2 dark (glasses / brows)
y = pts[:,1]; z = pts[:,2]
# beanie rim is a tilted plane: ~1.5 at the back of the head, ~1.9 at the brow
rim = 1.48 + 0.34*z
d = y - rim
sat_s = sat[nn].mean(1)                # neighbourhood saturation: beanie ~0.6, skin ~0.43
beanie = d > 0.08
band = np.abs(d) <= 0.08
beanie[band] = sat_s[band] > 0.51
dark = (val < 0.19)
cls = np.zeros(N, np.uint8)
cls[beanie] = 1
cls[dark & ~beanie] = 2
# brows/nostrils/mouth shadows are tiny and speckly; keep only dark points with dark neighbours (frames, lenses)
darkfrac = (cls[nn] == 2).mean(1)
cls[(cls == 2) & (darkfrac < 0.45)] = 0
print('class counts', np.bincount(cls, minlength=3).tolist())
# region stats for sanity
for name, m in [('top y>2.05', y>2.05), ('face z>1.0 1.4<y<1.8', (z>1.0)&(y>1.4)&(y<1.8))]:
    print(name, 'hue', np.round(np.percentile(hue[m],[10,50,90]),1).tolist(), 'sat', np.round(np.percentile(sat[m],[10,50,90]),2).tolist(), 'val', np.round(np.percentile(val[m],[10,50,90]),2).tolist())
# preview
def view(ax, ay, name, S=800):
    a = P[:,ax]; b = P[:,ay]; ext = 3.6
    ia = ((a+ext/2)/ext*S).astype(int); ib = (S-((b+ext/2)/ext*S)).astype(int)
    img = np.zeros((S,S,3),np.uint8)+12
    cc = np.array([[244,241,234],[255,107,53],[141,138,132]],np.uint8)[cls]
    shade = (0.35+0.65*np.clip(nrm @ np.array([0.5,0.5,0.7]),0,1))[:,None]
    img[np.clip(ib,0,S-1), np.clip(ia,0,S-1)] = (cc*shade).astype(np.uint8)
    Image.fromarray(img).save(f'{prev}/{name}.png')
view(0,1,'front'); view(2,1,'side')
# write binary: u32 N, then int16 xyz*8192 (range ±4), int8 normals, u8 class, u8 lum
q = np.clip(np.round(P*8192), -32767, 32767).astype('<i2')
n8 = np.clip(np.round(nrm*127), -127, 127).astype('i1')
with open(outbin,'wb') as f:
    f.write(struct.pack('<I', N)); f.write(q.tobytes()); f.write(n8.tobytes()); f.write(cls.tobytes()); f.write((np.clip(lum,0,1)*255).astype(np.uint8).tobytes())
print('maxrss MB', resource.getrusage(resource.RUSAGE_SELF).ru_maxrss//1024)
import os; print('wrote', outbin, os.path.getsize(outbin), 'bytes')
