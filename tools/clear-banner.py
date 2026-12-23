import zlib, struct, sys

def chunk(t, d):
    c = t + d
    return struct.pack('>I', len(d)) + c + struct.pack('>I', zlib.crc32(c) & 0xffffffff)

w, h = 1800, 1
raw = b'\x00' + b'\x00\x00\x00\x00' * w
png = (b'\x89PNG\r\n\x1a\n'
       + chunk(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 6, 0, 0, 0))
       + chunk(b'IDAT', zlib.compress(raw, 9))
       + chunk(b'IEND', b''))

for name in ('banner2027-ar.png', 'banner2027-de.png', 'banner2027-en.png'):
    open(name, 'wb').write(png)
    print('cleared', name)
