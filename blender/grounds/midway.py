"""Midway reliefs in the local frames of exhibits/plan.js.

Positive y runs from the avenue into the lot. The 1893 concessions were staged
settings. Their advertising and ornament describe the fair's own displays.
No fixtures are inferred to be typical of the countries they purported to show.
"""
from math import pi, sin, cos, sqrt

BOTH = (-1, 1)


def _arc(k, x, y, z, r, thickness, m, rise=0, steps=18):
    # Wedge joints, including the pointed profiles of the two historicist gates.
    def edge(i, R):
        a = pi*i/steps
        return (x+R*cos(a), y, z+R*sin(a)+rise*(1-abs(cos(a))))
    for i in range(steps):
        k.prism([edge(i, r), edge(i, r+thickness), edge(i+1, r+thickness),
                 edge(i+1, r)], (0, .56, 0), m[i % len(m)])


def _column(k, x, y, z, h, r, m, trim):
    k.rod((x, y, z), (x, y, z+h), r, m, r*.88)
    for t, w, a in ((.025, 1.5, 1.5), (.08, 1.45, 1), (.91, 1, 1.58), (.97, 1.55, 1.55)):
        k.rod((x, y, z+t*h-.025*h), (x, y, z+t*h+.025*h), w*r, trim, a*r)


def _pane(k, x, y, z, w, h, trim, cols=3, rows=3):
    k.box(x, y, z, w+.43, .42, h+.5, trim)
    k.box(x, y-.22, z, w, .12, h, 'glass')
    for i in range(1, cols):
        k.box(x+w*(i/cols-.5), y-.32, z, .12, .13, h, trim)
    for i in range(1, rows):
        k.box(x, y-.32, z+h*(i/rows-.5), w, .13, .11, trim)
    k.box(x, y-.18, z-h/2-.22, w+1, .86, .25, trim)


def _rose(k, x, y, z, r, metal='brass', color='opal', n=8):
    k.rod((x, y+.26, z), (x, y, z), r, metal, n=16)
    k.rod((x, y, z), (x, y-.06, z), .81*r, color, n=16)
    for i in range(n):
        a = 2*pi*i/n
        k.rod((x, y-.07, z), (x+.86*r*cos(a), y-.07, z+.86*r*sin(a)), .046*r, metal, n=5)
    k.ball(x, y-.07, z, .21*r, .14*r, .21*r, metal, 8)


def _china(k):
    k.site('Chinese theater', 'Twin theatre towers', ['PW-N198', 'SH-521', 'DC-N54', 'BF-866'],
           'Compare the open arches, projecting eaves and flags in the two entrance photographs. '
           'The joinery and colors of the railings and lanterns are inferred.',
           (-23, -81, 18), (0, 10, 36), 54)
    # Open arcade above the ticket board and a shallow crossed lattice.
    for i in range(-3, 4):
        _column(k, i*4.65, 7, 19.67, 7, .24, 'maroon', 'brass')
    for z in (19.88, 21.9, 25.8):
        k.box(0, 6.77, z, 29.3, .5, .31, 'mahogany')
    for j in range(-6, 6):
        for d in BOTH:
            k.rod((2.325*j, 6.67, 20.89-d), (2.325*(j+1), 6.67, 20.89+d), .092, 'red', n=5)
    for i in range(-2, 4):
        x = (i-.5)*4.65
        k.rod((x, 6.74, 25.9), (x, 6.74, 24.46), .05, 'iron')
        k.ball(x, 6.74, 24.1, .66, .65, .91, 'lamp' if i%2 else 'red')
        for z in (23.31, 24.89):
            k.box(x, 6.74, z, .71, .67, .17, 'brass')
    for s in BOTH:
        x = s*23.5
        for u in (-7.64, 7.64):
            _column(k, x+u, 5.93, 1.05, 27.34, .51, 'maroon', 'gold')
        for h in (3.25, 12.71, 17.46, 26.2):
            k.box(x, 5.81, h, 15.8, 1.08, .39, 'mahogany')
        for u in (-2.8, 2.8):
            for j in (-1, 0, 1):
                k.box(x+u+1.35*j, 5.66, 21.78, .13, .22, 7.4, 'maroon')
        z = 30
        for i in range(6):
            w, h = 15-i*1.74, 8.21-.47*i
            y = 14.5-w/2
            for b in (-.49, 0, .49) if i<3 else (-.49, .49):
                k.box(x+b*w, y, z+h/2, .27, .42, h, 'maroon')
            k.box(x, y-.08, z+h-.2, w+.44, .5, .34, 'teal')
            k.fine(True)
            for j in range(6):
                u = x+(w+2.48)*(j/6-.5)
                k.rod((u, y-1.3, z+.2), (u+(w+2.48)/6, y-1.3, z+1.08), .057, 'brass', n=4)
            for b in (-.25, .25) if i<3 else (0,):
                r = .346*w*(.5 if i<3 else 1)
                _arc(k, x+b*w, y-.16, z+h-.53-r, r, .18, ['ochre'], steps=10)
            k.fine(False)
            z += h


