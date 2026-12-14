part of 'main.dart';

Widget reader(Map? page, ValueChanged<String> go, Map<int, GlobalKey> marks) {
  if (page == null)
    return action('mind.glass', () => go(prefix), selected: true);
  final factoryPage =
      Uri.base.path.split('/').last.split('.').first == 'factory';
  final List blocks = page['blocks'];
  final Map anchors = page['anchors'];
  final gabi = anchors.containsKey('coach'),
      book = anchors.containsKey('greet'),
      front = anchors.containsKey('neocortex'),
      article = anchors.containsKey('s1');
  Widget block(int i) {
    final row = blocks[i];
    final String type = row[0], text = row[1], url = row[2];
    if (front && i < 6) return const SizedBox();
    if (gabi && i >= 8 && i <= 10) return const SizedBox();
    if (book && i >= anchors['greet'] && i < anchors['thought-notes'])
      return i == anchors['greet']
          ? const SizedBox(
              height: 430,
              child: Center(
                child: AspectRatio(aspectRatio: 1, child: Mirror()),
              ),
            )
          : const SizedBox();
    if (book && i >= anchors['walk-title'] - 1 && i < anchors['inside'])
      return i == anchors['walk-title'] - 1 ? const Walk() : const SizedBox();
    if (anchors.isEmpty &&
        Uri.base.path.split('/').last.split('.').first == 'status' &&
        i >= 3 &&
        i <= 39)
      return i == 3 ? const Observation() : const SizedBox();
    if (book && i >= anchors['inside'] + 3 && i < anchors['claim'] - 2)
      return const SizedBox();
    if (book && i >= anchors['catalog'] + 2)
      return i == anchors['catalog'] + 2 ? const Cabinet() : const SizedBox();
    final file = Uri.base.path.split('/').last.split('.').first;
    if (type == 'a' && row.length > 3)
      return ResearchLink(row[3], () => go(url));
    if (file.startsWith('crystal-maiden-')) {
      if (i == 1)
        return Padding(
          padding: const EdgeInsets.symmetric(vertical: 18),
          child: label(
            l(
              'Crystal Maiden · Match review|Crystal Maiden · Разбор матча|水晶室女 · 比赛分析',
            ),
            size: 28,
          ),
        );
      if (i == 2 || i == 3) return const SizedBox();
      if (i == 4)
        return Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            label(text, size: 19),
            ExpansionTile(
              iconColor: gold,
              collapsedIconColor: gold,
              title: label(
                l('Technical details|Технические сведения|技术信息'),
                color: gold,
              ),
              children: [
                for (int j = 1; j <= 3; j++) label(blocks[j][1], size: 14),
              ],
            ),
          ],
        );
    }
    if (file == 'maker' && type == 'inline' && i == 2)
      return Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          label(text, size: 22),
          readingLink(
            l(
              'See the light switch experiment|Посмотреть опыт с выключателями|查看开关实验',
            ),
            () => go(row[3][0][1]),
          ),
        ],
      );
    if (type == 'inline')
      return Padding(
        padding: const EdgeInsets.symmetric(vertical: 8),
        child: Text.rich(
          TextSpan(
            children: [
              for (final run in row[3])
                if (run[1] == '')
                  TextSpan(text: run[0])
                else
                  WidgetSpan(
                    alignment: PlaceholderAlignment.middle,
                    child: TextButton(
                      onPressed: () => go(run[1]),
                      child: Text(
                        run[0],
                        style: style(
                          16,
                          color: ink,
                        ).copyWith(decoration: TextDecoration.underline),
                      ),
                    ),
                  ),
            ],
          ),
          style: style(17, height: 1.5, weight: FontWeight.w400),
        ),
      );
    if (factoryPage && i == 3)
      return Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(text, style: style(18, height: 1.5, weight: FontWeight.w400)),
          gap(),
          action(
            l(
              'Open the duplicate order lab|Открыть эксперимент с повторами|打开重复订单实验',
            ),
            () => go('${prefix}?duplicates=1#demo-factory'),
            fg: Colors.white,
            bg: ink,
          ),
        ],
      );
    if (file == 'threshold' && i == 0)
      return editorialNote(
        l(
          'Five stops through Colony · a companion to Glass Mind|Пять станций Колонии · путеводитель к Glass Mind|走过 Colony 的五站 · Glass Mind 导读',
        ),
      );
    if (file == 'arc-agi-3' && i >= 3 && i <= 5)
      return i == 3
          ? editorialNote(blocks.sublist(3, 6).map((b) => b[1]).join(' · '))
          : const SizedBox();
    if (article && (i == anchors['s1'] + 2 || i == anchors['s1'] + 3))
      return editorialNote(text);
    if (book && i >= 3 && i <= 5)
      return i == 3
          ? wrap([
              action(
                blocks[5][1],
                () => go(blocks[5][2]),
                fg: Colors.white,
                bg: ink,
              ),
              for (int j = 3; j <= 4; j++)
                TextButton(
                  onPressed: () => go(blocks[j][2]),
                  child: label(blocks[j][1], size: 15, color: ink),
                ),
            ])
          : const SizedBox();
    if (front &&
        ['✣', '⌁', '✦', '✧', '∞', '✳', '◎', '◇', '↺', '⊣', '→'].contains(text))
      return const SizedBox();
    if (front && anchors.containsValue(i) && type == 'p')
      return Padding(
        padding: const EdgeInsets.only(top: 22),
        child: label(
          text.toUpperCase(),
          size: 13,
          color: const Color(0xff6641a2),
        ),
      );
    if (type == 'figcaption') return editorialNote(text);
    if (file == 'society' && text == '↓') return const SizedBox();
    if (file == 'society' && type == 'li' && RegExp(r'^\d{2} ').hasMatch(text))
      return Padding(
        padding: const EdgeInsets.symmetric(vertical: 10),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            SizedBox(width: 42, child: label(text.substring(0, 2), color: ink)),
            Expanded(
              child: Text(
                text.substring(3),
                style: style(17, height: 1.45, weight: FontWeight.w400),
              ),
            ),
          ],
        ),
      );
    if (type == 'vector') {
      final box = url.split(' ').map(double.parse).toList();
      return AspectRatio(
        aspectRatio: box[2] / box[3],
        child: SvgPicture.string(text),
      );
    }
    if (type == 'image')
      return AspectRatio(
        aspectRatio: 1.6,
        child: Image.network(
          asset(text),
          semanticLabel: url,
          fit: BoxFit.contain,
          errorBuilder: (_, _, _) => label(url),
        ),
      );
    if (type == 'a')
      return Align(
        alignment: Alignment.centerLeft,
        child: TextButton(
          onPressed: () => go(url),
          child: Text(
            text,
            style: style(
              16,
              color: gabi || Uri.base.path.contains("crystal-maiden-")
                  ? gold
                  : ink,
            ).copyWith(decoration: TextDecoration.underline),
          ),
        ),
      );
    if (type == 'pre')
      return Container(
        padding: const EdgeInsets.all(14),
        color: Colors.white60,
        child: SingleChildScrollView(
          scrollDirection: Axis.horizontal,
          child: SelectableText(
            text,
            style: const TextStyle(
              fontFamily: 'monospace',
              fontSize: 14,
              color: night,
            ),
          ),
        ),
      );
    final title = type.startsWith('h'),
        big = type == 'h1',
        strong = type == 'summary' || type == 'dt';
    return Padding(
      padding: EdgeInsets.only(
        top: title
            ? 24
            : strong
            ? 16
            : 5,
        bottom: 9,
      ),
      child: Text(
        type == 'li' ? '•  $text' : text,
        style: style(
          big
              ? 40
              : title
              ? 28
              : 18,
          height: title ? 1.18 : 1.5,
          weight: title || strong ? FontWeight.w800 : FontWeight.w400,
        ).copyWith(fontFamily: title ? 'Oswald' : null),
      ),
    );
  }

  if (anchors.containsKey('nova') && anchors.containsKey('decision')) {
    const ids = ['colony', 'nova', 'test', 'decision'];
    final current = math.max(0, ids.indexOf(Uri.base.fragment));
    final start = anchors[ids[current]] as int;
    final end = current == 3 ? blocks.length : anchors[ids[current + 1]] as int;
    return Builder(
      builder: (context) {
        final wide = MediaQuery.sizeOf(context).width >= 830;
        final copy = Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            label(blocks[start][1], size: 14),
            gap(16),
            Transform.rotate(
              angle: -.034,
              child: Text(
                (blocks[start + 1][1] as String).toUpperCase(),
                style: style(
                  wide ? 62 : 36,
                  height: 1.04,
                  weight: FontWeight.w900,
                ).copyWith(fontFamily: 'Oswald', letterSpacing: -1.6),
              ),
            ),
            gap(15),
            for (int i = start + 2; i < end; i++) block(i),
          ],
        );
        final illustration = SizedBox.square(
          dimension: wide
              ? math.min(480, MediaQuery.sizeOf(context).width * .40)
              : math.min(265, MediaQuery.sizeOf(context).width * .66),
          child: FloatArt(i: [1, 6, 2, 4][current]),
        );
        return entrance(
          Container(
            constraints: const BoxConstraints(maxWidth: 1330),
            padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 24),
            child: wide
                ? Row(
                    children: [
                      Expanded(child: copy),
                      gap(42),
                      illustration,
                    ],
                  )
                : Column(children: [copy, illustration]),
          ),
          key: ValueKey(current),
        );
      },
    );
  }
  final first = article ? anchors['s1'] as int : 0;
  return Container(
    constraints: BoxConstraints(
      maxWidth: factoryPage
          ? 1120
          : front || article
          ? 760
          : 840,
    ),
    padding: const EdgeInsets.fromLTRB(20, 14, 20, 60),
    child: Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        if (factoryPage) ...[
          landingEntry(go),
          gap(12),
          const FactoryRun(),
          gap(24),
        ],
        if (front) frontCover(blocks, go),
        if (!article &&
            !front &&
            !book &&
            !gabi &&
            [
              'colony',
              'maker',
            ].any((n) => Uri.base.path.endsWith('/' + n + '.html')))
          Align(
            alignment: Alignment.centerLeft,
            child: SizedBox.square(
              dimension: 140,
              child: portrait(
                names.indexOf(Uri.base.pathSegments.last.split('.').first),
              ),
            ),
          ),
        if (article)
          ExpansionTile(
            title: label(blocks[0][1]),
            children: [for (int j = 1; j < first; j++) block(j)],
          ),
        for (int i = first; i < blocks.length; i++)
          Column(
            key: anchors.containsValue(i)
                ? marks.putIfAbsent(i, GlobalKey.new)
                : null,
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              if (gabi && i == anchors['coach']) const Coach(),
              if (front && i == anchors['neo-title'] + 2) const Neo(),
              if (gabi && i == 8) const Mana(),
              if (gabi && i == anchors['review'] + 4) const Review(),
              if (book && i == anchors['inside'] + 3)
                Builder(
                  builder: (c) => action(
                    l('Open notebook|Открыть блокнот|打开画板'),
                    () => notebook(c),
                    selected: true,
                  ),
                ),
              block(i),
            ],
          ),
        gap(),
        action(l('All projects|Все проекты|所有项目'), () => go(prefix), bg: ink),
      ],
    ),
  );
}

