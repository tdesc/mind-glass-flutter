part of 'main.dart';

Widget entrance(Widget child, {Key? key}) => Builder(
  key: key,
  builder: (context) {
    if (MediaQuery.disableAnimationsOf(context)) return child;
    return TweenAnimationBuilder<double>(
      tween: Tween(begin: 0, end: 1),
      duration: const Duration(milliseconds: 480),
      curve: Curves.easeOutCubic,
      child: child,
      builder: (c, t, w) => Opacity(
        opacity: t,
        child: Transform.translate(offset: Offset(0, 16 * (1 - t)), child: w),
      ),
    );
  },
);

class PhaseInk extends StatefulWidget {
  final int index;
  final double width;
  const PhaseInk(this.index, this.width, {super.key});
  @override
  State<PhaseInk> createState() => _PhaseInk();
}

class _PhaseInk extends State<PhaseInk> with SingleTickerProviderStateMixin {
  late final clock = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: 3700),
  );
  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (MediaQuery.disableAnimationsOf(context)) {
      clock.value = 1;
    } else {
      clock.forward();
    }
  }

  @override
  void dispose() {
    clock.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => AnimatedBuilder(
    animation: clock,
    builder: (c, _) => CustomPaint(
      size: Size(widget.width, widget.width * .70),
      painter: _Ink(widget.index, clock.value),
    ),
  );
}

class _Ink extends CustomPainter {
  final int phase;
  final double time;
  _Ink(this.phase, this.time);
  @override
  bool shouldRepaint(_Ink old) => time != old.time || phase != old.phase;
  @override
  void paint(Canvas canvas, Size s) {
    canvas.scale(s.width / 140);
    canvas.translate(70, 49);
    final p = Paint()
      ..color = const Color(0xfff3e7d6)
      ..style = PaintingStyle.stroke
      ..strokeWidth = 3
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round;
    final wave = math.sin(time * math.pi * 2),
        travel = Curves.easeInOut.transform(time);
    void line(double x, double y, double a, double b) =>
        canvas.drawLine(Offset(x, y), Offset(a, b), p);
    void dot(double x, double y, double r) {
      canvas.drawCircle(Offset(x, y), r, Paint()..color = gold);
    }

    switch (phase) {
      case 0:
        for (int i = 0; i < 16; i++) {
          canvas.drawArc(
            Rect.fromCenter(
              center: Offset.zero,
              width: 96 + wave * 7,
              height: 76 + wave * 6,
            ),
            i * math.pi / 8 + time * .36,
            .21,
            false,
            p,
          );
        }
        dot(0, 0, 5);
        for (int i = 0; i < 4; i++) {
          line(39, 0, 55, 0);
          canvas.rotate(math.pi / 2);
        }
      case 1:
        canvas.drawPath(
          Path()
            ..moveTo(-61, 0)
            ..quadraticBezierTo(0, -71, 61, 0)
            ..quadraticBezierTo(0, 71, -61, 0),
          p,
        );
        canvas.drawCircle(Offset(wave * 14, 0), 19, p);
        dot(wave * 14, 0, 8);
        line(0, -37, 0, -46);
        line(-30, -28, -36, -37);
        line(30, -28, 36, -37);
      case 2:
        final nodes = [
          Offset(-40, -31),
          Offset(42, -27 + wave * 6),
          Offset(30, 30),
          Offset(-44, 28 - wave * 5),
        ];
        for (int j = 0; j < 4; j++) {
          canvas.drawLine(nodes[j], nodes[(j + 1) % 4], p);
          canvas.drawCircle(nodes[j], 7, p);
        }
        canvas.drawLine(nodes[3], nodes[1], p);
        canvas.drawCircle(
          Offset.lerp(nodes[3], nodes[1], travel)!,
          5,
          Paint()..color = gold,
        );
      case 3:
        canvas.drawRRect(
          RRect.fromRectAndRadius(
            const Rect.fromLTRB(-36, -41, 36, 41),
            const Radius.circular(6),
          ),
          p,
        );
        for (int j = 0; j < 5; j++) {
          line(-43, -28 + j * 14, -30, -28 + j * 14);
          line(
            -19,
            -28 + j * 14,
            -19 + 43 * (time * 6 - j).clamp(0, 1),
            -28 + j * 14,
          );
        }
      case 4:
        final oval = Path()..addOval(const Rect.fromLTRB(-32, -42, 32, 31));
        canvas.drawPath(oval, p);
        line(0, 31, 0, 41);
        line(-22, 42, 22, 42);
        canvas.clipPath(oval);
        for (int i = 0; i < 3; i++) {
          final x = wave * 29 + i * 8;
          line(x - 32, 40, x + 32, -46);
        }
      case 5:
        canvas.drawCircle(Offset.zero, 41, p);
        canvas.rotate(wave * .69 + .5);
        canvas.drawPath(
          Path()
            ..moveTo(0, -34)
            ..lineTo(9, 0)
            ..lineTo(0, 34)
            ..lineTo(-9, 0)
            ..close(),
          p,
        );
        dot(0, -12, 4);
      case 6:
        canvas.translate(0, -wave * 4);
        canvas.drawPath(
          Path()
            ..moveTo(-11, 40)
            ..lineTo(-38, 6)
            ..quadraticBezierTo(-43, -12, -15, 6)
            ..lineTo(-15, -32)
            ..quadraticBezierTo(-8, -48, 0, -32)
            ..lineTo(0, -7)
            ..lineTo(0, -15)
            ..quadraticBezierTo(8, -22, 14, -12)
            ..quadraticBezierTo(24, -19, 28, -7)
            ..quadraticBezierTo(41, -10, 36, 14)
            ..lineTo(24, 40)
            ..close(),
          p,
        );
        canvas.drawArc(
          Rect.fromCircle(center: const Offset(-8, -32), radius: 12 + wave * 3),
          -3,
          .95,
          false,
          p,
        );
      case 7:
        canvas.rotate(-.27);
        line(-50, -18, 50, -18);
        line(-50, -18, -50, 20);
        line(50, -18, 50, 20);
        line(-50, 20, 50, 20);
        for (int i = 1; i < 10; i++)
          line(-50 + 10.0 * i, -18, -50 + 10.0 * i, i.isEven ? 1 : -7);
        dot(-42 + 84 * travel, 10, 5);
    }
  }
}

