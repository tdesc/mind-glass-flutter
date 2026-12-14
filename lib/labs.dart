part of 'main.dart';

class Mirror extends StatefulWidget {
  const Mirror({super.key});
  @override
  State<Mirror> createState() => _Mirror();
}

class _Mirror extends State<Mirror> {
  int phase = 0;
  bool running = true;
  static const points = [
    Alignment(.004, -.748),
    Alignment(.432, -.646),
    Alignment(.669, -.181),
    Alignment(.59, .288),
    Alignment(.214, .617),
    Alignment(-.241, .604),
    Alignment(-.62, .24),
    Alignment(-.556, -.355),
  ];
  Timer? timer;
  @override
  void initState() {
    super.initState();
    timer = Timer.periodic(const Duration(seconds: 4), (_) {
      if (running && !MediaQuery.disableAnimationsOf(context))
        setState(() => phase = (phase + 1) % 8);
    });
  }

  @override
  void dispose() {
    timer?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => LayoutBuilder(
    builder: (c, b) {
      final side = math.min(b.maxWidth, b.maxHeight);
      return Column(
        children: [
          Expanded(
            child: AspectRatio(
              aspectRatio: 1,
              child: LayoutBuilder(
                builder: (c, b) {
                  final d = b.maxWidth;
                  return Stack(
                    alignment: Alignment.center,
                    children: [
                      ClipOval(
                        child: Image.network(
                          asset('/thought-loop.webp'),
                          width: d,
                          height: d,
                          fit: BoxFit.fill,
                        ),
                      ),
                      for (int i = 0; i < 8; i++)
                        Positioned(
                          left: d * (.5 + points[i].x * .5 - .076),
                          top: d * (.5 + points[i].y * .5 - .076),
                          child: Semantics(
                            button: true,
                            label: locale['phases'][i][0],
                            child: GestureDetector(
                              onTap: () => setState(() {
                                phase = i;
                                running = false;
                              }),
                              child: AnimatedContainer(
                                duration: const Duration(milliseconds: 260),
                                width: d * .152,
                                height: d * .152,
                                decoration: BoxDecoration(
                                  shape: BoxShape.circle,
                                  color: i == phase
                                      ? gold.withValues(alpha: .21)
                                      : Colors.transparent,
                                  border: Border.all(
                                    width: 1.6,
                                    color: i == phase
                                        ? const Color(0xff955521)
                                        : Colors.transparent,
                                  ),
                                ),
                              ),
                            ),
                          ),
                        ),
                      Container(
                        width: d * .414,
                        height: d * .305,
                        decoration: BoxDecoration(
                          color: night,
                          borderRadius: BorderRadius.circular(7),
                          border: Border.all(
                            color: const Color(0xff967851),
                            width: 2,
                          ),
                        ),
                        child: AnimatedSwitcher(
                          duration: const Duration(milliseconds: 420),
                          transitionBuilder: (w, a) => ScaleTransition(
                            scale: a,
                            child: FadeTransition(opacity: a, child: w),
                          ),
                          child: Column(
                            key: ValueKey(phase),
                            mainAxisAlignment: MainAxisAlignment.center,
                            children: [
                              PhaseInk(phase, d * .18, key: ValueKey(phase)),
                              Padding(
                                padding: const EdgeInsets.symmetric(
                                  horizontal: 6,
                                ),
                                child: FittedBox(
                                  child: label(
                                    locale['phases'][phase][0],
                                    color: Colors.white,
                                    size: d * .048,
                                  ),
                                ),
                              ),
                            ],
                          ),
                        ),
                      ),
                    ],
                  );
                },
              ),
            ),
          ),
          SizedBox(
            height: side < 330 ? 31 : 42,
            child: TextButton(
              onPressed: () => setState(() => running = !running),
              child: label(
                '0${phase + 1} / 08    ${running ? l("Pause|Пауза|暂停") : l("Resume|Продолжить|继续")}',
                size: 13,
                color: ink,
              ),
            ),
          ),
        ],
      );
    },
  );
}

class Lab extends StatefulWidget {
  final int i;
  final ValueChanged<String> go;
  const Lab({super.key, required this.i, required this.go});
  @override
  State<Lab> createState() => _Lab();
}

class _Lab extends State<Lab> {
  int step = 0, mode = 0, batch = 4, order = 17, threshold = 75;
  bool memory = true, guard = true, strict = false, ran = false;
  final log = <int>[], history = <List<int>>[];
  @override
  Widget build(BuildContext context) {
    final i = widget.i;
    final intro = data['intro'][i], link = locale['sources'][i][0];
    final small = MediaQuery.sizeOf(context).width < 880;
    if (i == 2)
      return Container(
        constraints: const BoxConstraints(maxWidth: 1120),
        padding: EdgeInsets.all(small ? 8 : 28),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            landingEntry(widget.go),
            gap(12),
            const FactoryRun(),
            ExpansionTile(
              initiallyExpanded: Uri.base.queryParameters.containsKey(
                "duplicates",
              ),
              iconColor: gold,
              collapsedIconColor: gold,
              title: label(
                l('Duplicate order lab|Эксперимент с повторами|重复订单实验'),
                color: gold,
              ),
              children: [factory()],
            ),
            wrap([
              action(
                l('Overview|К обзору|返回概览'),
                () => widget.go('$prefix#factory'),
              ),
              action(link[0], () => widget.go(link[1])),
            ]),
          ],
        ),
      );
    final body = [
      thought,
      colony,
      factory,
      () => const Coach(),
      mind,
      maker,
    ][i]();
    final head = Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          children: [
            Expanded(
              child: label(worlds[i][0].toUpperCase(), color: gold, size: 14),
            ),
            action(
              l('Overview|К обзору|返回概览'),
              () => widget.go('$prefix#${names[i]}'),
            ),
          ],
        ),
        gap(10),
        Row(
          children: [
            Expanded(
              child: Text(
                l(intro[0]),
                style: style(
                  small ? 27 : 46,
                  color: const Color(0xfffff3dd),
                ).copyWith(fontFamily: 'serif', letterSpacing: -.85),
              ),
            ),
            if (i != 0 && i != 3)
              SizedBox.square(dimension: small ? 54 : 84, child: portrait(i)),
          ],
        ),
        gap(),
        Text(
          l(intro[1]),
          style: style(
            small ? 15 : 18,
            height: 1.32,
            weight: FontWeight.w500,
            color: const Color(0xffc2d2d7),
          ),
        ),
        gap(20),
      ],
    );
    final links = wrap([
      action(link[0], () => widget.go(link[1])),
      if (i == 5) action(l('Notebook|Блокнот|画板'), () => notebook(context)),
      if (i == 3 || i == 5)
        action(
          l('Details|Подробнее|详情'),
          () => widget.go('$prefix${names[i]}.html'),
        ),
    ]);
    return Container(
      constraints: const BoxConstraints(maxWidth: 1250),
      padding: EdgeInsets.all(small ? 16 : 36),
      child: small
          ? Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [head, body, gap(), links],
            )
          : Row(
              children: [
                Expanded(
                  flex: 4,
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [head, links],
                  ),
                ),
                gap(46),
                Expanded(flex: 6, child: body),
              ],
            ),
    );
  }

  Widget options(List<String> labels, int selected, ValueChanged<int> fn) =>
      wrap([
        for (int j = 0; j < labels.length; j++)
          action(
            labels[j],
            () => setState(() => fn(j)),
            selected: j == selected,
          ),
      ]);
  Widget card(List<Widget> children) => panel(
    Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: children),
  );
  Widget thought() => card([
    label(
      l(
        'Now 08:05 · Due 08:03|Сейчас 08:05 · По расписанию 08:03|现在 08:05 · 计划 08:03',
      ),
      color: gold,
    ),
    gap(),
    SizedBox(
      height: 108,
      child: Stack(
        children: [
          const Center(child: Divider(color: mint, thickness: 3)),
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              for (int j = 0; j < 5; j++)
                Icon(
                  j == 2 ? Icons.location_on : Icons.circle,
                  size: j == 2 ? 34 : 14,
                  color: j == 2 ? gold : mint,
                ),
            ],
          ),
          if (step > 0)
            AnimatedAlign(
              duration: const Duration(milliseconds: 900),
              curve: Curves.easeInOut,
              alignment: step == 1 ? Alignment.topLeft : Alignment.topRight,
              child: const Icon(Icons.directions_bus, size: 40, color: mint),
            ),
        ],
      ),
    ),
    label(
      [
        l(
          'I missed it. I’ll walk. But where is the bus?|«Я опоздал. Пойду пешком». А где автобус сейчас?|“错过了，走路吧。” 公交车在哪儿？',
        ),
        l(
          'Two stops away. The bus is late. You can wait.|До остановки ещё две остановки пути. Автобус задержался, вы успеваете.|还差两站。公交车晚点了，等一等。',
        ),
        l(
          'Two stops past you. Time to walk.|Автобус проехал вашу остановку. Пора идти пешком.|已驶过两站，可以步行了。',
        ),
      ][step],
    ),
    gap(),
    wrap([
      action(
        [
          l('Track the bus|Посмотреть, где автобус|查看公交位置'),
          l('What if it passed?|А если уже ушёл?|如果已经开走了呢？'),
          l('If it’s running late|Если он задержался|如果晚点了'),
        ][step],
        () => setState(() => step = step == 1 ? 2 : 1),
        selected: true,
      ),
      action(l('Restart|Сначала|重新开始'), () => setState(() => step = 0)),
    ]),
  ]);
  Widget colony() {
    final totals = List.generate(
      3,
      (i) => history.fold<int>(0, (n, row) => n + row[i]),
    );
    return card([
      Center(
        child: Container(
          padding: const EdgeInsets.symmetric(horizontal: 32, vertical: 7),
          color: const Color(0xff835d28),
          child: label('NOVA'),
        ),
      ),
      const Center(
        child: Text('╱                ╲', style: TextStyle(color: gold)),
      ),
      Row(
        children: [
          for (int j = 0; j < 2; j++)
            Expanded(
              child: Column(
                children: [
                  AnimatedContainer(
                    duration: const Duration(milliseconds: 360),
                    margin: const EdgeInsets.symmetric(horizontal: 6),
                    padding: const EdgeInsets.all(9),
                    width: double.infinity,
                    color: j == 0 || !memory
                        ? const Color(0xff783e4c)
                        : const Color(0xff20574f),
                    child: Column(
                      children: [
                        label(j == 0 ? 'A' : 'B'),
                        label(
                          j == 0 || !memory || mode == 1
                              ? l('Retry|Повтор|重试')
                              : l('Wait|Ждать|等待'),
                          size: 14,
                        ),
                      ],
                    ),
                  ),
                  gap(5),
                  label('${l("Duplicates|Дубли|重复")} ${totals[j]}', size: 14),
                ],
              ),
            ),
        ],
      ),
      gap(7),
      label(
        '${l("Orders|Заказы|订单")} ${history.length}   /   ${l("Pending|Ожидание|等待")} ${totals[2]}',
        center: true,
        size: 13,
      ),
      const Divider(color: Colors.white24),
      if (!ran)
        label(
          mode == 1
              ? l(
                  'The order was lost. Both teams retry.|Заказ потерян. Обе команды повторят запрос.|订单丢失。两队都会重试。',
                )
              : memory
              ? l(
                  'B checks the log before retrying.|B проверит журнал перед повтором.|B 会先查看日志。',
                )
              : l('Both teams retry.|Обе команды повторят запрос.|两队都会重试。'),
          size: 14,
          color: mint,
        ),
      if (ran)
        label(
          !memory
              ? l('Both retry immediately.|Обе команды повторили запрос.|两队都重试。')
              : [
                  l(
                    'B found the launch and waited.|B нашла запуск и не повторила заказ.|B 找到了启动记录。',
                  ),
                  l(
                    'Both recover the lost order.|Обе команды восстановили заказ.|两队都恢复了订单。',
                  ),
                  l(
                    'B waits for the log.|B ждёт обновления журнала.|B 等待日志更新。',
                  ),
                ][mode],
          color: mint,
        ),
      gap(),
      options(
        [
          l('Started|Запущен|已启动'),
          l('Lost|Потерян|已丢失'),
          l('Log late|Журнал отстаёт|日志延迟'),
        ],
        mode,
        (v) {
          mode = v;
          ran = false;
        },
      ),
      gap(6),
      options(
        [
          l('Team B · No memory|Команда B · Без памяти|B 队 · 无记忆'),
          l('Team B · Memory|Команда B · С памятью|B 队 · 有记忆'),
        ],
        memory ? 1 : 0,
        (v) {
          memory = v == 1;
          ran = false;
        },
      ),
      gap(),
      wrap([
        action(
          l('Run|Запустить|运行'),
          () => setState(() {
            history.add([
              mode != 1 ? 1 : 0,
              mode != 1 && !memory ? 1 : 0,
              mode == 2 && memory ? 1 : 0,
            ]);
            ran = true;
          }),
          selected: true,
        ),
        action(
          l('Reset|Сбросить|重置'),
          () => setState(() {
            history.clear();
            ran = false;
          }),
        ),
      ]),
    ]);
  }

  Widget factory() => card([
    label('ID $order    × $batch', size: 24, color: gold),
    Slider(
      min: 1,
      max: 8,
      value: batch.toDouble(),
      divisions: 7,
      onChanged: (v) => setState(() => batch = v.round()),
    ),
    options(
      [l('Every click|Каждый клик|每次点击'), l('One per ID|Один на заказ|按编号去重')],
      guard ? 1 : 0,
      (i) => guard = i == 1,
    ),
    gap(22),
    wrap([
      for (final id in log.reversed.take(8))
        Chip(
          label: Text('${id.abs()} ${id > 0 ? "✓" : "×"}'),
          backgroundColor: id > 0 ? mint : gold,
        ),
    ]),
    gap(),
    label(
      '${l("Requests|Запросы|请求")}  ${log.length}    /    ${l("Builds|Сборки|构建")}  ${log.where((e) => e > 0).length}',
    ),
    gap(),
    wrap([
      action(
        l('Send requests · |Отправить запросы · |发送请求 · ') + batch.toString(),
        () => setState(() {
          for (int j = 0; j < batch; j++) {
            log.add(guard && log.contains(order) ? -order : order);
          }
        }),
        selected: true,
      ),
      action(l('New ID|Новый заказ|新订单'), () => setState(() => order++)),
      action(
        l('Reset|Сбросить|重置'),
        () => setState(() {
          log.clear();
          order = 17;
        }),
      ),
    ]),
  ]);
  Widget mind() {
    final a = locale['phases'][step];
    return card([
      Diagram(step, (i) => setState(() => step = i)),
      gap(8),
      label(
        '${step + 1} / 8   ·   ${a[0]}',
        color: gold,
        size: 22,
        center: true,
      ),
      gap(),
      label(
        mode == 1 && step >= 6
            ? (step == 6
                  ? l(
                      'The log is offline. Did order 17 start?|Журнал недоступен. Заказ № 17 запустился?|日志不可用。订单 17 启动了吗？',
                    )
                  : l(
                      'Wait for evidence before retrying.|Дождитесь подтверждения перед повтором.|等待证据再重试。',
                    ))
            : a[1],
      ),
      gap(20),
      options(
        [l('Launch found|Есть запуск|已启动'), l('Log offline|Нет доступа|日志离线')],
        mode,
        (i) {
          mode = i;
          step = 6;
        },
      ),
      gap(),
      wrap([
        if (step > 0) action(l('Back|Назад|上一步'), () => setState(() => step--)),
        action(
          step == 7 ? l('Restart|Сначала|重新开始') : l('Next|Далее|下一步'),
          () => setState(() => step = (step + 1) % 8),
          selected: true,
        ),
      ]),
    ]);
  }

  Widget maker() {
    const items = [('16', 96), ('17 A', 84), ('18', 68), ('17 B', 47)];
    bool pass((String, int) row) =>
        row.$2 >= threshold && (!strict || row.$1.startsWith('17'));
    return card([
      label('${l("Similarity|Сходство|相似度")}   $threshold%', color: gold),
      Slider(
        min: 40,
        max: 100,
        divisions: 60,
        value: threshold.toDouble(),
        onChanged: (v) => setState(() => threshold = v.round()),
      ),
      for (final r in items)
        Padding(
          padding: const EdgeInsets.symmetric(vertical: 10),
          child: Row(
            children: [
              SizedBox(width: 64, child: label('#${r.$1}')),
              Expanded(
                child: LinearProgressIndicator(
                  value: r.$2 / 100,
                  color: pass(r)
                      ? (r.$1.startsWith('17') ? mint : gold)
                      : Colors.grey,
                  minHeight: 15,
                ),
              ),
              gap(),
              label('${r.$2}% ${pass(r) ? "✓" : "–"}'),
            ],
          ),
        ),
      gap(),
      options(
        [
          l('Similarity|По сходству|相似度'),
          l('Also match ID|Сверять номер|核对编号'),
        ],
        strict ? 1 : 0,
        (v) => strict = v == 1,
      ),
      gap(),
      label('${l("Matches|Совпадения|匹配")}  ${items.where(pass).length}'),
      if (!strict && threshold <= 96)
        label(
          l(
            'The wording matches, but the ID is 16. We need 17.|Текст похож, но номер другой. Наш заказ № 17, а запись относится к № 16.|内容相似，但编号是 16。我们要找的是 17。',
          ),
          color: gold,
        ),
    ]);
  }
}