def _kilauea(k):
    k.site('Panorama of Kilauea', 'The panorama bandstand', ['DC-N174', 'PW-N197', 'RM-N137'],
           'A domed kiosk stood in front of the polygonal panorama. The photographs guide the '
           'bands and silhouette. The individual braces and their spacing are reconstructed.',
           (-47, -41, 11), (-13, 19, 21), 48)
    for i in range(8):
        a, b = i*pi/4, (i+1)*pi/4
        def at(t, r, z):
            return (-24+r*cos(t), 11+r*sin(t), z)
        for z, r in ((2, 7.2), (4.14, 7.42), (14.24, 9), (15.99, 9.04), (17.16, 8.71)):
            k.rod(at(a, r, z), at(b, r, z), .17, 'bronze')
        for t, u in ((a, b), (b, a)):
            k.rod(at(t, 7, 10.89), at(t+.47*(u-t), 6.5, 14.35), .19, 'bronze')
        for z in (5.33, 11.01, 12.97):
            k.rod(at(a, 7, z), at(a, 7, z+.28), .47, 'brass')
        k.fine(True)
        for j in range(7):
            t = a+(b-a)*(j+.5)/7
            k.box(*at(t, 8.31/cos(t-(a+b)*.5), 15.14), .4, .48, 1.34, 'mahogany', (a+b)*.5)
        for j in range(1, 6):
            t = j*pi/13
            k.rod(at(a, 8.41*cos(t), 17.6+10*sin(t)), at(b, 8.41*cos(t), 17.6+10*sin(t)), .103, 'brass')
        k.fine(False)
    for j in range(-8, 9):
        _rose(k, j*4, 19.68, 14.72, .51, 'bronze', 'ochre', 6)
    for s in BOTH:
        for x in (9.61, 32.8):
            _column(k, s*x, 19.64, 0, 13.1, .62, 'stone', 'ivory')
        k.box(s*21, 19.53, 12.66, 22, 1.25, .63, 'ivory')
        k.fine(True)
        for x in range(11, 33):
            k.box(s*x, 19.76, 12.09, .57, 1.02, .61, 'stone')
        k.fine(False)


def _algeria(k):
    k.site('Algeria and Tunis', 'Theatre windows and shades', ['DC-N173', 'PW-N222', 'SH-517', 'BF-867'],
           'Five round-headed windows face the fountain. The corner bays carry a pair each. '
           'The frames and tile reliefs extrapolate from the photograph’s pale borders.',
           (22, -26, 24), (48, 46, 24), 47)
    for i in range(-2, 3):
        x = 50+i*4.75
        _arc(k, x, 45.29, 30.71, 1.59, .47, ['stone', 'ivory'], steps=13)
        for s in BOTH:
            _column(k, x+1.82*s, 45.46, 24, 6.78, .24, 'ivory', 'stone')
        k.box(x, 45.42, 27.81, .13, .28, 6, 'bronze')
        k.box(x, 45.43, 24.07, 4.17, .86, .39, 'staff')
    for s in BOTH:
        u = 50+39*s
        for dx in BOTH:
            x = u+dx*2.67
            _arc(k, x, 44.29, 31.51, 1.59, .48, ['ivory', 'stone'], steps=13)
            for side in BOTH:
                _column(k, x+1.84*side, 44.5, 24.8, 6.75, .24, 'ivory', 'stone')
            k.box(x, 44.49, 24.92, 4.28, .82, .38, 'ivory')
        for z in (23.85, 35.21, 38.9):
            k.box(u, 44.93, z, 21.96, .61, .36, 'stone')
        for wing in BOTH:
            for z in (20.15, 36.22):
                _rose(k, u+wing*8.93, 44.76, z, 1, 'ochre', 'teal')
        k.fine(True)
        for j in range(41):
            k.box(u+(j-20)*.54, 44.94, 38.39, .31, .59, .65, 'ivory')
        for j in range(44):
            x = u+(j-21.5)*.45
            k.rod((x, 33.92, 10.19), (x, 33.92, 9.57+.11*cos(j*pi)), .038, 'canvas', n=5)
        k.fine(False)
    for z in (22.8, 34.79):
        k.box(50, 45.78, z, 27.6, .83, .4, 'stone')
    for i in (-1, 0, 1):
        _arc(k, 50+13.55*i, 45.32, 10.7, 6.04, .55, ['ivory', 'shade'], steps=23)
    k.fine(True)
    for j in range(-26, 27):
        k.box(50+j*.8, 45.48, 35.64, .33, 1.37, .72, 'stone')
    for j in range(59):
        x = 29+42*(j+.5)/59
        k.rod((x, 30.85, 10.1), (x, 30.85, 9.5), .057, 'teal' if j%2 else 'canvas', n=5)


def _java(k):
    k.site('Javanese settlement', 'Woven house panels', ['PW-N204', 'DC-N94', 'BC-104', 'RM-N179'],
           'A close view shows stepped diamonds in the woven wall. The alternating strips here '
           'interpret that weave and the cut thatch. House spacing along the lane is approximate.',
           (48, 55, 6.5), (66, 78, 7.3), 48)
    # Keep the 50 ft cross lane and the centre stage path unobstructed.
    for s in BOTH:
        x = 65*s
        for u in (-14.4, -4.8, 4.8, 14.4):
            for j in BOTH:
                k.box(x+u+j*2.23, 79.16, 6.91, .22, .81, 8.74, 'timber')
            k.box(x+u,79.41,6.85,4.28,.43,8.59,'oak')
            for z in (4.68, 9.02):
                for j in range(-6, 7):
                    for l in range(-6, 7):
                        step = abs(j)+abs(l)
                        m = ('timber', 'ochre', 'ivory', 'oak', 'canvas', 'oak')[step % 6]
                        y = 79.19
                        a, b = x+u+j*.323, z+l*.323
                        k.face([(a-.16, y, b-.16), (a+.16, y, b-.16), (a+.16, y, b+.16), (a-.16, y, b+.16)], m)
                k.fine(True)
                for l in range(-12, 13):
                    k.box(x+u, 79.172, z+l*.166, 4.26, .032, .026, 'ochre')
                k.fine(False)
        for j in (-1, 1):
            k.box(x+j*2.06, 79.38, 6.28, .31, .51, 7.41, 'timber')
            _pane(k, x+9.6*j, 79.42, 7.72, 3.46, 4.08, 'timber', 4, 1)
            k.box(x+9.6*j, 78.99, 5.47, 5.22, .84, .36, 'oak')
            k.rod((x+17*j, 74, 8.21), (x+17*j, 70.3, 11.57), .17, 'timber', n=6)
        k.box(x, 79.25, 10.17, 5.18, .67, .55, 'ochre')
        k.fine(True)
        for i in range(181):
            u = i*.235-21.15
            length = .55+.84*abs(cos(i*2.017))
            k.rod((x+u, 69.54, 11.37), (x+u+.17*sin(i), 69.22, 11.37-length), .081,
                  ('ochre', 'oak', 'canvas', 'timber')[i%4], .026, n=4)
        k.fine(False)


