part of 'main.dart';

const _bg = Color(0xff0c151e),
    _panel = Color(0xff152432),
    _ice = Color(0xffa4bac8),
    _sun = Color(0xffffb565),
    _aqua = Color(0xff78ead0);
const _crew = [_sun, Color(0xffff92ac), Color(0xff7acfff), _aqua];
const _roles = [
  'Nova|Нова|诺瓦',
  'Maya|Майя|玛雅',
  'Engineer|Инженер|工程师',
  'Reviewer|Проверяющий|测试员',
];
const _steps = [
  'Brief|Заказ|任务',
  'Crew|Команда|团队',
  'Design|Модель|设计',
  'Build|Сборка|建造',
  'Red Night|Красная ночь|红夜',
  'Diagnosis|Разбор|诊断',
  'Acceptance|Приёмка|验收',
];
const _actors = [0, 0, 1, 2, 3, 2, 3];
const _times = [19, 23, 29, 39, 26, 25, 24];
const _headlines = [
  'One repair, two players|Один ремонт на двоих|一次维修，两位玩家',
  'Who builds what?|Кто за что отвечает?|谁来做什么？',
  'Meet your PIP|Знакомьтесь, PIP|认识你的 PIP',
  'An outpost takes shape|Собираем аванпост|建造前哨站',
  'Two screens disagree|Игроки видят разное|两块屏幕不一致',
  'Trace the signal|Проверяем сигнал|追踪信号',
  'Ready for a playtest|Готово к плейтесту|可以试玩了',
];
const _dialog = [
  'Before nightfall, build a robot that can repair the perimeter. Both players must see the same result.|До темноты нам нужен робот для ремонта периметра. Оба игрока должны увидеть один и тот же результат.|天黑前造好能修复边界的机器人。两位玩家必须看到相同的结果。',
  'Maya designs PIP. Our engineer builds the outpost. The reviewer will compare both screens.|Майя собирает PIP, инженер строит базу. Проверяющий сравнит два экрана после ремонта.|玛雅设计 PIP，工程师建造基地。测试员将对比修复后的两个画面。',
  'Choose a shell. The beacon helps us follow PIP in the dark. All three models share one repair tool.|Выберите корпус. По маячку мы узнаем PIP в темноте. Инструмент для ремонта у всех трёх одинаковый.|选择外壳。信标让你在夜间找到 PIP。三种型号使用相同的维修工具。',
  'First the ARK, then power and the workshop. Follow the glowing line to the damaged panel.|Сначала ставим ARK, подключаем питание и мастерскую. Световая дорожка ведёт к повреждённой панели.|先建造 ARK，再连接电源和工坊。沿着光路找到损坏的面板。',
  'PIP finished. Player one sees a repair. Player two still sees a fault. What should we do?|PIP закончил работу. У первого игрока панель исправна, у второго всё ещё мигает авария. Что делать?|PIP 已完成维修。第一位玩家看到面板正常，第二位仍看到警报。怎么办？',
  'The log shows a completed repair. Only the second screen needs an update.|В журнале уже есть один ремонт. Второму игроку не пришло обновление. Передадим ему состояние панели.|记录显示维修已完成。只需更新第二个画面。',
  'Both screens agree. We tested the same command twice. PIP repaired the panel once.|Оба экрана совпадают. Мы повторили команду с тем же номером и убедились, что ремонт остался один.|两个画面一致。重复发送同一指令，PIP 只维修了一次。',
];
const _outputs = [
  'Acceptance rule|Условие приёмки|验收标准',
  'Three assignments|Три задания|三项任务',
  'PIP',
  'ARK + Workshop|ARK и мастерская|ARK 和工坊',
  'Two reports|Два отчёта|两份报告',
  'Server log|Журнал сервера|服务器记录',
  'Test report|Итог проверки|测试报告',
];
const _shells = ['ATLAS', 'BLOOM', 'EMBER'];
Widget landingEntry(ValueChanged<String> go) => Material(
  color: _panel,
  borderRadius: BorderRadius.circular(16),
  child: ListTile(
    onTap: () => go('${prefix}#first-landing'),
    leading: const Icon(Icons.rocket_launch_rounded, color: _sun),
    title: label('First Landing', color: Colors.white, size: 20),
    subtitle: label(
      l('Enter the workshop|Войти в мастерскую|进入工坊'),
      color: _aqua,
      size: 15,
    ),
    trailing: const Icon(Icons.play_circle_fill, color: _sun, size: 36),
  ),
);

class Landing extends StatefulWidget {
  const Landing({super.key, required this.go});
  final ValueChanged<String> go;
  @override
  State<Landing> createState() => _Landing();
}

