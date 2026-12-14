part of 'main.dart';

Widget reader(Map? page, ValueChanged<String> go, Map<int, GlobalKey> marks) {
  if (page == null)
    return action('mind.glass', () => go(prefix), selected: true);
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
    if (book && i >= 6 && i < 36)
      return i == 6
          ? const SizedBox(
              height: 430,
              child: Center(
                child: AspectRatio(aspectRatio: 1, child: Mirror()),
              ),
            )
          : const SizedBox();
    if (book && i >= 53 && i <= 68)
      return i == 53 ? const Walk() : const SizedBox();
    if (anchors.isEmpty &&
        Uri.base.path.split('/').last.split('.').first == 'status' &&
        i >= 3 &&
        i <= 39)
      return i == 3 ? const Observation() : const SizedBox();
    if (book && i >= 72 && i <= 76) return const SizedBox();
    if (book && i >= 88) return i == 88 ? const Cabinet() : const SizedBox();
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
        strong = type == 'summary';
    return Padding(
      padding: EdgeInsets.only(top: title ? 22 : 5, bottom: 9),
      child: Text(
        type == 'li' ? '•  $text' : text,
        style: style(
          big
              ? 40
              : title
              ? 28
              : 18,
          height: title ? 1.14 : 1.5,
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
  Widget frontierCover() => Builder(
    builder: (c) {
      final wide = MediaQuery.sizeOf(c).width > 820;
      final size = wide ? 310.0 : 192.0;
      final nav = wrap([
        for (int j = 3; j <= 5; j++)
          action(
            blocks[j][1],
            () => go(blocks[j][2]),
            fg: j == 3 ? gold : ink,
            bg: j == 3 ? ink : Colors.white38,
          ),
      ]);
      final atlas = Container(
        width: size,
        height: size,
        decoration: BoxDecoration(
          shape: BoxShape.circle,
          border: Border.all(width: 3, color: ink),
          boxShadow: const [BoxShadow(color: ink, offset: Offset(6, 7))],
          image: DecorationImage(
            image: NetworkImage(
              asset(
                '/assets/illustrations/illustrate-paper-terra-incognita-atlas-v2-color.webp',
              ),
            ),
            fit: BoxFit.cover,
          ),
        ),
      );
      final title = Transform.rotate(
        angle: -.042,
        child: Text(
          l('RESEARCH\nFRONTIERS|ФРОНТИРЫ\nНАУКИ|研究\n前沿'),
          textAlign: TextAlign.center,
          style: style(
            wide ? 63 : 44,
            height: 1.02,
            weight: FontWeight.w900,
          ).copyWith(fontFamily: 'Oswald', letterSpacing: -1.5),
        ),
      );
      final intro = Column(
        children: [
          label(blocks[0][1].toUpperCase(), size: 13),
          gap(12),
          title,
          gap(18),
          if (!wide) atlas,
          gap(15),
          label(blocks[2][1], size: 17, center: true),
          gap(16),
          nav,
        ],
      );
      return entrance(
        Padding(
          padding: const EdgeInsets.symmetric(vertical: 24),
          child: wide
              ? Row(
                  children: [
                    Expanded(child: intro),
                    gap(30),
                    atlas,
                  ],
                )
              : intro,
        ),
      );
    },
  );
  final first = article ? anchors['s1'] as int : 0;
  return Container(
    constraints: const BoxConstraints(maxWidth: 840),
    padding: const EdgeInsets.fromLTRB(20, 14, 20, 60),
    child: Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        if (front) frontierCover(),
        if (!article &&
            !front &&
            !book &&
            !gabi &&
            [
              'factory',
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
              if (book && i == 72)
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
  int lights = 0, tried = 0;
  void press(int side) => setState(() {
    lights ^= side;
    tried |= side;
  });
  void reset() => setState(() {
    lights = 0;
    tried = 0;
  });
  @override
  Widget build(BuildContext context) => panel(
    Column(
      children: [
        Row(
          children: [
            for (int j = 1; j <= 2; j++)
              Expanded(
                child: Column(
                  children: [
                    AnimatedContainer(
                      duration: const Duration(milliseconds: 330),
                      height: 112,
                      decoration: BoxDecoration(
                        gradient: RadialGradient(
                          colors: [lights & j != 0 ? gold : slate, slate],
                        ),
                      ),
                      child: Center(
                        child: Icon(
                          j == 1
                              ? Icons.light_outlined
                              : Icons.menu_book_rounded,
                          size: 54,
                          color: lights & j != 0 ? night : Colors.white54,
                        ),
                      ),
                    ),
                    action(
                      j == 1
                          ? l('Left switch|Левая|左开关')
                          : l('Right switch|Правая|右开关'),
                      () => press(j),
                      selected: lights & j != 0,
                    ),
                  ],
                ),
              ),
          ],
        ),
        gap(),
        label(
          l(
            data['neo'][lights != 0
                ? lights
                : tried & 2 != 0
                ? 5
                : tried != 0
                ? 4
                : 0],
          ),
        ),
        gap(),
        wrap([
          action(
            lights == 2
                ? l('Replay|Повторить|再试一次')
                : tried == 0
                ? l('Let the assistant try|Дать ИИ попробовать|让助手试试')
                : l('Next move|Следующий ход ИИ|助手的下一步'),
            () => lights == 2
                ? reset()
                : press(lights & 1 != 0 || tried == 0 ? 1 : 2),
            selected: true,
          ),
          action(l('Reset|Сбросить|重置'), reset),
        ]),
      ],
    ),
  );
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