def _japan(k):
    k.site('Japanese bazaar', 'Gallery of lanterns', ['BC-113'],
           'The Official Views show strings of lanterns above the bazaar and ceramic displays '
           'beside the entrance. The painted decoration and roof courses are illustrative.',
           (6, -22, 9.4), (0, 7, 12), 49)
    for s in BOTH:
        for x in (4.95, 8.65):
            for z in (1.12, 7.32, 10.11):
                k.box(s*x, 4.8, z, 1.14, 1.12, .23, 'brass')
        for x in (5.15, 7.1, 8.65):
            k.box(s*x, 4.4, 16.48, .64, 1.3, .36, 'mahogany')
            k.box(s*x, 4.23, 16.85, 1.37, 1.76, .39, 'red')
        for dx in (-6.39, 0, 6.39):
            x = s*23+dx
            for i in range(-3, 4):
                k.rod((x+i*.76, 4.84, 7.9), (x+i*.76, 4.84, 7.31+.25*abs(i)/3), .045, 'blue', n=5)
            k.box(x, 5.29, .74, 5.23, .21, .73, 'maroon')
            k.box(x, 5.12, .74, 4.85, .18, .54, 'ochre')
        for z in (10.38, 11.7, 16.3):
            k.box(s*4.44, 4.08, z, 9.69, .81, .17, 'mahogany')
    for layer in range(3):
        for i in range(-4, 5):
            x, y, z = i*1.82+.21*(layer%2), 5.15+3.26*layer, 14.1+.48*cos(i*4+layer*2)
            for v in (-.38, .52):
                k.rod((x, y, z+v), (x, y, z+v+.081), .371, 'maroon', n=10)
            k.fine(True)
            for j in range(-2, 3):
                k.rod((x, y, z+j*.129), (x, y, z+j*.129+.024), .497-.014*j*j, 'oak', n=10)
            k.fine(False)
    k.fine(True)
    for i in range(-18, 19):
        t = i/18
        k.line([(11.28*t, 1.41, 18.49+.52*t*t), (9.19*t, 4.1, 18.96+.36*t*t),
                (7.59*t, 6.5, 19.8+.19*t*t), (7.59*t, 10.8, 22.68)], .081, 'slate', n=6)


def _libbey(k):
    k.site('Libbey Glass Works', 'The glassworks arch', ['PW-N201', 'RM-N201', 'BF-841'],
           'The Libbey name surmounts the concentric entrance arch between the striped kiosks. '
           'The relief of the arch stones and the window tracery are estimated.',
           (12, -33, 10), (0, 13, 19.8), 52)
    _arc(k, 0, 11.54, 14, 8.04, .46, ['ivory', 'stone'], steps=39)
    _arc(k, 0, 11.49, 14, 9.6, .62, ['shade', 'ivory'], steps=31)
    _arc(k, 0, 11.39, 14, 11.86, .86, ['ivory', 'stone'], steps=31)
    for s in BOTH:
        for x in (8.5, 9.5, 10.6, 11.76):
            for z in (2.18, 2.8, 12.69, 13.12):
                k.rod((s*x, 11.98, z), (s*x, 11.98, z+.43), .58, 'stone' if z<3 else 'ivory', n=12)
        _rose(k, 14.94*s, 11.61, 33.2, 1.29, 'bronze', 'sky')
        for x in (63, 72, 81):
            _rose(k, s*x, 18.58, 19.75, 2.36, 'ivory', 'glass', 12)
        for i in range(4):
            x = s*(20+i*5.58)
            k.box(x, 15.75, 28.02, 4.86, 1.67, .61, 'stone')
            for j in BOTH:
                k.box(x+j*1.33, 15.57, 27.29, .57, 1.32, .98, 'ivory')
    k.fine(True)
    for h in (28.1, 37.41):
        for i in range(-23, 24):
            k.box(i*.73, 11.74, h, .43, .93, .38, 'ivory')
    for j in range(23):
        a = (j+.5)*pi/23
        _rose(k, 11*cos(a), 11.39, 14+11*sin(a), .42, 'stone', 'ivory', 6)


def _diving(k):
    k.site('United States Submarine Diving Exhibit', 'Pump balcony and pay window', ['DC-N179', 'PW-N201'],
           'The painted marine scene spans two doors. A balcony above them carries the air '
           'pump. Joins in the clapboard siding and metalwork are reconstructed.',
           (-13, -35, 8), (1, 7, 15), 48)
    for s in BOTH:
        for i in range(23):
            x = s*15.19
            k.box(x, 6.94, 11.33+.66*i, 6.75, .19, .11, 'oak')
        _pane(k, 15.42*s, 6.71, 20.41, 3.65, 6.51, 'ivory', 2, 2)
        for v in BOTH:
            x = 16.68*s+v*2.28
            k.rod((x, 7.11, 32.78), (16.68*s, 9.4, 35.88), .137, 'bronze')
        for z in (26.74, 32.57):
            k.box(16.68*s, 9.4, z, 5.43, 5.27, .38, 'ivory')
        k.rod((2.39+s*5.14, 6.81, 10.6), (2.39+s*5.14, 2.74, 12.57), .17, 'iron')
    for h in (14.33, 16.35):
        k.box(2.39, 2.38, h, 10.62, .22, .13, 'brass')
    k.box(0, 6.64, 27.51, 24.74, .83, .32, 'mahogany')
    _arc(k, 15.27, 1.82, 7.08, 1.21, .26, ['brass', 'ochre'])
    k.fine(True)
    for i in range(11):
        x = -1.76+i*.83
        k.line([(x-.35, 2.38, 15.33), (x, 2.38, 14.63), (x+.35, 2.38, 15.33),
                (x, 2.38, 16.04), (x-.35, 2.38, 15.33)], .046, 'iron', n=5)
    for j in range(-10, 11):
        k.box(1.26*j, 6.72, 26.44, .56, .62, .67, 'ivory')