class Diagram extends StatelessWidget {
  final int stage;
  final ValueChanged<int> choose;
  const Diagram(this.stage, this.choose, {super.key});
  @override
  Widget build(BuildContext context) => SizedBox(
    height: 174,
    child: Stack(
      alignment: Alignment.center,
      children: [
        for (int n = 0; n < 8; n++)
          Align(
            alignment: Alignment(
              .88 * math.sin(n * math.pi / 4),
              -.95 * math.cos(n * math.pi / 4),
            ),
            child: Semantics(
              button: true,
              selected: n == stage,
              child: GestureDetector(
                behavior: HitTestBehavior.opaque,
                onTap: () => choose(n),
                child: Padding(
                  padding: const EdgeInsets.all(6),
                  child: AnimatedContainer(
                    duration: const Duration(milliseconds: 300),
                    width: 28,
                    height: 28,
                    alignment: Alignment.center,
                    decoration: BoxDecoration(
                      shape: BoxShape.circle,
                      color: n == stage
                          ? gold
                          : n < stage
                          ? mint
                          : Colors.white24,
                    ),
                    child: label(
                      '${n + 1}',
                      size: 14,
                      color: n <= stage ? night : Colors.white,
                    ),
                  ),
                ),
              ),
            ),
          ),
        PhaseInk(stage, 98, key: ValueKey(stage)),
      ],
    ),
  );
}

class GroundShadow extends CustomPainter {
  @override
  void paint(Canvas canvas, Size s) {
    canvas.drawOval(
      Offset.zero & s,
      Paint()
        ..color = Colors.black.withValues(alpha: .14)
        ..maskFilter = MaskFilter.blur(BlurStyle.normal, s.height * .58),
    );
  }

  @override
  bool shouldRepaint(GroundShadow old) => false;
}
