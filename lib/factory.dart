part of 'main.dart';

/// One run is fully local. The acceptance test and the product use the same
/// order logic, but have separate stores so test orders never reach the demo.
class OrderDesk {
  final entries = <int>[];
  void submit(int id, {required bool protect}) {
    if (!protect || !entries.contains(id)) entries.add(id);
  }

  static int check(bool protect) {
    final desk = OrderDesk();
    for (var i = 0; i < 2; i++) {
      desk.submit(17, protect: protect);
    }
    return desk.entries.length;
  }
}

class FactoryRun extends StatefulWidget {
  const FactoryRun({super.key});
  @override
  State<FactoryRun> createState() => _FactoryRun();
}

class _FactoryRun extends State<FactoryRun>
    with SingleTickerProviderStateMixin {
  int project = 0, step = 0, id = 1;
  bool running = false, fixed = false;
  final desk = OrderDesk();
  late final clock =
      AnimationController(vsync: this, duration: const Duration(seconds: 5))
        ..addStatusListener((status) {
          if (status == AnimationStatus.completed && running) advance();
        });

  @override
  void dispose() {
    clock.dispose();
    super.dispose();
  }

  void run() {
    setState(() => running = true);
    clock.forward();
  }

  void pause() {
    clock.stop();
    setState(() => running = false);
  }

  void advance() {
    clock.stop();
    setState(() {
      if (step == 4 && !fixed) {
        fixed = true;
      } else if (step < 5) {
        step++;
      }
      if (step >= 4 || MediaQuery.disableAnimationsOf(context)) running = false;
    });
    clock.reset();
    if (running) clock.forward();
  }

  void reset(int next) {
    clock.stop();
    clock.reset();
    setState(() {
      step = 0;
      project = next;
      running = false;
      fixed = false;
      id = 1;
      desk.entries.clear();
    });
  }

  @override
  Widget build(BuildContext context) {
    final small = MediaQuery.sizeOf(context).width < 850;
    final reduced = MediaQuery.disableAnimationsOf(context);
    final titles = [
      l('The idea|Идея|创意'),
      l('Brief|Задание|需求'),
      l('Prototype|Прототип|原型'),
      l('Build|Сборка|构建'),
      l('Test|Проверка|测试'),
      l('Production|Выпуск|发布'),
    ];
    final products = [
      l('Coffee|Кофе|咖啡'),
      l('Cinema|Кино|电影'),
      l('Flowers|Цветы|鲜花'),
    ];
    final items = [
      l('Oat latte|Овсяный латте|燕麦拿铁'),
      l('Row 5 · Seat 8|Ряд 5 · Место 8|5 排 8 座'),
      l('Tulips|Тюльпаны|郁金香'),
    ];
    final icon = [
      Icons.coffee_rounded,
      Icons.local_movies_rounded,
      Icons.local_florist_rounded,
    ][project];
    final accent = [gold, const Color(0xffc6b8ff), mint][project];
    final check = OrderDesk.check(fixed);
    final sent = desk.entries.contains(id);
    final brief = [
      l(
        'A café wants customers to order ahead. Build a pickup app.|Кофейне нужно приложение, чтобы гости заказывали кофе по пути на работу.|咖啡店希望顾客能在上班路上提前点单。',
      ),
      l(
        'A cinema wants viewers to reserve a seat on their phone.|Кинотеатру нужно бронирование мест с телефона.|电影院希望观众能用手机订座。',
      ),
      l(
        'A florist wants people to reserve a bouquet for pickup.|Цветочной лавке нужен предзаказ букетов к назначенному времени.|花店希望顾客能预约取花。',
      ),
    ][project];
    final explanation = [
      brief,
      l(
        'Nova sets the rule. Even if the customer taps twice, the shop must receive just one order.|Нова записывает условие приёмки. Даже если покупатель нажмёт дважды, продавец должен получить один заказ.|Nova 写下验收标准。即使顾客连点两次，商家也只能收到一份订单。',
      ),
      l(
        'The designer puts the item, time and confirmation button on one screen.|Дизайнер собирает на одном экране выбор, время и кнопку подтверждения.|设计师把商品、时间和确认按钮放在同一页。',
      ),
      l(
        'The developer connects the button to the order desk. Each tap now adds a record.|Разработчик связывает кнопку с журналом. Пока каждое нажатие добавляет запись.|开发者接入订单记录。现在每按一次就新增一条。',
      ),
      fixed
          ? l(
              'The desk now checks the order number. Two taps produced one record. Ready to release.|Теперь журнал сверяет номер заказа. Два нажатия дали одну запись. Можно выпускать.|现在先核对订单号。两次点击只生成一条记录，可以发布。',
            )
          : l(
              'The tester tapped twice and found two records for order 17. Release is paused.|Проверяющий нажал дважды. В журнале две записи № 17. Выпуск остановлен. Добавьте проверку номера.|测试员点击两次，出现两条 17 号记录。发布暂停，请增加编号检查。',
            ),
      l(
        'Your app is live in this simulation. Try confirming the same order twice.|Приложение запущено в симуляции. Попробуйте дважды подтвердить один заказ.|应用已在模拟环境上线。试着重复确认一笔订单。',
      ),
    ][step];
    Widget control(String text, VoidCallback fn, {bool primary = false}) =>
        action(
          text,
          fn,
          fg: primary ? night : Colors.white,
          bg: primary ? accent : Colors.white10,
        );
    final controls = wrap([
      if (step == 0 && !running && clock.value == 0)
        control(l('Start simulation|Запустить симуляцию|开始模拟'), () {
          if (reduced) {
            advance();
          } else {
            run();
          }
        }, primary: true)
      else if (step < 4) ...[
        if (!reduced)
          control(
            running ? l('Pause|Пауза|暂停') : l('Resume|Продолжить|继续'),
            running ? pause : run,
          ),
        control(l('Next step|Дальше|下一步'), advance, primary: true),
      ] else if (step == 4)
        control(
          fixed
              ? l('Release demo|Выпустить демо|发布演示')
              : l('Check IDs and retest|Сверить номера и повторить|核对编号并重试'),
          advance,
          primary: true,
        ),
      if (step != 0 || running || clock.value > 0)
        control(l('Restart|Заново|重新开始'), () => reset(project)),
    ]);
    final copy = Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          children: [
            Expanded(
              child: label(
                l(
                  'GLASS FACTORY   /   SIMULATION|GLASS FACTORY   /   СИМУЛЯЦИЯ|GLASS FACTORY   /   模拟',
                ),
                size: 13,
                color: accent,
              ),
            ),
            SizedBox.square(dimension: 48, child: portrait(2)),
          ],
        ),
        Text(
          l('From idea to launch|От идеи до выпуска|从创意到上线'),
          style: style(
            small ? 27 : 42,
            color: Colors.white,
          ).copyWith(fontFamily: 'Oswald'),
        ),
        gap(12),
        if (step == 0 && !running && clock.value == 0)
          wrap([
            for (int j = 0; j < 3; j++)
              ChoiceChip(
                label: Text(products[j]),
                selected: j == project,
                showCheckmark: false,
                selectedColor: accent,
                backgroundColor: slate,
                labelStyle: style(
                  14,
                  color: j == project ? night : Colors.white,
                ),
                onSelected: (_) => reset(j),
              ),
          ])
        else
          label('0${step + 1} / 06    ·    ${titles[step]}', color: accent),
        gap(10),
        Semantics(
          liveRegion: true,
          child: Text(
            explanation,
            style: style(
              small ? 16 : 18,
              height: 1.38,
              weight: FontWeight.w500,
              color: Colors.white,
            ),
          ),
        ),
        if (!small) ...[gap(22), controls],
      ],
    );
    final preview = Column(
      children: [
        SizedBox(
          height: small ? 218 : 286,
          width: double.infinity,
          child: Stack(
            alignment: Alignment.center,
            children: [
              Positioned.fill(
                child: AnimatedBuilder(
                  animation: clock,
                  builder: (c, w) => CustomPaint(
                    painter: _Assembly(step, reduced ? 1 : clock.value, accent),
                  ),
                ),
              ),
              AnimatedBuilder(
                animation: clock,
                builder: (c, child) {
                  final travel =
                      reduced || step >= 4 || (!running && clock.value == 0)
                      ? 0.0
                      : step == 0
                      ? -Curves.easeIn.transform(
                          ((clock.value - .83) / .17).clamp(0, 1),
                        )
                      : 1 -
                            Curves.easeOutCubic.transform(
                              (clock.value * 5).clamp(0, 1),
                            ) -
                            Curves.easeIn.transform(
                              ((clock.value - .83) / .17).clamp(0, 1),
                            );
                  return Transform.translate(
                    offset: Offset(
                      -travel * MediaQuery.sizeOf(c).width * .55,
                      0,
                    ),
                    child: child,
                  );
                },
                child: entrance(
                  Container(
                    width: small ? 222 : 268,
                    padding: const EdgeInsets.all(14),
                    decoration: BoxDecoration(
                      color: step == 2 ? slate : const Color(0xfffff8e9),
                      borderRadius: BorderRadius.circular(step < 2 ? 5 : 18),
                      border: Border.all(
                        color: step == 4 && !fixed
                            ? const Color(0xffff957c)
                            : accent,
                        width: 2,
                      ),
                    ),
                    child: Column(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        if (step == 4) ...[
                          Icon(
                            fixed
                                ? Icons.check_circle_outline
                                : Icons.error_outline,
                            size: 36,
                            color: fixed
                                ? const Color(0xff136349)
                                : const Color(0xff962f16),
                          ),
                          gap(6),
                          label(
                            l('2 taps|2 нажатия|点击两次') +
                                '  ·  ' +
                                l('Records|Записей|记录') +
                                ' $check',
                            size: 14,
                            center: true,
                            color: ink,
                          ),
                          gap(8),
                          wrap([
                            for (int i = 0; i < check; i++)
                              Chip(
                                label: const Text('#17'),
                                backgroundColor: fixed
                                    ? mint
                                    : const Color(0xffffc3b4),
                              ),
                          ]),
                        ] else if (step == 2) ...[
                          for (final width in [62.0, 142.0, 98.0, 170.0])
                            Container(
                              height: width == 62 ? 48 : 18,
                              alignment: Alignment.centerLeft,
                              child: AnimatedBuilder(
                                animation: clock,
                                builder: (context, _) => FractionallySizedBox(
                                  widthFactor:
                                      reduced || !running && clock.value == 0
                                      ? 1
                                      : ((clock.value -
                                                    .08 *
                                                        [
                                                          62.0,
                                                          142.0,
                                                          98.0,
                                                          170.0,
                                                        ].indexOf(width)) *
                                                2.1)
                                            .clamp(0, 1),
                                  child: Container(
                                    color: accent.withValues(alpha: .42),
                                  ),
                                ),
                              ),
                              width: width,
                              margin: const EdgeInsets.all(4),
                              decoration: BoxDecoration(
                                border: Border.all(color: accent),
                                borderRadius: BorderRadius.circular(5),
                              ),
                            ),
                        ] else ...[
                          Row(
                            mainAxisAlignment: MainAxisAlignment.center,
                            children: [
                              Icon(icon, color: ink, size: 30),
                              gap(8),
                              Flexible(
                                child: label(
                                  products[project],
                                  size: 18,
                                  color: ink,
                                ),
                              ),
                            ],
                          ),
                          gap(7),
                          label(items[project], color: ink, center: true),
                          gap(6),
                          label(
                            ['08:45', '19:30', '16:00'][project],
                            size: 14,
                            color: ink,
                          ),
                          if (step == 1) ...[
                            gap(),
                            label(
                              l(
                                '2 taps · 1 order|2 нажатия · 1 заказ|两次点击 · 一份订单',
                              ),
                              color: ink,
                              size: 14,
                            ),
                          ],
                          if (step == 3) ...[
                            gap(),
                            label(
                              l(
                                'Connected · #17|Связь с журналом · №17|已连接 · #17',
                              ),
                              color: ink,
                              size: 13,
                              center: true,
                            ),
                          ],
                          if (step == 5) ...[
                            gap(8),
                            action(
                              l('Confirm|Подтвердить|确认') + ' #$id',
                              () => setState(
                                () => desk.submit(id, protect: fixed),
                              ),
                              fg: Colors.white,
                              bg: ink,
                            ),
                          ],
                        ],
                      ],
                    ),
                  ),
                  key: ValueKey((step, fixed, project)),
                ),
              ),
            ],
          ),
        ),
        if (step == 5) ...[
          Semantics(
            liveRegion: true,
            child: label(
              l('Orders|Заказов|订单') +
                  '  ${desk.entries.length}' +
                  (sent ? '    ·    #$id ✓' : ''),
              color: accent,
            ),
          ),
          if (sent)
            TextButton(
              onPressed: () => setState(() => id++),
              child: label(l('New order|Новый заказ|新订单'), color: Colors.white),
            ),
        ],
        Row(
          children: [
            for (int j = 0; j < 6; j++)
              Expanded(
                child: AnimatedBuilder(
                  animation: clock,
                  builder: (c, w) => Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 3),
                    child: LinearProgressIndicator(
                      backgroundColor: Colors.white12,
                      color: accent,
                      value: j < step || step == 5
                          ? 1
                          : j == step
                          ? (step == 4
                                ? fixed
                                      ? 1
                                      : .5
                                : math.max(.08, clock.value))
                          : 0,
                    ),
                  ),
                ),
              ),
          ],
        ),
        gap(10),
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            label(titles.first, size: 13, color: Colors.white70),
            label('0${step + 1} / 06', color: accent),
            label(titles.last, size: 13, color: Colors.white70),
          ],
        ),
      ],
    );
    return Material(
      color: night,
      borderRadius: BorderRadius.circular(22),
      child: Padding(
        padding: EdgeInsets.all(small ? 16 : 28),
        child: small
            ? Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [copy, preview, gap(), controls],
              )
            : Row(
                children: [
                  Expanded(child: copy),
                  gap(30),
                  Expanded(child: preview),
                ],
              ),
      ),
    );
  }
}