def _cairo(k):
    k.site('Cairo Street', 'Screens and corbels', ['PW-N215', 'DC-N168', 'P2-103'],
           'Deep brackets supported timber screens above the shops. These upper bays draw on '
           'the procession photographs. Their placement along the reconstructed street is provisional.',
           (75, -39, 12), (100, 5, 19), 44)
    for s in BOTH:
        x = 103*s
        for n in (-1, 0, 1):
            u = x+4*n
            # The mashrabiyya is over an existing window, with a recessed
            # sill, an inset band of little turned balusters and an eyebrow.
            for z in (15.12, 16.63, 23.34, 26.58, 27.43):
                k.box(u, 2.82, z, 4.1, .71, .24, 'mahogany')
            for i in BOTH:
                _column(k, u+i*1.84, 2.81, 16.6, 10.15, .15, 'timber', 'oak')
            for i in range(-3, 4):
                k.box(u+.47*i, 2.78, 15.89, .14, .19, 1.41, 'ochre')
            k.fine(True)
            for j in range(7):
                for i in range(3):
                    a = u-1.53+i*1.02
                    b = 16.85+j*.91
                    for t in BOTH:
                        k.rod((a, 2.69, b+.45+t*.45), (a+1.02, 2.69, b+.45-t*.45), .043, 'oak', n=4)
            for j in range(6):
                k.box(u, 2.794, 23.68+j*.47, 3.47, .32, .17, 'ochre')
            k.fine(False)
        for i in range(-3, 4):
            u = x+2*i
            k.rod((u, 5.88, 10.81), (u, 2.98, 14.37), .23, 'timber', n=6)
            for j in range(4):
                k.box(u, 3.36+.49*j, 13.87-.44*j, .57, 1.22, .5, 'oak')
        for z, w, d, m in ((28.83, 14.2, 5, 'mahogany'), (29.17, 15, 5.6, 'ochre'), (29.61, 16, 6.1, 'timber')):
            k.box(x, 4.67, z, w, d, .44, m)
        k.fine(True)
        for j in range(-11, 12):
            k.box(x+j*.61, 2.47, 28.44, .29, 1.62, .58, 'oak')
        k.fine(False)
    # Banded arch precedents in DC-N168, not a measured portal.
    _arc(k, 0, 2.36, 12.57, 9.63, .94, ['stone', 'mahogany'], 1.94, 25)
    for s in BOTH:
        for i in (14, 18, 22):
            _rose(k, s*i, 2.6, 28.1, .79, 'mahogany', 'sky')
            _arc(k, s*i, 2.56, 25.41, 1.43, .32, ['stone', 'ivory'], steps=9)
    for z in (40.32, 57.12, 72.24):
        for i in range(24):
            a = 2*pi*i/24
            k.rod((-45+7.2*cos(a), 61+7.2*sin(a), z+.24),
                  (-45+9*cos(a), 61+9*sin(a), z+3.9), .39, 'ivory', .62, n=5)


def _irish(k):
    k.site('Irish Village and Blarney Castle', 'The Blarney arch', ['P2-093', 'DC-N170'],
           'Two narrow towers flank the pointed gateway to this Irish Village. The projecting '
           'courses and voussoirs are estimates. Donegal Castle was a separate attraction.',
           (16, -55, 10), (-9, 5, 21), 48)
    for r, z, rise, m in ((17.04, 5, 6.4, ['granite', 'shade']), (15.19, 5.13, 6.13, ['stone', 'granite']),
                         (13.48, 4.67, 5.72, ['shade', 'stone'])):
        _arc(k, -14, 3.22, z, r, .67, m, rise, 34)
    for s in BOTH:
        x = -14+22*s
        for z, r, h in ((.01, 4.56, 2.1), (4, 4.24, .41), (12, 4.28, .65),
                        (28.42, 4.31, .77), (39.5, 4.37, .76), (43.59, 5.26, .59)):
            k.rod((x, 8, z), (x, 8, z+h), r, 'granite', n=16)
        for j in BOTH:
            k.box(x+.81*j, 3.89, 34.56, .36, .83, 4.9, 'granite')
        k.box(x, 3.93, 37.1, 2.28, .88, .48, 'stone')
        k.box(x, 3.92, 32.04, 2.31, .81, .55, 'stone')
        k.fine(True)
        for i in range(8):
            a = i*pi/4
            k.rod((x+3.71*cos(a), 8+3.71*sin(a), 39.35),
                  (x+4.8*cos(a), 8+4.8*sin(a), 42.72), .42, 'shade', .72, n=6)
        for i in range(16):
            z = 13.47+1.39*i
            if not 28.2<z<29.3:
                k.rod((x, 8, z), (x, 8, z+.072), 4.014, 'shade', n=8)
        k.fine(False)
    for z in (29, 33.1):
        k.box(-14, 3.38, z, 32, .76, .44, 'granite')
    k.box(-14, 3.31, 10.05, 21.16, .76, 3.53, 'ivory')
    k.text('CEAD MILE FAILTE', (-14, 2.86, 10.05), 1.86, 'timber')
    for i in range(-7, 8):
        k.box(31+3*i, 66.36, 52.78, 1.83, 1.49, 1.95, 'granite')
    for x in (21, 45):
        for i in range(-5, 6):
            k.box(x+2*i, .8, 9.99, 1.99, .15, .66, 'maroon' if i%2 else 'ivory')


