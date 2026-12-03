"""Draw the 90 FuturiSIM occupation portraits into one transparent PNG atlas."""
from pathlib import Path
import struct
import zlib

# Indexed by the catalog's career IDs, in groups of 15. Each role specifies an
# outfit, clothing color, and two small props or motifs.
ROLES = [
    # Technology & Data
    ("coat","805ab5","chip","flask"), ("casual","385bc1","bars","database"),
    ("jacket","245163","shield","key"), ("hoodie","5b42ab","laptop","code"),
    ("suit","32599a","server","chart"), ("jacket","397986","network","plan"),
    ("vest","805280","chart","calculator"), ("work","3f55a2","chip","wrench"),
    ("casual","356d80","database","key"), ("hoodie","a75644","bug","checklist"),
    ("vest","8d4a80","layout","pen"), ("hoodie","285f8f","browser","code"),
    ("work","347267","server","plug"), ("casual","4b63a4","headset","screen"),
    ("hoodie","793b98","terminal","keyboard"),
    # Business, Finance & Law
    ("suit","283f68","cash","bars"), ("suit","65588d","chart","clipboard"),
    ("suit","3a6472","magnifier","ledger"), ("vest","366c6e","chart","cash"),
    ("vest","775a42","calculator","ledger"), ("suit","634074","scales","book"),
    ("suit","3b617c","shield","checklist"), ("suit","31684a","cash","speech"),
    ("vest","646590","document","key"), ("suit","59635e","calculator","stamp"),
    ("vest","976047","plan","calculator"), ("suit","755044","umbrella","document"),
    ("vest","39597a","card","chart"), ("jacket","a25156","magnifier","camera"),
    ("vest","81486a","folder","scales"),
    # Design, Media & Creative
    ("casual","864479","chart","magnifier"), ("suit","a54c67","megaphone","bars"),
    ("suit","54348f","microphone","speech"), ("vest","8b4759","layout","palette"),
    ("jacket","426390","palette","clipboard"), ("hoodie","5b5786","film","screen"),
    ("vest","aa6049","sofa","plan"), ("casual","925347","megaphone","document"),
    ("work","397273","cube","pen"), ("jacket","694882","stage","plan"),
    ("hoodie","453a90","sparkle","film"), ("vest","9d3b67","scissors","shirt"),
    ("jacket","386478","camera","sparkle"), ("casual","455ab0","palette","pen"),
    ("apron","7f463c","brush","palette"),
    # Healthcare & Life Sciences
    ("scrubs","268075","stethoscope","checklist"), ("suit","34776a","medical","clipboard"),
    ("coat","4a6957","network","chart"), ("coat","62568c","microscope","flask"),
    ("coat","467990","molecule","flask"), ("vest","766497","dna","speech"),
    ("jacket","477753","leaf","microscope"), ("coat","4e8b63","apple","clipboard"),
    ("scrubs","4469a1","tooth","medical"), ("coat","6c886e","pipette","leaf"),
    ("scrubs","385b9a","medical","clipboard"), ("coat","706597","medicine","mortar"),
    ("field","766646","binoculars","paw"), ("doctor","387c86","stethoscope","medical"),
    ("coat","427991","vials","microscope"),
    # Engineering & Skilled Trades
    ("work","41617e","gear","wrench"), ("hardhat","54745b","factory","chart"),
    ("work","42668d","gear","caliper"), ("work","477f82","fan","wrench"),
    ("highvis","bc693b","pylon","plug"), ("work","5b6a9c","circuit","bolt"),
    ("highvis","a7603e","bolt","pliers"), ("work","3d728a","chip","circuit"),
    ("jacket","384b83","rocket","plan"), ("coat","487c82","pulse","gear"),
    ("coat","71628f","cube","flask"), ("highvis","a7553c","hammer","brick"),
    ("work","34718a","pipe","pliers"), ("hardhat","526b91","bridge","plan"),
    ("field","5d8049","water","leaf"),
    # Education, Policy & Society
    ("vest","835380","speech","heart"), ("suit","586b8a","chart","globe"),
    ("vest","36706f","heart","medical"), ("academic","554176","book","board"),
    ("suit","524e8c","people","clipboard"), ("vest","555b8c","government","document"),
    ("casual","52759a","board","checklist"), ("vest","82566e","compass","speech"),
    ("casual","775290","blocks","board"), ("jacket","9b5865","people","heart"),
    ("vest","44728a","people","magnifier"), ("jacket","52754c","map","buildings"),
    ("vest","4f6381","clipboard","speech"), ("field","856147","artifact","brush"),
    ("uniform","435b79","radio","badge"),
]

