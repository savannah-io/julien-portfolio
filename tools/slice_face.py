#!/usr/bin/env python3
"""Write public/face-m.bin: the first K points of public/face.bin, for phones.

face.bin is planar (u32 N · int16 xyz×N · int8 nrm×N · u8 class×N · u8 lum×N) and the points come out of
trimesh.sample_surface in random order, so a prefix of each array is a fair sample of the whole head.
Usage: python3 tools/slice_face.py [K]   (default 32000)
"""
import struct, sys, pathlib

K = int(sys.argv[1]) if len(sys.argv) > 1 else 32000
root = pathlib.Path(__file__).resolve().parent.parent
src = root / 'public' / 'face.bin'
dst = root / 'public' / 'face-m.bin'
b = src.read_bytes()
n = struct.unpack_from('<I', b, 0)[0]
assert len(b) == 4 + n * 11, f'unexpected size {len(b)} for n={n}'
K = min(K, n)
o = 4
xyz = b[o:o + n * 6]; o += n * 6
nrm = b[o:o + n * 3]; o += n * 3
cls = b[o:o + n]; o += n
lum = b[o:o + n]
out = struct.pack('<I', K) + xyz[:K * 6] + nrm[:K * 3] + cls[:K] + lum[:K]
dst.write_bytes(out)
print(f'{dst.name}: {K} of {n} points, {len(out):,} bytes')