class Neo extends StatefulWidget {
  const Neo({super.key});
  @override
  State<Neo> createState() => _Neo();
}

class _Neo extends State<Neo> {
  int lights = 0, step = 0;
  bool manual = false;
  void reset([bool explore = false]) => setState(() {
    lights = 0;
    step = 0;
    manual = explore;
  });
  @override
  Widget build(BuildContext context) {
    final story = [
      l(
        'Last time, the left switch turned on the reading lamp. Will it work in this room?|В прошлой комнате слева включалась лампа для чтения. А здесь?|上次左键打开了阅读灯。这间房也一样吗？',
      ),
      l(
        'I expected the lamp. The ceiling light came on. I’ll turn it off.|Я ждал, что загорится лампа. Включился верхний свет. Сначала погашу его.|我想打开阅读灯，结果顶灯亮了。我先把它关掉。',
      ),
      l(
        'The room is dark again. Which switch will the assistant try now?|В комнате снова темно. Какую клавишу теперь выберет помощник?|房间又暗了。助手接下来会按哪个开关？',
      ),
      l(
        'Only the reading lamp is on. The assistant changed its choice after seeing the result.|Горит только лампа для чтения. Помощник увидел ошибку и сменил клавишу.|只有阅读灯亮了。助手看到结果后，改按了另一个开关。',
      ),
    ];
    final names = [
      l('Ceiling light|Верхний свет|顶灯'),
      l('Reading lamp|Лампа для чтения|阅读灯'),
    ];
    final off = l('off|выкл.|关'), on = l('on|вкл.|开');
    return Container(
      margin: const EdgeInsets.symmetric(vertical: 12),
      padding: const EdgeInsets.all(18),
      decoration: BoxDecoration(
        color: const Color(0xffeee9fa),
        borderRadius: BorderRadius.circular(20),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          label(
            manual
                ? l('Your turn|Ваш ход|自己试试')
                : l('Assistant|Помощник|助手') + '   ·   $step / 3',
            size: 14,
            color: ink,
          ),
          gap(),
          Row(
            children: [
              for (int j = 0; j < 2; j++)
                Expanded(
                  child: Column(
                    children: [
                      AnimatedContainer(
                        duration: const Duration(milliseconds: 300),
                        width: 62,
                        height: 62,
                        decoration: BoxDecoration(
                          shape: BoxShape.circle,
                          color: (lights & (1 << j)) != 0
                              ? gold
                              : Colors.white60,
                        ),
                        child: Icon(
                          j == 0
                              ? Icons.light_outlined
                              : Icons.lightbulb_outline,
                          size: 32,
                          color: ink,
                        ),
                      ),
                      gap(8),
                      label(names[j], size: 15, color: ink, center: true),
                      label(
                        (lights & (1 << j)) != 0 ? on : off,
                        size: 14,
                        color: ink,
                      ),
                    ],
                  ),
                ),
            ],
          ),
          gap(18),
          Semantics(
            liveRegion: true,
            child: Text(
              manual
                  ? (lights == 2
                        ? l(
                            'Only the reading lamp is on.|Горит только лампа для чтения.|只有阅读灯亮了。',
                          )
                        : l(
                            'Light just the reading lamp.|Оставьте включённой только лампу для чтения.|请只打开阅读灯。',
                          ))
                  : story[step],
              style: style(
                17,
                height: 1.45,
                color: ink,
                weight: FontWeight.w500,
              ),
            ),
          ),
          gap(),
          wrap([
            if (manual)
              for (int j = 0; j < 2; j++)
                action(
                  j == 0
                      ? l('Left switch|Левая|左开关')
                      : l('Right switch|Правая|右开关'),
                  () => setState(() => lights ^= 1 << j),
                  fg: Colors.white,
                  bg: ink,
                )
            else
              action(
                step == 0
                    ? l('Let the assistant try|Дать ИИ попробовать|让助手试试')
                    : step == 3
                    ? l('Replay|Повторить|再试一次')
                    : l('Next move|Следующий ход ИИ|助手的下一步'),
                () {
                  if (step == 3) {
                    reset();
                    return;
                  }
                  setState(() {
                    step++;
                    lights = const [0, 1, 0, 2][step];
                  });
                },
                fg: Colors.white,
                bg: ink,
              ),
            TextButton(
              onPressed: () => reset(!manual),
              child: label(
                manual
                    ? l('Watch the assistant|Смотреть ход ИИ|看助手演示')
                    : l('Try it yourself|Попробовать самому|自己试试'),
                size: 15,
                color: ink,
              ),
            ),
            if (manual || (step > 0 && step < 3))
              TextButton(
                onPressed: () => reset(manual),
                child: label(l('Reset|Сбросить|重置'), color: ink, size: 15),
              ),
          ]),
        ],
      ),
    );
  }
}