# Each drawing uses a five-color palette: dark outline, metal, gold, cyan, red.
ICONS = {
    "chip":"..1.1.. / .12221. / 1224221 / .12421. / 1222221 / .1.1.1.",
    "flask":"..111.. / ...4... / ..141.. / .14441. / 1444441 / .11111.",
    "bars":"1...... / 1....4. / 1..3.4. / 1..3.4. / 1.23.4. / 1111111",
    "database":".11111. / 1444441 / 1222221 / 1444441 / 1222221 / .11111.",
    "shield":".11111. / 1444441 / 1442441 / .14241. / ..141.. / ...1...",
    "key":"..111.. / .13331. / .13131. / ..131.. / ...333. / ...3.3.",
    "laptop":".11111. / .14441. / .14141. / .11111. / 1222221 / .11111.",
    "code":"....... / .4...4. / 4..2..4 / .4.2.4. / ...2... / .......",
    "server":".11111. / .12421. / .11111. / .12241. / .11111. / .12421.",
    "chart":"1111111 / 1222221 / 1222241 / 1242441 / 1424221 / 1111111",
    "network":"44...44 / .1...1. / ..111.. / ...1... / ..444.. / ..444..",
    "plan":"1111111 / 1444441 / 1411141 / 1414441 / 1414141 / 1111111",
    "calculator":".11111. / .14441. / .11111. / .12321. / .13231. / .11111.",
    "wrench":"12...21 / 122221. / .1221.. / ..121.. / ...121. / ....12.",
    "bug":"1.....1 / .15551. / 1551551 / .55155. / 1551551 / .15551.",
    "checklist":".11311. / .12221. / .14421. / .14241. / .14421. / .11111.",
    "layout":"1111111 / 1333331 / 1441221 / 1441221 / 1441221 / 1111111",
    "pen":".....5. / ....551 / ...521. / ..321.. / .321... / 12.....",
    "browser":"1111111 / 1331331 / 1444441 / 1414141 / 1444441 / 1111111",
    "plug":"..2.2.. / ..2.2.. / .11111. / .14441. / ..111.. / ...1...",
    "headset":"..111.. / .14441. / .1...1. / 41...14 / 41...14 / .....11",
    "screen":"1111111 / 1444441 / 1444441 / 1111111 / ...2... / ..222..",
    "terminal":"1111111 / 1444441 / 1424441 / 1442241 / 1444441 / 1111111",
    "keyboard":"....... / 1111111 / 1232321 / 1323231 / 1222221 / 1111111",
    "cash":".111111 / 1444241 / 1422241 / 1424241 / 111111. / .......",
    "clipboard":".11311. / .12321. / .12221. / .12121. / .12121. / .11111.",
    "magnifier":".111... / 14441.. / 14241.. / .1111.. / ....11. / .....11",
    "ledger":".11111. / .13221. / .13121. / .13221. / .13121. / .11111.",
    "scales":"...1... / 1333331 / 1..1..1 / 33.1.33 / .1.1.1. / ..111..",
    "book":"111.111 / 1331331 / 1321231 / 1331331 / 1321231 / .11111.",
    "speech":".11111. / 1222221 / 1244421 / 1222221 / .11111. / ..1....",
    "document":".1111.. / .12211. / .12221. / .12121. / .12221. / .11111.",
    "stamp":"..111.. / ..151.. / ..151.. / .15551. / 1111111 / 1555551",
    "umbrella":"..111.. / .14441. / 1444441 / ...1... / ...1... / ..11...",
    "card":"1111111 / 1555551 / 1111111 / 1552251 / 1555551 / 1111111",
    "camera":".111.1. / 1222221 / 1244421 / 1241421 / 1222221 / .11111.",
    "folder":"111.... / 1331111 / 1333331 / 1323331 / 1333331 / 1111111",
    "megaphone":".....11 / ..11441 / 1144441 / 1144441 / .1.1141 / .1...11",
    "microphone":"..111.. / ..141.. / ..141.. / .11111. / ...1... / ..111..",
    "palette":".1111.. / 135341. / 1443321 / 1522221 / .12211. / ..11...",
    "film":"1111111 / 1333331 / 1111111 / 1441441 / 1441441 / 1111111",
    "sofa":"....... / .11111. / 1533351 / 1533351 / .15551. / .1...1.",
    "cube":"...1... / ..131.. / .13331. / 1331441 / .13141. / ..111..",
    "stage":"1111111 / 1511151 / 1533351 / 1522251 / 1111111 / 1333331",
    "sparkle":"...3... / ...3... / .33333. / ...3... / ...3.4. / ....4.4",
    "scissors":"1.....1 / .1...1. / ..121.. / ...1... / .15.51. / ..1.1..",
    "shirt":".11.11. / 1441441 / 4411144 / ..144.. / ..144.. / ..111..",
    "brush":".....55 / ....551 / ...131. / ..131.. / .131... / 11.....",
    "stethoscope":"1...1.. / 1...1.. / .111... / ..1..41 / ..1..14 / ...11..",
    "medical":"1111111 / 1225221 / 1255521 / 1225221 / 1222221 / 1111111",
    "microscope":"..141.. / ...141. / ..141.. / .111.1. / ....11. / .11111.",
    "molecule":"44...55 / 4411155 / ..111.. / .1...1. / 33...44 / 33...44",
    "dna":"4....5. / .4335.. / ..45... / ..54... / .5334.. / 5....4.",
    "leaf":"....111 / ..11441 / .144141 / 1441441 / .14411. / 1.11...",
    "apple":"...4.4. / ..111.. / .15551. / 1555551 / 1555551 / .15151.",
    "tooth":".11.11. / 1221221 / 1222221 / .12221. / .12121. / ..1.1..",
    "pipette":"....111 / ...1441 / ..1441. / .1441.. / .111... / 4......",
    "medicine":"..111.. / ..121.. / .11111. / .13531. / .13331. / .11111.",
    "mortar":".....12 / ....12. / 1111111 / .14441. / ..111.. / .11111.",
    "binoculars":".11.11. / .14141. / 1441441 / 1411411 / .11111. / .......",
    "paw":".5.5.5. / .5.5.5. / 5.111.5 / ..151.. / .15551. / .11111.",
    "vials":".1.1.1. / .5.4.3. / .5.4.3. / .5.4.3. / .1.1.1. / 1111111",
    "gear":"..1.1.. / .12321. / 1331331 / .31113. / .12321. / ..1.1..",
    "factory":"....11. / 1...11. / 11..11. / 1311311 / 1333331 / 1111111",
    "caliper":"1111111 / 13..31. / 13..31. / 1....1. / 1....1. / .......",
    "fan":".11111. / 1422341 / 1434241 / 1443241 / 1422341 / .11111.",
    "pylon":"...1... / .11111. / ..1.1.. / .11111. / .1...1. / 1.....1",
    "circuit":"1111111 / 1344411 / 1411141 / 1441441 / 1434341 / 1111111",
    "bolt":"...33.. / ..33... / .33333. / ...33.. / ..33... / .33....",
    "pliers":"1.....1 / 11...11 / ..111.. / ..131.. / .11.11. / .1...1.",
    "rocket":"...1... / ..151.. / ..141.. / .11511. / .15151. / ..353..",
    "pulse":"1111111 / 1444441 / 1141411 / 1441441 / 1444441 / 1111111",
    "hammer":".11111. / .12221. / .11111. / ..13... / ..13... / ..11...",
    "brick":"1111111 / 1551551 / 1111111 / 1515551 / 1111111 / .......",
    "pipe":"111.... / 141.... / 141.... / 1411111 / 1444441 / 1111111",
    "bridge":"...1... / ..131.. / .13.31. / 13...31 / 1111111 / 1.....1",
    "water":"...4... / ..444.. / .44444. / .44244. / .44444. / ..111..",
    "heart":".55.55. / 5555555 / 5555555 / .55555. / ..555.. / ...5...",
    "globe":".11111. / 1442441 / 1422441 / 1444221 / 1442441 / .11111.",
    "board":"1111111 / 1444441 / 1424241 / 1442441 / 1111111 / .1...1.",
    "people":".3.4.5. / .3.4.5. / ....... / 3344455 / 3.4.4.5 / .3.4.5.",
    "government":"...1... / ..131.. / .13331. / .1.1.1. / .1.1.1. / 1111111",
    "compass":".11111. / 1222251 / 1225521 / 1442221 / 1422221 / .11111.",
    "blocks":"....... / .1331.. / .1331.. / 1111111 / 1441551 / 1111111",
    "map":"11..11. / 1411411 / 1421441 / 1441241 / 1411441 / 11..111",
    "buildings":"..111.. / 1.131.1 / 1113111 / 1313131 / 1313131 / 1111111",
    "artifact":"..111.. / ..131.. / .13331. / 1333331 / 1313131 / .11111.",
    "radio":".....1. / ..1111. / ..1341. / ..1331. / ..1311. / ..1111.",
    "badge":"..333.. / .13331. / 1333331 / .13331. / .13131. / .11.11.",
}

