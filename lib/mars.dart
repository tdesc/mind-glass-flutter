part of 'main.dart';

double _unit(num v) => v.clamp(0, 1).toDouble();
double _ease(num v) => Curves.easeInOut.transform(_unit(v));
Color _mix(Color a, Color b, double t) => Color.lerp(a, b, _unit(t))!;
const _steel = Color(0xff42617a),
    _deep = Color(0xff132841),
    _paper = Color(0xffffefcf),
    _rust = Color(0xffbe4d2e),
    _lava = Color(0xffff9258),
    _lemon = Color(0xffffcb49),
    _blue = Color(0xff65f8ff);

class _Art {
  _Art(this.c);
  final Canvas c;
  void poly(List<Offset> pts, Color col, {double stroke = 0}) {
    final path = Path()..addPolygon(pts, true);
    c.drawPath(
      path,
      Paint()
        ..color = col
        ..style = stroke == 0 ? PaintingStyle.fill : PaintingStyle.stroke
        ..strokeWidth = stroke
        ..strokeJoin = StrokeJoin.round,
    );
  }

  void line(Offset a, Offset b, Color color, [double width = 2]) => c.drawLine(
    a,
    b,
    Paint()
      ..color = color
      ..strokeWidth = width
      ..strokeCap = StrokeCap.round,
  );
  void circle(Offset a, double r, Color color) =>
      c.drawCircle(a, r, Paint()..color = color);
  void oval(Offset a, double w, double h, Color color) => c.drawOval(
    Rect.fromCenter(center: a, width: w, height: h),
    Paint()..color = color,
  );
  void glow(Offset a, double r, Color color) => c.drawCircle(
    a,
    r,
    Paint()
      ..shader = ui.Gradient.radial(a, r, [color, color.withValues(alpha: 0)]),
  );
  void rect(double x, double y, double w, double h, double r, Color col) =>
      c.drawRRect(
        RRect.fromRectAndRadius(Rect.fromLTWH(x, y, w, h), Radius.circular(r)),
        Paint()..color = col,
      );
  void name(String s, Offset pt, double size, Color col) {
    final tp = TextPainter(
      text: TextSpan(
        text: s,
        style: TextStyle(
          color: col,
          fontFamily: 'Oswald',
          fontSize: size,
          fontWeight: FontWeight.w700,
        ),
      ),
      textDirection: TextDirection.ltr,
    )..layout();
    tp.paint(c, pt - Offset(tp.width / 2, tp.height / 2));
  }

  void bot(
    Offset foot,
    double scale,
    Color color,
    double t, {
    double walk = 0,
    bool work = false,
    int kind = 0,
  }) {
    c.save();
    c.translate(foot.dx, foot.dy);
    c.scale(scale);
    final bob = math.sin(t * 3), swing = math.sin(t * 9) * walk;
    oval(const Offset(0, 0), 103, 21, Colors.black38);
    for (final d in [-1.0, 1.0]) {
      final x = 26 * d + swing * d * 9, y = -math.max(0.0, swing * d * 12);
      line(Offset(d * 19, -43), Offset(x, y - 10), _deep, 14);
      rect(x - 12, y - 27, 24, 24, 6, _paper);
      rect(x - 15, y - 14, 32, 14, 5, _mix(color, _rust, .23));
      rect(x - 14, y - 14, 29, 7, 3, color);
      rect(x - 8, y - 6, 17, 2, 1, _blue);
    }
    c.translate(0, bob * 2 - 3 * walk);
    for (final d in [-1.0, 1.0]) {
      final joint = Offset(43 * d, -55 + swing * d * 6);
      final hand = work && d > 0
          ? Offset(66, -67 + bob * 9)
          : Offset(46 * d, -38 + swing * d * 9);
      line(Offset(23 * d, -64), joint, _deep, 14);
      line(joint, hand, _paper, 14);
      circle(hand, 9, color);
      if (work && d > 0) {
        line(hand, hand + const Offset(14, -13), _steel, 7);
        glow(hand + const Offset(14, -13), 16, _blue);
      }
    }
    rect(-30, -75, 60, 44, 12, _steel);
    rect(-30, -78, 58, 40, 11, _paper);
    rect(-17, -55, 34, 14, 6, color);
    circle(const Offset(0, -48), 4, _deep);
    c.translate(0, bob * 2);
    c.rotate(.04 * math.sin(t * 2) + swing * .045);
    line(const Offset(24, -99), Offset(25 + bob * 4, -133), _steel, 5);
    circle(Offset(25 + bob * 4, -133), 6, _blue);
    glow(Offset(25 + bob * 4, -133), 16, _blue.withValues(alpha: .5));
    rect(-48, -111, 96, 44, 11, color);
    rect(-42, -121, 84, 60, 13, _steel);
    rect(-42, -123, 84, 58, 14, _paper);
    rect(-38, -119, 76, 51, 12, color);
    rect(-34, -114, 68, 41, 10, const Color(0xff091d32));
    final blink = (t + kind * .6) % 3.8 > 3.64;
    for (final x in [-15.0, 15.0]) {
      final dx = x + math.sin(t * 1.6) * 4;
      glow(Offset(dx, -94), 13, _blue.withValues(alpha: .25));
      rect(dx - 4, blink ? -94 : -103, 8, blink ? 3 : 18, 4, _blue);
    }
    if (kind == 1) {
      circle(const Offset(-35, -117), 11, color);
      circle(const Offset(-35, -117), 5, _paper);
    }
    if (kind == 2) {
      rect(-25, -131, 50, 12, 4, color);
      rect(-4, -134, 8, 13, 2, _paper);
    }
    if (kind == 3) {
      line(const Offset(-11, -82), const Offset(0, -79), _aqua);
      line(const Offset(0, -79), const Offset(11, -82), _aqua);
    }
    c.restore();
  }
}