def _german(k):
    k.site('German Village', 'Timber ticket bays', ['P2-099', 'P2-100', 'BC-101'],
           'The ticket houses flank an arched gateway painted with an eagle. The carved beams '
           'and the depth of the dormer above it are interpretations of the street view.',
           (-25, -61, 9), (0, 6, 24), 47)
    _arc(k, 0, 4.82, 11.02, 13.7, .81, ['timber', 'oak'], steps=33)
    for s in BOTH:
        x = s*20.6
        for u in BOTH:
            k.box(x+u*5.74, 3.16, 8.22, .81, 1.26, 16.44, 'timber')
            k.box(x+u*5.74, 4.02, 20.48, .81, 1.26, 9.88, 'timber')
            k.rod((x+u*5.81, 2.9, 9.56), (x+u*.32, 2.89, 14.23), .35, 'mahogany', n=5)
            k.rod((x+u*6.93, 2.49, 26.03), (x+u*5.01, 6.84, 30.32), .32, 'timber', n=6)
        k.face([(x-7, 2.28, 26.12), (x+7, 2.28, 26.12),
                (x+7, 7, 30.15), (x-7, 7, 30.15)], 'clay')
        k.box(x, 2.61, 25.68, 14.16, 2.76, .64, 'mahogany')
        k.box(x, 3.18, 14.41, 11.85, .76, 2.36, 'ivory')
        k.text('TICKET OFFICE', (x, 2.74, 14.41), 1.29, 'mahogany')
        for t in BOTH:
            k.rod((x+t*5.24, 3.57, 15.03), (x-t*5.24, 3.57, 19.42), .22, 'timber', n=6)
        for i in range(-2,3):
            for t in BOTH:
                k.rod((x+1.68*i-1.12*t, 3.83, 19), (x+1.68*i+1.12*t, 3.83, 22.16),
                      .093, 'ivory', n=5)
        k.fine(True)
        for i in range(-4, 5):
            k.box(x+1.26*i, 3.09, 15.93, .45, 2.03, .68, 'timber')
            k.rod((x+1.42*i, 2.31, 26.22), (x+1.42*i, 6.89, 30.21), .085, 'terra')
        for i in range(1, 8):
            z = 3.64+i*1.11
            k.box(x, 3.28, z, 8.94, .11, .087, 'mahogany')
        k.fine(False)
    # Gabled centre bay above the painted bird.
    k.box(0, 6.72, 43.29, 10.84, 4.42, 8.66, 'ivory')
    k.prism([(-5.42, 4.51, 47.61), (5.42, 4.51, 47.61), (0, 4.51, 54.3)], (0, 15.52, 0), 'timber')
    for s in BOTH:
        k.rod((s*5.96, 4.33, 47.21), (0, 4.33, 54.71), .51, 'timber')
        k.face([(s*6.16, 4.38, 47.04), (0, 4.38, 54.96), (0, 21, 54.96), (s*6.16, 21, 47.04)], 'clay')
        _pane(k, s*2.34, 4.38, 43.14, 3.58, 6.55, 'timber', 3, 4)
    _rose(k, 0, 4.29, 49.51, 1.23, 'oak', 'sky')


def _vienna(k):
    k.site('Old Vienna', 'Oriel over the Vienna gate', ['P2-106', 'P2-108', 'OV-109'],
           'An oriel projects above the painted eagle. The neighboring gables and window boxes '
           'follow the photographs, with the amount of projection and the paint scheme estimated.',
           (-29, -72, 16), (0, 5, 29), 48)
    _arc(k, 0, 5.81, 6.63, 11.22, 1.14, ['shade', 'granite'], 4.33, 28)
    for z, w in ((39.34, 15.65), (41.17, 14.96), (52.89, 15.43), (53.66, 16.72)):
        k.box(0, 4.98, z, w, 8.84, .43, 'timber')
    for i in range(-2, 3):
        x = 2.7*i
        _pane(k, x, 1.01, 46.88, 2.06, 9.15, 'oak', 2, 4)
        k.box(x, .83, 41.62, 2.27, .65, .48, 'oak')
        k.rod((x, 5.85, 35.82), (x, 1.31, 39.24), .34, 'timber')
    for s in BOTH:
        x = s*49
        h = 39 if s>0 else 32
        for i in BOTH:
            a = x+7*i
            k.box(a, 4.43, h-25.32, 8.16, 1.31, .61, 'granite')
            k.box(a, 4.45, h-16.42, 8.83, 1.21, .71, 'granite')
            for j in BOTH:
                k.box(a+3.7*j, 4.81, h-20.77, .64, .88, 8.54, 'ivory')
            for z in (h-13.84, h-5.14):
                k.box(a, 4.43, z, 8.19, 1.18, .41, 'shade')
        k.box(x, 4.87, h+2.52, 15.12, 1.33, .63, 'granite')
        _rose(k, x, 4.63, h+13.62, 1.41, 'shade', 'glass')
        k.fine(True)
        for i in range(12):
            for j in BOTH:
                k.rod((x+j*15.95, 4.55+1.33*i, h+.24),
                      (x+j*4, 4.55+1.33*i, h+19.54), .139, 'slate')
        k.fine(False)


def _arena(k):
    k.site('Hagenbeck’s arena', 'Frieze of the arena', ['P2-094'],
           'The upper frieze advertises lions and tigers. The paired entrance columns, '
           'louvred shutters and oculus use estimated profiles and colors.',
           (-48, -74, 9), (-16, 5, 21), 38)
    _rose(k, 0, .32, 39.46, 2.73, 'bronze', 'glass', 12)
    for s in BOTH:
        k.rod((s*22.1, .21, 35.24), (0, .21, 46.28), .61, 'ivory')
        for u in (14, 19):
            x = s*u
            for z, r, t in ((3.11, 1.92, 1.79), (4.11, 1.83, 1.76),
                            (27.61, 1.33, 1.64), (28.33, 1.54, 2.06)):
                k.rod((x, 2.22, z), (x, 2.22, z+.72), r, 'stone', t, n=16)
            k.box(x, 2.22, 29.2, 4.24, 4.23, .51, 'ivory')
            k.fine(True)
            for i in range(17):
                a = pi*i/16
                k.rod((x+1.606*cos(a), 2.22-1.606*sin(a), 4.36),
                      (x+1.21*cos(a), 2.22-1.21*sin(a), 27.74), .075, 'ivory', n=5)
            k.fine(False)
        if s < 0:
            k.text('LIONS ON HORSEBACK.   TIGERS ON VELOCIPEDES.',
                   (-51, 5.11, 29.42), 1.96, 'timber')
        k.box(51*s, 5.32, 31.81, 55.9, .75, .37, 'stone')
        k.fine(True)
        for j in range(43):
            k.box((24.1+1.28*j)*s, 5.09, 31.3, .56, .58, .75, 'ivory')
        k.fine(False)
        for i in range(3):
            x = s*(32+17.2*i)
            k.box(x, 6.24, 25.84, 13.88, .92, .55, 'ivory')
            k.fine(True)
            for z in range(9):
                for t in BOTH:
                    k.box(x+5.8*t, 5.98, 17.61+.91*z, 2.21, .31, .21, 'mahogany')
            k.fine(False)
    k.box(0, .24, 35.73, 46, 1.27, .64, 'stone')
    for j in range(-17, 18):
        k.box(j*1.25, .43, 34.72, .57, .71, .51, 'ivory')