CELL = 48
COLUMNS = 10
WIDTH, HEIGHT = COLUMNS * CELL, 9 * CELL
PIXELS = bytearray(WIDTH * HEIGHT * 4)
OUTLINE = "242138"
SKIN = ["ab624e", "f3bd92", "854a42", "cb875c", "ae7355", "f1a989"]
HAIR = ["262234", "3d2840", "563327", "201d29", "533a31", "a95b42", "403440"]
ORIGIN = (0, 0)


def rgb(color):
    return bytes.fromhex(color)


def shade(color, offset):
    return bytes(max(0, min(255, n + offset)) for n in rgb(color)).hex()


def rect(x, y, width, height, color):
    base_x, base_y = ORIGIN
    pixels = (rgb(color) + b"\xff") * width
    for row in range(y, y + height):
        index = ((base_y + row) * WIDTH + base_x + x) * 4
        PIXELS[index:index + len(pixels)] = pixels


def icon(name, x, y, scale=2):
    palette = ["", OUTLINE, "e7e6f1", "ffcb68", "63d8d1", "ef7784"]
    for row, line in enumerate(ICONS[name].split(" / ")):
        for column, cell in enumerate(line):
            if cell != ".":
                rect(x + column * scale, y + row * scale, scale, scale, palette[int(cell)])