class Mana extends StatefulWidget {
  const Mana({super.key});
  @override
  State<Mana> createState() => _Mana();
}

class _Mana extends State<Mana> {
  int mana = 80;
  bool paused = false, unknown = false;
  @override
  Widget build(BuildContext context) => panel(
    Column(
      children: [
        label('MP  ${unknown ? "—" : "$mana / 600"}'),
        Slider(
          value: mana.toDouble(),
          min: 0,
          max: 200,
          divisions: 20,
          onChanged: unknown ? null : (v) => setState(() => mana = v.round()),
        ),
        wrap([
          action(
            l('Paused|Игра на паузе|游戏暂停'),
            () => setState(() => paused = !paused),
            selected: paused,
          ),
          action(
            l('Unknown|Мана неизвестна|魔法未知'),
            () => setState(() => unknown = !unknown),
            selected: unknown,
          ),
        ]),
        gap(),
        label(
          paused
              ? l(
                  'Game paused. No cue.|Игра на паузе. Габи молчит.|游戏暂停，Gabi 保持安静。',
                )
              : unknown
              ? l(
                  'No mana data. No cue.|Габи не видит запас маны и молчит.|魔法值未知，Gabi 保持安静。',
                )
              : mana >= 110
              ? l(
                  'Enough mana. No warning.|Маны хватает. Предупреждения нет.|魔法足够，无需提醒。',
                )
              : l(
                  'Need ${110 - mana} more mana.|Не хватает ${110 - mana} маны.|还差 ${110 - mana} 点魔法。',
                ),
          color: gold,
        ),
      ],
    ),
  );
}