def _palace(k):
    k.site('Moorish Palace', 'Balcony of the palace', ['RM-N180', 'P2-098'],
           'The upper windows, horizontal stripes and projecting balcony follow the avenue view. '
           'Widths, glazing bars and paint colors are inferred from the monochrome image.',
           (-55, -104, 22), (0, 11, 33), 42)
    for s in BOTH:
        x = s*89.5
        k.box(x, 8.71, 14.51, 89, 3.47, 29, 'staff')
        for i in range(10):
            k.box(x, 6.95, 1.47+2.89*i, 89, .32, .81, 'brick')
        for z in (12.54, 28.89):
            k.box(x, 6.92, z, 90, 1.8, .76, 'stone')
        for i in range(-3, 4):
            u = x+12.63*i
            _pane(k, u, 6.66, 6.14, 9.7, 9.42, 'mahogany', 3, 2)
            _pane(k, u, 6.61, 18.47, 6.6, 7.82, 'stone', 3, 3)
            k.rod((u, 6.54, 22.29), (u, 6.31, 22.29), 3.3, 'glass', n=20)
            _arc(k, u, 6.13, 22.29, 3.23, .87, ['brick', 'ivory'], steps=15)
            for t in BOTH:
                k.box(u+t*3.68, 6.34, 18.51, .86, .65, 7.93, 'ivory')
            k.box(u, 6.14, 14.36, 8.96, .96, .52, 'ivory')
            k.fine(True)
            for j in range(1, 6):
                a = pi*j/6
                k.rod((u, 6.26, 22.29), (u+3.3*cos(a), 6.26, 22.29+3.3*sin(a)), .088, 'stone', n=5)
            for t in BOTH:
                _rose(k, u+t*4.8, 6.62, 26, .63, 'ochre', 'teal', 6)
            k.fine(False)
        for i in (9.9, 20.31):
            _column(k, i*s, 3.28, 0, 20.27, .84, 'ivory', 'ochre')
    for z, d, h, m in ((20.36, 8.41, 1.34, 'stone'), (21.15, 8.92, .51, 'ivory'),
                       (24.05, 9, .39, 'brass')):
        k.box(0, 6.18, z, 44, d, h, m)
    for j in range(-21,22):
        k.box(j, 2.12, 22.49, .31, .43, 2.79, 'ivory')
    k.box(0, 8.87, 36.5, 44, 3.55, 30, 'staff')
    k.box(0, 6.92, 40.24, 44.34, 1.22, 5.37, 'maroon')
    k.text('MOORISH PALACE', (0, 6.26, 40.24), 4, 'ivory')
    for j in range(-2,3):
        x = 8.26*j
        _pane(k, x, 6.91, 47.11, 4.95, 4.94, 'timber')
        _pane(k, x, 6.82, 28.55, 5.54, 8.84, 'timber')
        k.rod((x, 7, 32.83), (x, 6.49, 32.83), 2.79, 'glass', n=16)
        _arc(k, x, 6.17, 32.83, 2.73, .97, ['ochre', 'ivory'], steps=13)
    for z in (37.55, 43.11, 51.71):
        k.box(0, 6.9, z, 45, 2.24, .77, 'ivory')


def _turkey(k):
    k.site('Turkish Village', 'A Street in Constantinople', ['PW-N209', 'OV-104'],
           'The pale advertising boards follow the avenue view. The drapery and patterned '
           'doors borrow from a closer view of the village. Their placement here is conjectural.',
           (17, -46, 12), (0, 7, 16), 44)
    k.box(0, 9.03, 12.5, 61, 11, 25, 'staff')
    for i in range(-12, 13):
        x = 2.44*i
        k.prism([(x-1, 3.41, 25), (x+1, 3.41, 25), (x+.72, 3.41, 26.59),
                 (x, 3.41, 27.47), (x-.72, 3.41, 26.59)], (0,1.31,0), 'stone')
    for z, phrase, size in [(22.3, 'A STREET IN CONSTANTINOPLE', 3.52), (17.46, 'TURKISH VILLAGE', 4.64)]:
        k.box(0, 3.32, z, 59, .72, 4.93, 'timber')
        k.box(0, 2.91, z, 58, .23, 4.4, 'ivory')
        k.text(phrase, (0, 2.73, z), size, 'maroon')
    k.box(0, 3.24, 7.52, 21, .81, 14.82, 'shadow')
    for s in BOTH:
        x = s*19.7
        k.box(x, 3.28, 7.55, 11.42, .83, 14, 'mahogany')
        for j in range(4):
            for i in range(-1, 2):
                u, z = x+3.4*i, 2.72+3.13*j
                k.line([(u-1.55, 2.82, z), (u, 2.82, z+1.48), (u+1.55, 2.82, z),
                        (u, 2.82, z-1.48), (u-1.55, 2.82, z)], .12, 'ochre', 5)
                k.fine(True)
                _rose(k, u, 2.71, z, .6, 'brass', 'teal', 4)
                k.fine(False)
        _column(k, s*11.7, 3, 0, 15, .83, 'stone', 'ochre')
        for i in range(12):
            k.line([(s*(6.16+i*.36), 2.44, .52), (s*(8.47+.13*i), 2.56, 5.56),
                    (s*(.39+i*.87), 2.63, 14.88)], .48, 'maroon' if i%2 else 'canvas')
        k.box(s*9.14, 2.43, 5.63, 2.82, 1.42, .65, 'brass')