class _BotBadge extends CustomPainter {
  _BotBadge(this.kind, Listenable clock, this.time, this.active)
    : super(repaint: clock);
  final int kind;
  final double Function() time;
  final bool active;
  @override
  void paint(Canvas canvas, Size s) {
    final a = _Art(canvas);
    a.circle(s.center(Offset.zero), s.width / 2, _deep);
    a.bot(
      Offset(s.width / 2, s.height),
      s.width / 136,
      _crew[kind],
      time() * (active ? 1 : .4),
      kind: kind,
      work: active,
    );
  }

  @override
  bool shouldRepaint(_BotBadge old) => true;
}

class _Mars extends CustomPainter {
  _Mars(Listenable clock, this.step, this.shell, this.time, this.repeat)
    : super(repaint: clock);
  final int step, shell;
  final double Function() time;
  final bool repeat;
  @override
  bool shouldRepaint(_Mars old) => true;
  @override
  void paint(Canvas canvas, Size size) {
    canvas.save();
    canvas.clipRect(Offset.zero & size);
    final k = size.width / 840;
    canvas.translate(0, (size.height - 480 * k) / 2);
    canvas.scale(k);
    _WorkshopScene(canvas, step, shell, time(), repeat).draw();
    canvas.restore();
  }
}

class _WorkshopScene extends _Art {
  _WorkshopScene(super.c, this.stage, this.shell, this.t, this.retry);
  final int stage, shell;
  final double t;
  final bool retry;
  double get dusk => stage == 4
      ? _ease(t / 3)
      : stage == 5
      ? 1
      : stage == 6
      ? 1 - _ease(t / 4)
      : 0;
  double get build => stage < 3
      ? 0
      : stage > 3
      ? 1
      : _unit(t / 26);
  Offset p(double x, double y, [double z = 0]) =>
      Offset(420 + x - y, 276 + (x + y) * .43 - z);
  Color shade(Color col) => _mix(col, const Color(0xff302445), dusk * .56);
  void box(
    double x,
    double y,
    double z,
    double w,
    double d,
    double h,
    Color col, {
    bool lit = false,
  }) {
    final a = p(x, y, z + h),
        b = p(x + w, y, z + h),
        e = p(x + w, y + d, z + h),
        f = p(x, y + d, z + h),
        drop = Offset(0, h);
    final top = lit ? col : shade(col);
    poly([f, e, e + drop, f + drop], _mix(top, _deep, .28));
    poly([b, e, e + drop, b + drop], _mix(top, _deep, .53));
    poly([a, b, e, f], top);
    if (h > 4) line(f, e, Colors.white24, 1.3);
  }