class Review extends StatefulWidget {
  const Review({super.key});
  @override
  State<Review> createState() => _Review();
}

class _Review extends State<Review> {
  final input = TextEditingController();
  Map? report;
  int selected = 0, request = 0;
  String status = '';
  @override
  void dispose() {
    input.dispose();
    super.dispose();
  }

  void clear() {
    request++;
    report = null;
    selected = 0;
    status = '';
  }

  void choose() {
    final picker = web.HTMLInputElement()
      ..type = 'file'
      ..accept = '.dem';
    picker.onChange.first.then((_) async {
      if (!mounted) return;
      final f = picker.files?.item(0);
      if (f == null) return;
      setState(() {
        clear();
        input.clear();
      });
      final ticket = request;
      try {
        final head = (await f.slice(0, 16).arrayBuffer().toDart).toDart;
        if (String.fromCharCodes(head.asUint8List(0, 8)) != 'PBDEMS2\x00')
          throw const FormatException();
        final off = head.asByteData().getUint32(8, Endian.little);
        if (off < 16 || off >= f.size) throw const FormatException();
        final chunk =
            (await f.slice(off, off + 1048576).arrayBuffer().toDart).toDart;
        if (mounted && ticket == request)
          setState(() => input.text = replayId(chunk.asUint8List()));
      } catch (_) {
        if (mounted && ticket == request)
          setState(
            () => status = l(
              'Cannot read this replay. Enter match ID.|Не удалось прочитать реплей. Введите ID матча.|无法读取录像，请输入比赛编号。',
            ),
          );
      }
    });
    picker.click();
  }