Widget panel(Widget child) => Container(
  width: double.infinity,
  padding: const EdgeInsets.all(14),
  decoration: BoxDecoration(
    color: slate,
    border: Border.all(color: Colors.white24),
    borderRadius: BorderRadius.circular(6),
  ),
  child: DefaultTextStyle(
    style: style(16, color: Colors.white, height: 1.4),
    child: child,
  ),
);

class Coach extends StatefulWidget {
  const Coach({super.key});
  @override
  State<Coach> createState() => _Coach();
}

class _Coach extends State<Coach> {
  int step = 0;
  Timer? timer;
  void stop() {
    timer?.cancel();
    timer = null;
  }

  @override
  void dispose() {
    stop();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final List cues = data['cues'], cue = cues[step];
    return panel(
      Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          ClipRRect(
            borderRadius: BorderRadius.circular(12),
            child: Container(
              height: 255,
              decoration: BoxDecoration(
                color: night,
                image: DecorationImage(
                  image: NetworkImage(asset('/mid.webp')),
                  fit: BoxFit.cover,
                ),
              ),
              child: Container(
                padding: const EdgeInsets.all(12),
                decoration: const BoxDecoration(
                  gradient: LinearGradient(
                    begin: Alignment.topCenter,
                    end: Alignment.bottomCenter,
                    colors: [
                      Colors.black54,
                      Colors.transparent,
                      Colors.black87,
                    ],
                  ),
                ),
                child: Column(
                  children: [
                    Row(
                      children: [
                        label(
                          '${cue[0]}  ·  ${l("DEMO|ДЕМО|演示")}',
                          color: gold,
                        ),
                        const Spacer(),
                        const SizedBox(),
                      ],
                    ),
                    const Spacer(),
                    Row(
                      children: [
                        SizedBox.square(dimension: 80, child: portrait(3)),
                        gap(8),
                        Expanded(child: label(l(cue[5]), color: Colors.white)),
                      ],
                    ),
                  ],
                ),
              ),
            ),
          ),
          gap(),
          Row(
            children: [
              for (int j = 0; j < cues.length; j++)
                Expanded(
                  child: Container(
                    height: 4,
                    margin: const EdgeInsets.symmetric(horizontal: 2),
                    color: j == step ? gold : Colors.white24,
                  ),
                ),
            ],
          ),
          gap(10),
          for (final meter in [
            ('HP  ${cue[3]}%', double.parse(cue[3]) / 100, mint),
            (
              'MP  ${cue[1]} / ${cue[2]}',
              double.parse(cue[1]) / double.parse(cue[2]),
              Colors.lightBlueAccent,
            ),
          ])
            Row(
              children: [
                SizedBox(width: 116, child: label(meter.$1, size: 13)),
                Expanded(
                  child: LinearProgressIndicator(
                    value: meter.$2,
                    color: meter.$3,
                    minHeight: 8,
                  ),
                ),
              ],
            ),
          gap(),
          wrap([
            for (int j = 0; j < 4; j++)
              action(
                '${cues[j][0]} · ${l(cues[j][4])}',
                () => setState(() {
                  stop();
                  step = j;
                }),
                selected: j == step,
              ),
            action(
              timer == null ? l('Play|Смотреть|播放') : l('Pause|Пауза|暂停'),
              () => setState(() {
                if (timer != null) {
                  stop();
                  return;
                }
                step = (step + 1) % 4;
                timer = Timer.periodic(
                  const Duration(milliseconds: 4400),
                  (_) => setState(() {
                    if (step < 3) {
                      step++;
                    } else {
                      stop();
                    }
                  }),
                );
              }),
            ),
          ]),
        ],
      ),
    );
  }
}