class _Landing extends State<Landing> with SingleTickerProviderStateMixin {
  int step = 0, shell = 0;
  bool playing = true, repeat = false, reduce = false, logOpen = false;
  int speed = 1;
  double seconds = 0;
  late final AnimationController timer = AnimationController(
    vsync: this,
    duration: const Duration(days: 1),
    animationBehavior: AnimationBehavior.preserve,
  )..addListener(tick);
  Duration? previous;
  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    reduce = MediaQuery.disableAnimationsOf(context);
    if (reduce) {
      playing = false;
      timer.stop();
    } else if (playing && !timer.isAnimating) {
      previous = null;
      timer.forward();
    }
  }

  void tick() {
    final now = timer.lastElapsedDuration ?? Duration.zero;
    final delta = (now - (previous ?? now)).inMicroseconds / 1e6;
    previous = now;
    if (!playing) return;
    final before = seconds;
    seconds += delta.clamp(0, .25) * speed;
    if (seconds >= _times[step]) {
      if (step == 4 || step == 6) {
        toggle();
      } else {
        jump(step + 1);
      }
    } else if ((seconds * 5).floor() != (before * 5).floor() && mounted) {
      setState(() {});
    }
  }

  void toggle() {
    if (playing) {
      timer.stop();
    } else {
      previous = null;
      timer.forward();
    }
    setState(() => playing = !playing);
  }

  void jump(int n) {
    if (n < 0 || n > 6) return;
    setState(() {
      step = n;
      seconds = playing ? 0 : _times[n] * .86;
      if (n <= 4) repeat = false;
    });
  }

  void branch(bool retry) {
    repeat = retry;
    jump(5);
    if (!playing && !reduce) toggle();
  }

  @override
  void dispose() {
    timer.dispose();
    super.dispose();
  }

  String get explanation => step == 6 && !repeat
      ? l(
          "Both players see the repaired panel. One command, one repair. Only the missing update was sent.|Теперь оба игрока видят исправную панель. Одна команда, один ремонт. Мы дослали только пропущенное обновление.|两位玩家都能看到面板已修复。只补发了更新，一条指令，一次维修。",
        )
      : step == 4 && !reduce && seconds < 4
      ? l(
          "Watch PIP repair the panel. Will both players see the light change?|PIP чинит панель. Увидят ли оба игрока, как сменится сигнал?|PIP 正在维修面板。两位玩家都能看到信号变化吗？",
        )
      : step == 5 && repeat
      ? l(
          'The server recognised the duplicate command. No extra repair. The second player still needs the update.|Сервер узнал номер команды и отклонил повтор. Лишнего ремонта нет. Второму игроку всё ещё нужно обновление.|服务器忽略了重复指令，没有再次维修。第二位玩家仍需更新。',
        )
      : l(_dialog[step]);
  String result(int i) => i == 2
      ? 'PIP  /  ${_shells[shell]}'
      : i == 5
      ? l('Commands|Команд|指令') +
            '  ${repeat ? 2 : 1}   ·   ' +
            l('Repairs|Ремонтов|维修') +
            '  1'
      : l(_outputs[i]);
  Widget button(String s, VoidCallback fn, {bool primary = false}) =>
      TextButton(
        style: TextButton.styleFrom(
          backgroundColor: primary ? _sun : const Color(0xff243849),
          foregroundColor: primary ? _bg : Colors.white,
          minimumSize: const Size(44, 44),
          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(12),
          ),
        ),
        onPressed: fn,
        child: label(s, size: 15, center: true),
      );
  Widget icon(IconData glyph, String hint, VoidCallback fn) => IconButton(
    onPressed: fn,
    tooltip: hint,
    color: Colors.white,
    icon: Icon(glyph),
    style: IconButton.styleFrom(
      backgroundColor: _panel,
      minimumSize: const Size.square(44),
    ),
  );
  Widget text(String s, [double size = 14, Color color = _ice]) => Text(
    s,
    style: style(size, color: color, height: 1.35, weight: FontWeight.w500),
  );
  Widget crew(int i, {bool compact = false}) {
    final active = _actors[step] == i;
    final tasks = [
      l('Assign work|Координация|协调'),
      l('PIP shell|Корпус PIP|PIP 外壳'),
      l('Build ARK|Сборка ARK|建造 ARK'),
      l('Two clients|Два клиента|两个客户端'),
    ];
    final finished = step > [1, 2, 3, 4][i];
    return Container(
      margin: const EdgeInsets.only(bottom: 5),
      padding: EdgeInsets.all(compact ? 4 : 9),
      decoration: BoxDecoration(
        color: active ? _crew[i].withValues(alpha: .10) : Colors.transparent,
        borderRadius: BorderRadius.circular(12),
      ),
      child: Row(
        children: [
          CustomPaint(
            size: Size.square(compact ? 36 : 43),
            painter: _BotBadge(i, timer, () => seconds, active),
          ),
          gap(10),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                label(
                  l(_roles[i]),
                  size: 15,
                  color: active ? _crew[i] : Colors.white,
                ),
                if (!compact) text(active ? result(step) : tasks[i], 13),
              ],
            ),
          ),
          if (compact)
            Flexible(child: text(result(step), 13, _crew[i]))
          else
            Icon(
              active
                  ? Icons.graphic_eq_rounded
                  : finished
                  ? Icons.check_circle_outline
                  : Icons.more_horiz,
              color: active
                  ? _crew[i]
                  : finished
                  ? _aqua
                  : _ice,
              size: 18,
            ),
        ],
      ),
    );
  }

  Widget world(bool small) {
    final time = reduce ? _times[step].toDouble() : seconds;
    return ClipRRect(
      borderRadius: BorderRadius.circular(18),
      child: Stack(
        children: [
          AspectRatio(
            aspectRatio: small ? 1.57 : 1.77,
            child: Semantics(
              image: true,
              label: '${l(_headlines[step])}. ${result(step)}',
              child: RepaintBoundary(
                child: CustomPaint(
                  painter: _Mars(
                    timer,
                    step,
                    shell,
                    () => reduce ? _times[step].toDouble() : seconds,
                    repeat,
                  ),
                ),
              ),
            ),
          ),
          Positioned(
            top: 12,
            left: 14,
            child: label(
              '0${step + 1}   /   ${l(_steps[step]).toUpperCase()}',
              size: small ? 11 : 13,
              color: Colors.white,
            ),
          ),
          if (step >= 4)
            Positioned(
              bottom: 10,
              left: 10,
              right: 10,
              child: Row(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  for (int j = 1; j <= 2; j++)
                    Container(
                      margin: const EdgeInsets.symmetric(horizontal: 4),
                      padding: const EdgeInsets.symmetric(
                        horizontal: 11,
                        vertical: 6,
                      ),
                      decoration: BoxDecoration(
                        borderRadius: BorderRadius.circular(7),
                        color: _bg.withValues(alpha: .9),
                      ),
                      child: label(
                        '${l("Player|Игрок|玩家")} $j   ' +
                            (j == 1 && step == 4 && time < 4
                                ? '…'
                                : j == 2 && step != 6
                                ? '!'
                                : '✓'),
                        color: j == 2 && step != 6 ? _sun : _aqua,
                        size: 13,
                      ),
                    ),
                ],
              ),
            ),
        ],
      ),
    );
  }

  Widget story(bool small) => Column(
    crossAxisAlignment: CrossAxisAlignment.start,
    children: [
      if (small) crew(_actors[step], compact: true),
      Text(
        l(_headlines[step]),
        style: style(small ? 22 : 29, color: Colors.white, height: 1.15),
      ),
      gap(6),
      Semantics(
        liveRegion: true,
        child: text(explanation, small ? 15 : 17, const Color(0xffcee0e6)),
      ),
      if (step == 2) ...[
        gap(8),
        wrap([
          for (int j = 0; j < 3; j++)
            button(
              _shells[j],
              () => setState(() => shell = j),
              primary: shell == j,
            ),
        ]),
      ],
    ],
  );
  Widget controls() => wrap([
    if (step > 0)
      icon(
        Icons.skip_previous_rounded,
        l('Back|Назад|上一步'),
        () => jump(step - 1),
      ),
    if (!reduce && seconds < _times[step])
      icon(
        playing ? Icons.pause_rounded : Icons.play_arrow_rounded,
        l(playing ? 'Pause|Пауза|暂停' : 'Play|Продолжить|继续'),
        toggle,
      ),
    if (!reduce && step < 4)
      button(
        '$speed×',
        () => setState(
          () => speed = speed == 1
              ? 3
              : speed == 3
              ? 6
              : 1,
        ),
      ),
    if (step == 4) ...[
      button(
        l('Check log|Сверить журнал|查看记录'),
        () => branch(false),
        primary: true,
      ),
      button(l('Retry|Повторить|重试'), () => branch(true)),
    ] else
      button(
        step == 6
            ? l('Restart|Сначала|重新开始')
            : step == 5
            ? l('Sync screens|Обновить экран|同步画面')
            : l('Next|Дальше|下一步'),
        () {
          if (step == 6) {
            jump(0);
            if (!playing && !reduce) toggle();
          } else {
            jump(step + 1);
          }
        },
        primary: true,
      ),
  ]);
  @override
  Widget build(BuildContext context) {
    final w = MediaQuery.sizeOf(context).width, small = w < 900;
    final rail = Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        label(l('WORKSHOP|МАСТЕРСКАЯ|工坊'), size: 12, color: _ice),
        gap(12),
        for (int i = 0; i < 4; i++) crew(i),
        const Divider(color: Colors.white12, height: 24),
        label(l('ACTIVITY|ЖУРНАЛ|记录'), size: 12, color: _ice),
        gap(7),
        for (int j = step; j >= 0; j--)
          Padding(
            padding: const EdgeInsets.symmetric(vertical: 4),
            child: text(
              '0${j + 1}    ${result(j)}',
              14,
              j == step ? _aqua : _ice,
            ),
          ),
      ],
    );
    final panel = Container(
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(18),
        color: _panel,
      ),
      child: rail,
    );
    final main = Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        world(small),
        gap(small ? 11 : 18),
        story(small),
        gap(12),
        controls(),
      ],
    );
    return Scaffold(
      backgroundColor: _bg,
      body: SafeArea(
        child: DefaultTextStyle(
          style: style(16, color: Colors.white),
          child: SingleChildScrollView(
            child: Center(
              child: Container(
                constraints: const BoxConstraints(maxWidth: 1330),
                padding: EdgeInsets.symmetric(
                  horizontal: small ? 12 : 32,
                  vertical: small ? 6 : 20,
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        TextButton(
                          onPressed: () => widget.go('${prefix}#demo-factory'),
                          child: label(
                            '‹  Glass Factory',
                            color: _sun,
                            size: 15,
                          ),
                        ),
                        const Spacer(),
                        for (int j = 0; j < 3; j++)
                          TextButton(
                            style: TextButton.styleFrom(
                              minimumSize: const Size(42, 44),
                              padding: EdgeInsets.zero,
                            ),
                            onPressed: () => widget.go(
                              ['/', '/ru/', '/zh/'][j] + '#first-landing',
                            ),
                            child: label(
                              ['EN', 'RU', '中文'][j],
                              color: j == lang ? _aqua : _ice,
                              size: 14,
                            ),
                          ),
                      ],
                    ),
                    Row(
                      children: [
                        Expanded(
                          child: Text(
                            'First Landing',
                            style: style(small ? 32 : 48, color: Colors.white)
                                .copyWith(
                                  letterSpacing: -1.4,
                                  fontFamily: 'Oswald',
                                ),
                          ),
                        ),
                        if (small)
                          button(l('Crew & log|Команда и журнал|团队与记录'), () {
                            setState(() => logOpen = !logOpen);
                            if (logOpen && playing) toggle();
                          })
                        else
                          text(
                            'GF-ORDER-001    /    ' +
                                l('SIMULATION|СИМУЛЯЦИЯ|模拟'),
                            14,
                            _ice,
                          ),
                      ],
                    ),
                    if (small)
                      text(
                        'GF-ORDER-001    /    ' + l('SIMULATION|СИМУЛЯЦИЯ|模拟'),
                        11,
                      ),
                    gap(small ? 4 : 14),
                    Row(
                      children: [
                        for (int i = 0; i < 7; i++)
                          Expanded(
                            child: Semantics(
                              selected: step == i,
                              child: TextButton(
                                style: TextButton.styleFrom(
                                  padding: const EdgeInsets.symmetric(
                                    horizontal: 2,
                                  ),
                                  minimumSize: const Size(0, 44),
                                ),
                                onPressed: i > 4 && step < 5
                                    ? null
                                    : () => jump(i),
                                child: Column(
                                  children: [
                                    ExcludeSemantics(
                                      child: LinearProgressIndicator(
                                        minHeight: 3,
                                        value: i < step
                                            ? 1
                                            : i == step
                                            ? math.max(
                                                .12,
                                                reduce
                                                    ? 1.0
                                                    : math.min(
                                                        1.0,
                                                        seconds / _times[step],
                                                      ),
                                              )
                                            : 0,
                                        color: i == step ? _sun : _aqua,
                                        backgroundColor: const Color(
                                          0xff2e4554,
                                        ),
                                      ),
                                    ),
                                    gap(5),
                                    label(
                                      small ? '0${i + 1}' : l(_steps[i]),
                                      size: small ? 12 : 14,
                                      color: i == step ? _sun : _ice,
                                    ),
                                  ],
                                ),
                              ),
                            ),
                          ),
                      ],
                    ),
                    gap(small ? 4 : 12),
                    if (small) ...[
                      if (logOpen) ...[panel, gap()],
                      main,
                    ] else
                      Row(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          SizedBox(width: 270, child: panel),
                          gap(24),
                          Expanded(child: main),
                        ],
                      ),
                    gap(14),
                    text(
                      l(
                        'Story based on Colony Land. Roles and test results are simulated.|По материалам Colony Land. Роли и результаты испытания смоделированы.|基于 Colony Land。角色和测试结果为模拟。',
                      ),
                      12,
                    ),
                  ],
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}