def portrait(index, outfit, clothing, first, second):
    skin = SKIN[index % len(SKIN)]
    hair = HAIR[(index // 2 + index) % len(HAIR)]
    long_hair = index % 5 in (0, 1)
    trousers = shade(clothing, -44)
    # Small occupational motif behind the shoulder, and a held prop in front.
    icon(second, 36, 14, 1)
    if long_hair:
        rect(13, 13, 22, 15, OUTLINE)
        rect(15, 15, 18, 11, hair)
    # Boots, legs, body and arms.
    rect(15, 38, 19, 7, OUTLINE)
    rect(16, 40, 7, 4, trousers)
    rect(26, 40, 7, 4, trousers)
    rect(15, 43, 8, 2, "37324b")
    rect(26, 43, 8, 2, "37324b")
    rect(13, 25, 23, 15, OUTLINE)
    rect(10, 29, 5, 8, OUTLINE)
    rect(34, 28, 5, 9, OUTLINE)
    rect(14, 26, 21, 13, clothing)
    rect(11, 30, 4, 4, shade(clothing, -24))
    rect(34, 29, 4, 5, shade(clothing, -24))
    rect(11, 34, 4, 2, skin)
    rect(34, 34, 4, 2, skin)
    rect(16, 28, 16, 2, shade(clothing, 25))
    rect(15, 37, 19, 2, shade(clothing, -22))
    if outfit in ("coat", "doctor", "suit", "academic", "vest"):
        rect(20, 26, 9, 13, "e9e5ed" if outfit in ("suit", "vest") else shade(clothing, -30))
        if outfit in ("coat", "doctor"):
            rect(15, 26, 6, 13, "f3f5ef")
            rect(28, 26, 6, 13, "f3f5ef")
            rect(16, 32, 4, 1, "a4aabc")
            rect(29, 35, 4, 1, "a4aabc")
        if outfit in ("suit", "academic"):
            rect(23, 28, 3, 9, shade(clothing, 22))
    if outfit in ("hoodie", "scrubs", "jacket", "field", "work", "apron"):
        rect(21, 27, 8, 2, shade(clothing, -32))
        rect(23, 29, 4, 2, shade(clothing, -32))
        if outfit == "hoodie":
            rect(20, 35, 10, 3, shade(clothing, -18))
        if outfit == "apron":
            rect(19, 30, 12, 9, "d4a785")
    if outfit == "highvis":
        rect(16, 27, 3, 12, "f6c55f")
        rect(30, 27, 3, 12, "f6c55f")
        rect(16, 35, 17, 2, "ece5ca")
    if outfit in ("uniform", "scrubs"):
        rect(29, 28, 3, 3, "efd17f" if outfit == "uniform" else "d7f3f0")
    # Face, distinct hair silhouettes and occasional glasses.
    rect(15, 8, 20, 15, OUTLINE)
    rect(17, 6, 16, 3, OUTLINE)
    rect(18, 22, 14, 3, OUTLINE)
    rect(21, 24, 8, 3, shade(skin, -22))
    rect(16, 10, 18, 12, skin)
    rect(19, 22, 12, 2, skin)
    rect(17, 16, 2, 5, shade(skin, -20))
    rect(31, 16, 3, 5, shade(skin, -20))
    rect(18, 7, 14, 3, hair)
    rect(16, 9, 18, 4, hair)
    rect(16, 12, 4 + index % 4, 4, hair)
    rect(30, 12, 4, 3, hair)
    if index % 6 == 4:
        rect(20, 5, 11, 3, hair)
    if index % 5 == 0:
        rect(20, 16, 5, 1, OUTLINE)
        rect(27, 16, 5, 1, OUTLINE)
        rect(24, 17, 4, 1, OUTLINE)
    rect(21, 17, 2, 2, OUTLINE)
    rect(28, 17, 2, 2, OUTLINE)
    rect(23, 21, 4, 1, shade(skin, -45))
    if outfit in ("hardhat", "highvis", "uniform"):
        cap = "f6bd4e" if outfit != "uniform" else shade(clothing, -24)
        rect(16, 6, 18, 5, OUTLINE)
        rect(17, 7, 16, 4, cap)
        rect(14, 10, 22, 3, OUTLINE)
        rect(15, 10, 20, 2, cap)
    if outfit == "doctor":
        rect(19, 27, 2, 7, OUTLINE)
        rect(29, 27, 2, 6, OUTLINE)
        rect(20, 33, 6, 2, OUTLINE)
        rect(28, 32, 4, 4, "70bac3")
    icon(first, 3 if index % 2 == 0 else 31, 32)


def png_chunk(kind, data):
    return struct.pack(">I", len(data)) + kind + data + struct.pack(">I", zlib.crc32(kind + data))


assert len(ROLES) == 90
for index, role in enumerate(ROLES):
    ORIGIN = (index % COLUMNS * CELL, index // COLUMNS * CELL)
    portrait(index, *role)

rows = b"".join(b"\0" + PIXELS[i:i + WIDTH * 4] for i in range(0, len(PIXELS), WIDTH * 4))
header = struct.pack(">2I5B", WIDTH, HEIGHT, 8, 6, 0, 0, 0)
output = b"\x89PNG\r\n\x1a\n" + png_chunk(b"IHDR", header) + png_chunk(b"IDAT", zlib.compress(rows, 9)) + png_chunk(b"IEND", b"")
Path(__file__).resolve().parents[1].joinpath("art/career-portraits.png").write_bytes(output)