  void sky() {
    const rect = Rect.fromLTWH(-4, -60, 850, 620);
    c.drawRect(
      rect,
      Paint()
        ..shader = ui.Gradient.linear(
          const Offset(0, -30),
          const Offset(0, 410),
          [
            _mix(const Color(0xff142846), const Color(0xff100c25), dusk),
            _mix(const Color(0xffa25863), const Color(0xff581535), dusk),
            _mix(const Color(0xffffac6c), const Color(0xffb52c39), dusk),
            const Color(0xff402337),
          ],
          [0, .32, .55, 1],
        ),
    );
    final rnd = math.Random(17);
    for (int i = 0; i < 115; i++) {
      final a = Offset(rnd.nextDouble() * 840, rnd.nextDouble() * 213 - 35);
      circle(
        a,
        .45 + rnd.nextDouble(),
        Colors.white.withValues(alpha: .46 + .27 * math.sin(t * 2 + i)),
      );
    }
    final sun = Offset(658, 112 + 62 * dusk);
    glow(sun, 157, _sun.withValues(alpha: .35));
    circle(
      sun,
      50,
      _mix(const Color(0xffffd795), const Color(0xffff5a4c), dusk),
    );
    for (int i = 0; i < 3; i++) {
      final pts = <Offset>[const Offset(-5, 560)];
      for (int j = 0; j <= 32; j++)
        pts.add(
          Offset(
            j * 27 - 5,
            118 + 50.0 * i + rnd.nextDouble() * 62 + math.sin(j * .52 + i) * 28,
          ),
        );
      pts.add(const Offset(860, 560));
      poly(
        pts,
        shade(
          [
            const Color(0xffa65351),
            const Color(0xff763749),
            const Color(0xff46293e),
          ][i],
        ),
      );
    }
    for (int i = 0; i < 55; i++) {
      final x = (rnd.nextDouble() * 840 + t * 9) % 840,
          y = 180 + rnd.nextDouble() * 280;
      line(
        Offset(x, y),
        Offset(x + 5 + rnd.nextDouble() * 21, y),
        _sun.withValues(alpha: .17),
        1.2,
      );
    }
  }

  void island() {
    for (final z in [-44.0, -29.0, -21.0, -10.0]) {
      final dim = z == -44 ? 163.0 : 184.0;
      box(
        -dim,
        -dim,
        z,
        dim * 2,
        dim * 2,
        z == -21 ? 4 : 11,
        z == -21
            ? _blue
            : z == -10
            ? const Color(0xffec8955)
            : _steel,
        lit: z == -21,
      );
    }
    for (int j = 0; j < 20; j++) {
      final x = j * 17.0 - 170;
      line(p(x, 184, -14), p(x + 7, 184, -11), _deep, 3);
      line(p(184, x, -14), p(184, x + 7, -11), _deep, 3);
    }
    for (int i = -5; i <= 5; i++) {
      final d = i * 32.0;
      line(p(d, -175, 2), p(d, 175, 2), Colors.white24, 1);
      line(p(-175, d, 2), p(175, d, 2), Colors.white24, 1);
    }
    final r = math.Random(15);
    for (int j = 0; j < 56; j++) {
      final x = r.nextDouble() * 340 - 170, y = r.nextDouble() * 340 - 170;
      if (x.abs() < 121 && y.abs() < 121) continue;
      final d = 3 + r.nextDouble() * 10;
      box(x, y, 2, d, d * .88, d * .67, j % 4 == 0 ? _aqua : _rust);
    }
    for (final point in [
      (-155.0, 52.0),
      (-90.0, -150.0),
      (91.0, -123.0),
      (129.0, 100.0),
    ]) {
      final a = p(point.$1, point.$2, 3);
      line(a, a - const Offset(0, 35), _deep, 4);
      glow(a - const Offset(0, 35), 16, _sun);
      circle(a - const Offset(0, 35), 3, _paper);
    }
  }

  void building(
    double x,
    double y,
    double w,
    double d,
    double h,
    double f,
    String sign,
    Color roof,
  ) {
    if (f <= 0) return;
    final z = 4 + 70 * (1 - _ease(f * 2));
    final height = h * _ease(f * 1.6);
    box(x - 6, y - 6, 3, w + 12, d + 12, 6, _steel);
    box(x, y, z, w, d, height, _paper);
    if (height > 15) {
      box(x + 3, y + 1, z + height * .39, w - 6, d, 10, _deep);
      for (int j = 0; j < 5; j++)
        box(
          x + j * w / 5 + 5,
          y + d,
          z + height * .41,
          w / 5 - 8,
          2,
          6,
          _blue,
          lit: true,
        );
      box(x + w * .38, y + d, z, w * .25, 3, height * .65, _deep);
    }
    if (f > .4) {
      final b = z + height + (1 - _ease((f - .4) / .6)) * 80;
      box(x - 3, y - 3, b, w + 6, d + 6, 10, roof);
      box(x + 12, y + 9, b + 10, w * .48, d * .56, 5, _paper);
      final a = p(x + w / 2, y + d, b + 6);
      c.save();
      c.translate(a.dx, a.dy);
      c.skew(0, .43);
      name(sign, Offset.zero, 11, _deep);
      c.restore();
      final beacon = p(x + w - 12, y + 8, b + 10);
      line(beacon, beacon - const Offset(0, 34), _deep, 3);
      circle(beacon - const Offset(0, 34), 4, _blue);
      glow(
        beacon - const Offset(0, 34),
        13,
        _blue.withValues(alpha: .55 + .36 * math.sin(t * 4)),
      );
    }
  }