def _bernese(k):
    k.site('Bernese Alps panorama', 'Lantern over the panorama', ['PW-N209'],
           'The view across the roofs suggests a raised lantern and flagstaff. '
           'The openings and the arrangement of the metal ribs are estimates.',
           (46, -53, 99), (0, 86, 70), 34)
    def at(i, r, z):
        return r*cos(i*pi/12), 90.5+r*sin(i*pi/12), z
    for z, r, t, h, m in ((61.56,69,69.7,1.39,'ivory'), (73.8,27.6,27.6,.81,'copper'),
                         (76,14,13,.89,'stone'), (76.87,12,12,7,'glass'),
                         (83.72,13,14,.64,'ivory'), (84.36,14,2,4,'slate'), (88, .42,.24,17,'oak')):
        k.rod((0,90.5,z), (0,90.5,z+h), r, m, t, n=24)
    for i in range(24):
        k.rod(at(i,69.51,63.17), at(i,26.92,74.28), .26, 'copper')
        k.rod(at(i,12,76.78), at(i,12,83.91), .49, 'ivory')
        k.rod(at(i,14,84.46), at(i,2,88.42), .16, 'copper')
        k.fine(True)
        for z in (78,82.77):
            k.rod(at(i,12.16,z), at(i+1,12.16,z), .17, 'ivory')
        for j in range(5):
            k.rod(at(i+j/5,68.55,60), at(i+j/5,69.25,61.77), .42, 'stone', .67, n=5)
        k.fine(False)
    k.ball(0,90.5,105,.68,.68,.8,'gold')


def _dahomey(k):
    k.site('Dahomey exhibit', 'The double timber gate', ['OV-110', 'BC-107'],
           'The two towers and painted sign framed a commercial staging of a West African village. '
           'The cross bracing and dimensions of the thatched caps are reconstructed.',
           (-12, -43, 9), (0, 6, 16), 43)
    for s in BOTH:
        x = 18*s
        for u in BOTH:
            for y in (3, 11):
                k.rod((x+u*4, y, 0), (x+u*4, y, 27), .48, 'timber')
            for z in (0, 9):
                k.rod((x+u*4, 2.68, z), (x-u*4, 2.68, z+9), .28, 'oak')
                k.rod((x+u*4, 3, z), (x+u*4, 11, z+9), .27, 'oak')
        for z in (9,18,22,26.6):
            k.box(x, 7, z, 10, 10, .47, 'timber')
        for j in range(-6,7):
            k.box(x+j*.72, 2.24, 20, .19, .38, 4, 'oak')
        for a,b in ((1,1),(-1,1),(-1,-1),(1,-1)):
            k.prism([(x+6*a,7+6*b,26.85), (x-6*b,7+6*a,26.85), (x,7,31.21)], (0,0,-.76), 'ochre')
        k.fine(True)
        for j in range(-34,35):
            k.rod((x+j*.17,1,26.62), (x+j*.16,.92,25.1+.46*sin(3*j)), .13, 'oak', .063, 4)
        k.fine(False)
    k.box(0, 5, 21, 28.47, 2.52, 6.53, 'timber')
    k.text('DAHOMEY VILLAGE', (0,3.67,21), 2.91, 'ivory')
    for z in (18.14, 23.92):
        k.box(0, 3.76, z, 28, .37, .17, 'canvas')


def _johore(k):
    k.site('Johore bungalow', 'Louvres under thatch', ['P2-101'],
           'The photograph shows a raised floor, screens and overhanging courses of thatch. '
           'The number of slats, battens and individual reeds is illustrative.',
           (21, -21, 8), (0, 20, 13), 44)
    k.box(0, 18.55, 13.76, 50.4, 1.15, .68, 'oak')
    for i in range(-2, 3):
        x = 10*i
        k.box(x, 18.47, 9.01, .5, .72, 10.32, 'timber')
        for z in (5.41, 12.39):
            k.box(x, 18.29, z, .71, .7, .33, 'canvas')
    for x in (-15,-5,5,15):
        k.box(x, 18.73, 6.1, 9.51, .8, 3.74, 'canvas')
        k.box(x, 18.51, 10.08, 9.36, .58, 4.63, 'shadow')
        for j in range(10):
            k.box(x,18.15,8.03+.45*j,9.27,.51,.23,'oak')
        for i in (-1,1):
            k.box(x+1.65*i,17.94,10.08,.19,.27,4.57,'timber')
        k.fine(True)
        for j in range(29):
            k.box(x+(j-14)*.32,18.23,6,.078,.18,3.61,'ochre')
        k.fine(False)
    k.box(0,18.5,4.21,50.34,1.48,.45,'timber')
    for i in range(-58,59):
        k.rod((i*.42,18.54,4.2), (i*.422,18.41,.15+.14*sin(i)), .28,
              ('timber','oak','ochre','oak')[i%4], .19, 5)
    for i in range(3):
        y,z = 14.86+6.36*i, 13.87+5.69*i
        k.prism([(-27.4,y,z),(27.4,y,z),(27.4,y+7.5,z+6.61),(-27.4,y+7.5,z+6.61)],
                (0,.41,-.84), 'ochre' if i%2 else 'oak')
        k.fine(True)
        for j in range(-155,156):
            x = j*.176
            k.rod((x,y+1.31,z+1.19), (x+.11*sin(j),y-.36,z-1.06+.42*sin(j*2.94+i)),
                  .152, ('ochre','oak','timber','oak','canvas')[j%5], .058, 4)
        k.fine(False)