class _Assembly extends CustomPainter {
  final int step;
  final double t;
  final Color accent;
  _Assembly(this.step, this.t, this.accent);
  @override
  void paint(Canvas canvas, Size s) {
    final p = Paint()..color = Colors.white12;
    for (double x = 4; x < s.width; x += 16) {
      for (double y = 4; y < s.height; y += 16) {
        canvas.drawCircle(Offset(x, y), .8, p);
      }
    }
    // Belt, rotating drive wheels and a moving inspection head.
    final belt = s.height - 18;
    p
      ..color = const Color(0xff30464d)
      ..style = PaintingStyle.fill;
    canvas.drawRRect(
      RRect.fromRectAndRadius(
        Rect.fromLTWH(0, belt - 9, s.width, 18),
        const Radius.circular(9),
      ),
      p,
    );
    final count = (s.width / 22).floor();
    for (int j = 0; j < count; j++) {
      final hub = Offset((j + .5) * s.width / count, belt);
      p.color = night;
      canvas.drawCircle(hub, 7, p);
      p
        ..color = accent.withValues(alpha: .72)
        ..strokeWidth = 1.6;
      final spoke = Offset.fromDirection(t * math.pi * 8 + j * .25, 4.5);
      canvas.drawLine(hub - spoke, hub + spoke, p);
    }
    final head = s.width * (.5 + .35 * math.sin(2 * math.pi * t));
    p
      ..color = accent.withValues(alpha: .5)
      ..strokeWidth = 2;
    canvas.drawLine(const Offset(0, 10), Offset(s.width, 10), p);
    p.color = accent;
    canvas.drawRRect(
      RRect.fromRectAndRadius(
        Rect.fromCenter(center: Offset(head, 10), width: 38, height: 11),
        const Radius.circular(4),
      ),
      p,
    );
    canvas.drawLine(Offset(head, 14), Offset(head, 27), p);
    canvas.drawLine(Offset(head - 8, 27), Offset(head + 8, 27), p);
    for (final flip in [false, true]) {
      canvas.save();
      if (flip) {
        canvas.translate(s.width, s.height);
        canvas.rotate(math.pi);
      }
      for (int lane = 0; lane < 3; lane++) {
        final y = s.height * (.27 + lane * .11);
        final path = Path()
          ..moveTo(3, y)
          ..lineTo(s.width * .08, y)
          ..relativeLineTo(14, 14)
          ..lineTo(s.width * .5, y + 14);
        p
          ..color = accent.withValues(alpha: .42)
          ..strokeWidth = 1.5
          ..style = PaintingStyle.stroke;
        canvas.drawPath(path, p);
        p
          ..style = PaintingStyle.fill
          ..color = accent;
        canvas.drawCircle(Offset(4, y), 3, p);
        final metric = path.computeMetrics().first;
        final dot = metric.getTangentForOffset(
          metric.length * ((t * 3 + lane * .27) % 1),
        );
        if (dot != null) canvas.drawCircle(dot.position, 4, p);
      }
      canvas.restore();
    }
  }

  @override
  bool shouldRepaint(_Assembly old) =>
      t != old.t || accent != old.accent || step != old.step;
}