  void power(double u) {
    if (u == 0) return;
    for (int j = 0; j < 3; j++) {
      final x = 14 + j * 27.0;
      box(x, -152, 3, 21, 54, 18 * u, _steel);
      box(x, -152, 3 + 18 * u, 21, 54, 4, const Color(0xff274390));
      for (int k = 1; k < 6; k++)
        line(
          p(x, -152 + k * 9, 8 + 18 * u),
          p(x + 21, -152 + k * 9, 8 + 18 * u),
          _blue,
          1,
        );
    }
  }

  void arm(bool right) {
    c.save();
    if (right) {
      c.translate(840, 0);
      c.scale(-1, 1);
    }
    final a = const Offset(36, 280),
        b = Offset(91 + 25 * math.sin(t * .86), 136 + 20 * math.cos(t)),
        d = Offset(
          (stage == 3 ? 252 : 191) + 56 * math.sin(t * .8 + (right ? 1.8 : 0)),
          192 + 45 * math.cos(t * .98),
        );
    for (final seg in [(a, b), (b, d)]) {
      line(seg.$1, seg.$2, _deep, 36);
      line(seg.$1, seg.$2, _steel, 29);
      line(seg.$1, seg.$2, _sun, 19);
      line(seg.$1, seg.$2, _rust, 5);
    }
    for (final pt in [a, b, d]) {
      circle(pt, 21, _deep);
      circle(pt, 15, _steel);
      circle(pt, 8, _sun);
      circle(pt, 4, _paper);
    }
    final tip = d + const Offset(0, 33);
    line(d + const Offset(0, 18), tip, _deep, 10);
    for (final side in [-1.0, 1.0]) {
      line(tip, tip + Offset(13 * side, 9), _paper, 5);
      line(tip + Offset(13 * side, 9), tip + Offset(10 * side, 20), _paper, 5);
    }
    if (stage == 3 || stage == 1) {
      final target = tip + const Offset(0, 55);
      line(tip, target, _blue, 2);
      glow(target, 28, _blue);
      for (int j = 0; j < 11; j++) {
        final v = (t * 2 + j * .37) % 1;
        circle(
          target + Offset(math.sin(j * 23) * 25 * v, 25 * v * v - 12 * v),
          2 * (1 - v),
          _paper,
        );
      }
    }
    c.restore();
  }