  Future<void> run() async {
    setState(clear);
    final id = matchNumber(input.text);
    if (id == null) {
      setState(
        () => status = l(
          'Enter a match ID or URL|Введите ID или ссылку на матч|输入比赛编号或链接',
        ),
      );
      return;
    }
    final ticket = request;
    setState(() => status = 'OpenDota · $id …');
    try {
      final res = await http
          .get(Uri.parse('https://api.opendota.com/api/matches/$id'))
          .timeout(const Duration(seconds: 12));
      final m = jsonDecode(res.body);
      if (m['match_id'].toString() != id ||
          m['players'] is! List ||
          m['players'].isEmpty)
        throw const FormatException();
      if (mounted && ticket == request)
        setState(() {
          report = m;
          status = 'OpenDota · $id';
        });
    } catch (_) {
      if (mounted && ticket == request)
        setState(
          () => status = l('Stats unavailable|Статистика недоступна|统计暂不可用'),
        );
    }
  }

  @override
  Widget build(BuildContext context) {
    final List? players = report?['players'];
    final p = players?[selected];
    final kills = p == null
        ? null
        : report?[p['player_slot'] < 128 ? 'radiant_score' : 'dire_score'];
    final deaths = p?['deaths_log'];
    final first = deaths is List && deaths.isNotEmpty
        ? deaths.first['time']
        : null;
    return panel(
      Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          TextField(
            controller: input,
            onChanged: (_) => setState(clear),
            decoration: const InputDecoration(
              filled: true,
              fillColor: Colors.white,
              hintText: 'OpenDota · ID / URL',
            ),
          ),
          gap(),
          wrap([
            action('.dem', choose),
            action(l('Review|Разобрать|复盘'), run, selected: true),
          ]),
          gap(),
          label(status),
          if (matchNumber(input.text) != null)
            action(
              'OpenDota',
              () => web.window.open(
                'https://www.opendota.com/matches/${matchNumber(input.text)}',
                '_blank',
                'noopener',
              ),
            ),
          if (players != null) ...[
            wrap([
              for (int i = 0; i < players.length; i++)
                action(
                  data['heroes']['${players[i]["hero_id"]}'] ?? '#${i + 1}',
                  () => setState(() => selected = i),
                  selected: selected == i,
                ),
            ]),
            gap(),
            label(
              'K / D / A    ${p["kills"]} / ${p["deaths"]} / ${p["assists"]}',
            ),
            if (kills is num && kills > 0)
              label(
                '${l("Kill participation|Участие в убийствах|参杀率")}   ${((p["kills"] + p["assists"]) * 100 / kills).round()}%',
              ),
            if (first is int && first >= 0)
              label(
                '${l("First death|Первая гибель|首次阵亡")}   ${first ~/ 60}:${(first % 60).toString().padLeft(2, "0")}',
              ),
            if (p['deaths'] > 0)
              label(
                l(
                  'Review 15 seconds before the first death. When could you still retreat?|Посмотрите 15 секунд перед первой гибелью. Когда ещё можно было отойти?|回看首次阵亡前 15 秒，什么时候还能撤退？',
                ),
              ),
            action(
              l('Ask Gabi|Спросить Габи|询问 Gabi'),
              () => web.window.open(
                'https://mind.glass/gabi/',
                '_blank',
                'noopener',
              ),
            ),
          ],
        ],
      ),
    );
  }
}