def _samoa(k):
    k.site('Samoan exhibit', 'The thatched pavilion', ['P2-096'],
           'The open posts and thick fringe follow the photographed pavilion. The rafters '
           'and lashings are inferred beneath the existing fairground roof outline.',
           (26, -41, 8), (0, 41, 18), 41)
    for y in (45,123):
        def at(i, r, z):
            return r*cos(i*pi/6), y+r*sin(i*pi/6), z
        for i in range(12):
            k.rod(at(i,27,12.37),at(i+1,27,12.37),.54,'timber')
            for t in BOTH:
                k.rod(at(i,27,9),at(i+t*.39,26.15,12.55),.27,'timber')
            for j in range(4):
                k.rod(at(i,27,11+j*.32),at(i,27,11.19+j*.32),.88,'ochre')
        for i in range(6):
            z = 12.51+4.9*i
            r = 36.33-5.38*i
            k.rod((0,y,z),(0,y,z+5.21), r, 'oak' if i%2 else 'ochre', r-6.11, n=32)
        k.rod((0,y,41.84),(0,y,42.64),3.88,'oak',2.5,n=24)
        k.fine(True)
        for j in range(336):
            i = j/28
            k.rod(at(i,35.51,13.13),at(i+.009*sin(j),36.46,11.05+.52*sin(j*3.509)),
                  .41, ('ochre','oak','canvas','oak','timber')[j%5], .18, 4)
        k.fine(False)


def _farm(k):
    k.site('Ostrich Farm', 'Farm ticket booth', ['DC-N166','PW-N225','DC-N72'],
           'The farm name appears beneath the balloon in a general view. The timber rails '
           'and close-set fence posts use the enclosure photographs, with spacing inferred.',
           (-32, -46, 7), (0, 10, 12), 38)
    k.box(0, 7, 19.21, 34.1, 1.53, 6.39, 'mahogany')
    for z in (16.33, 22.09):
        k.box(0,6.24,z,34.6,.41,.31,'canvas')
    k.text('CALIFORNIA', (0,6.15,20.36), 2.37, 'ivory')
    k.text('OSTRICH FARM', (0,6.13,18.11), 3.27, 'ivory')
    for s in BOTH:
        k.rod((17*s,7,12),(12*s,7,16.5),.38,'timber')
        for z in (1.12,3.37,5.4):
            k.box(44.3*s,6.37,z,51,.54,.58,'timber')
        for j in range(9):
            x = s*(19.42+j*6.31)
            k.box(x,6.23,3.34,.71,1.01,6.68,'oak')
            k.box(x,6.24,6.78,.87,1.19,.31,'timber')
            k.fine(True)
            for z in (1.12,3.37,5.4):
                k.rod((x,5.83,z),(x,5.61,z),.12,'iron',n=6)
            k.fine(False)
    for j in range(-6,7):
        k.box(j*1.68,16.38,6.97,.21,.48,7.38,'timber')
    k.box(0,16.3,7.91,26,.41,.31,'oak')


def _balloon(k):
    k.site('Captive Balloon enclosure', 'The tethered gondola', ['DC-N166'],
           'The small gondola hangs from a web of lines beneath the captive balloon. '
           'Its basket weave, fittings and altitude in this study are interpretive.',
           (34, 17, 181), (0, 99, 219), 43)
    def at(i,r,z):
        return r*cos(i*pi/12), 99.36+r*sin(i*pi/12), z
    for i in range(24):
        for z,r in ((194.31,10.29),(196.61,10.42),(199.49,10.78),(201.36,10.47),(206.19,12.56)):
            k.rod(at(i,r,z),at(i+1,r,z),.19,'timber')
        k.rod(at(i,10.23,194.21),at(i,10.47,201.42),.13,'ochre')
        if i%2==0:
            k.rod(at(i,10.27,199.51),at(i,12.55,206.23),.16,'timber')
            k.rod(at(i,10,194.15),at(i,0,186),.1,'iron')
        k.fine(True)
        for j in range(10):
            k.rod(at(i,10.12,194.62+j*.43),at(i+1,10.12,194.62+j*.43), .15,'ochre',n=5)
        k.fine(False)
    for z in (235,244,254,264,274,284):
        r = 36.19*sqrt(1-((z-254)/39.2)**2)
        for i in range(24):
            k.rod(at(i,r,z),at(i+1,r,z),.12,'oak',n=6)


def _bedouin(k):
    k.site('Bedouin encampment', 'Canvas along the ring', ['DC-N176'],
           'Rows of tents appear beyond the riders in the exhibition ring. '
           'The stitched seams and rigging illustrate the canvas construction at a closer scale.',
           (-18, 21, 5), (10, 50, 8), 43)
    for y in (65,139):
        for j in range(-3,4):
            x = j*52+(10 if y==65 else -10)
            for s in BOTH:
                k.rod((x+s*15.76,y-20,6.4), (x+s*20.51,y-23,.32), .103, 'ochre', n=5)
                k.rod((x+s*20.51,y-23,0), (x+s*20.71,y-23.41,1.43), .24, 'timber')
                k.rod((x+s*15.92,y-20,6.43),(x+s*15.92,y,19.62),.19,'ochre', n=6)
                k.rod((x+s*14.71,y-18.67,0),(x+s*14.71,y-18.67,6.31),.18,'oak')
                k.face([(x+s*4.91,y-18.72,0),(x+s*4.91,y-18.72,6.12),
                        (x,y-18.72,6.12),(x+s*3.41,y-18.72,1.72)], 'canvas')
            k.box(x,y-20.16,5.77,32,.3,.88,'canvas')
            k.rod((x-16.13,y,19.63),(x+16.13,y,19.63),.23,'oak')
            k.fine(True)
            for i in range(-6,7):
                a = x+i*2.39
                k.rod((a,y-20.1,6.69),(a,y,19.74),.079,'ochre',n=4)
            k.fine(False)


def build(k):
    for model in (_china, _kilauea, _algeria, _java, _japan, _libbey, _diving, _cairo,
                  _irish, _german, _vienna, _arena, _palace, _turkey, _bernese,
                  _dahomey, _johore, _samoa, _farm, _balloon, _bedouin):
        model(k)