  void draw() {
    sky();
    island();
    final u = build;
    final routes = [p(-91, -19, 4), p(5, -19, 4), p(5, 38, 4), p(120, 38, 4)];
    for (int j = 0; j < 3; j++) {
      final a = routes[j], b = routes[j + 1];
      line(a, b, _deep, 12);
      line(a, b, _aqua, 2);
      glow(Offset.lerp(a, b, (t * .55) % 1)!, 10, _blue);
    }
    if (stage < 3) {
      for (final xy in [(-110.0, -76.0), (25.0, -98.0), (-85.0, 44.0)]) {
        final a = xy.$1, b = xy.$2;
        for (final h in [4.0, 56.0]) {
          poly(
            [
              p(a, b, h),
              p(a + 72, b, h),
              p(a + 72, b + 57, h),
              p(a, b + 57, h),
            ],
            _blue.withValues(alpha: .55),
            stroke: 1.6,
          );
        }
        for (final dx in [0.0, 72.0])
          for (final dy in [0.0, 57.0])
            line(
              p(a + dx, b + dy, 4),
              p(a + dx, b + dy, 56),
              _blue.withValues(alpha: .6),
              1,
            );
      }
    }
    building(-121, -100, 100, 81, 73, _unit(u * 3.1), 'ARK', _lemon);
    power(_ease((u - .22) * 4));
    building(29, -84, 92, 69, 45, _unit((u - .42) * 2.8), 'LAB', _aqua);
    if (u > .6) {
      final base = p(-71, 60, 8), r = 47 * _ease((u - .6) * 3);
      oval(base, 2.1 * r, r, _deep);
      for (int i = -2; i <= 2; i++)
        box(-73 + i * 9, 55, 7, 10, 10, 11 + 5 * math.sin(i * 9), _aqua);
      c.save();
      c.clipRect(
        Rect.fromLTRB(base.dx - r, base.dy - r, base.dx + r, base.dy + 5),
      );
      circle(base, r, _blue.withValues(alpha: .31));
      c.drawCircle(
        base,
        r,
        Paint()
          ..color = _paper
          ..style = PaintingStyle.stroke
          ..strokeWidth = 3,
      );
      for (double j in [.45, .82])
        c.drawOval(
          Rect.fromCenter(center: base, width: r * 2 * j, height: r * 2),
          Paint()
            ..color = _paper
            ..strokeWidth = 1.5
            ..style = PaintingStyle.stroke,
        );
      c.restore();
    }
    final repaired = stage > 4 || stage == 4 && t >= 4;
    final fault = repaired ? _aqua : const Color(0xffff564b);
    box(108, 20, 3, 30, 39, 22, _steel);
    box(109, 21, 25, 28, 37, 4, fault, lit: true);
    glow(p(123, 38, 30), 26 + 6 * math.sin(t * 4), fault);
    if (stage < 4) {
      arm(false);
      arm(true);
    }
    final color = [_lemon, _aqua, _lava][shell];
    if (stage <= 2) {
      final focus = stage == 2;
      final s = focus ? 1.75 : 1.16;
      final pos = Offset(420, focus ? 362 : 332);
      oval(pos, focus ? 238 : 174, 55, _deep);
      oval(pos, focus ? 208 : 150, 41, _steel);
      final rise = stage == 0 ? 1.0 : _ease(t / 2);
      bot(pos - Offset(0, 6 + 48 * (1 - rise)), s, color, t, kind: shell);
      if (stage == 2) {
        final y = 136 + 185 * ((t * .36) % 1);
        line(Offset(310, y), Offset(530, y), _blue.withValues(alpha: .64), 2);
        for (final d in [-1.0, 1.0]) {
          line(
            Offset(420 + d * 119, 158),
            Offset(420 + d * 119, 334),
            _aqua,
            1,
          );
          circle(Offset(420 + d * 119, y), 4, _aqua);
        }
        name(_shells[shell], const Offset(420, 405), 19, _paper);
      }
    } else {
      final move = stage == 3
          ? 0.5 + .5 * math.sin(t * .45)
          : stage == 4
          ? _ease(t / 3)
          : 1.0;
      final pos = Offset(368 + 100 * move, 341 - 10 * move);
      bot(
        pos,
        .81,
        color,
        t,
        walk: stage == 3 || stage == 4 && t < 3 ? 1 : 0,
        work: stage == 4 && t > 2 && t < 4.2,
        kind: shell,
      );
      if (stage >= 4) {
        for (int i = 0; i < 2; i++) {
          final a = Offset(274 + i * 315, 355 + 5 * math.sin(t + i));
          bot(a, .53, i == 0 ? _aqua : _sun, t + i, kind: i + 1);
          final signal = i == 1 && stage < 6 ? _lava : _aqua;
          rect(a.dx - 26, a.dy - 99, 52, 21, 7, _deep);
          name(
            'P${i + 1}  ${!repaired
                ? "…"
                : i == 1 && stage < 6
                ? "!"
                : "OK"}',
            a - const Offset(0, 89),
            13,
            signal,
          );
          if (stage >= 5) {
            final origin = p(123, 38, 30);
            line(origin, a - _delta, signal.withValues(alpha: .4), 1.4);
            glow(Offset.lerp(origin, a - _delta, (t * .65) % 1)!, 11, signal);
          }
        }
        if (stage == 5 && retry) name('×2', const Offset(560, 288), 21, _sun);
      }
    }
    if (stage == 1 || stage == 3) {
      for (int j = 0; j < 3; j++) {
        final a = Offset(
          420 + math.cos(t * .4 + j * 2.1) * 206,
          129 + math.sin(t * .65 + j * 2.1) * 54,
        );
        bot(a, .37, _crew[j + 1], t + j, work: true, kind: j + 1);
        for (int k = 0; k < 3; k++)
          circle(
            a + Offset(0, k * 7 + 6),
            3 - k * .7,
            _blue.withValues(alpha: .6),
          );
      }
    }
  }

  static const _delta = Offset(0, 90);
}
