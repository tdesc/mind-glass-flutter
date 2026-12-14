part of 'main.dart';

class Walk extends StatefulWidget {
  const Walk({super.key});
  @override
  State<Walk> createState() => _Walk();
}

class _Walk extends State<Walk> {
  int index = 0;
  @override
  Widget build(BuildContext context) {
    final g = data['gates'][index];
    final img = ['surface', 'form', 'finds', 'scar', 'glass', 'gap'][index];
    return panel(
      Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          AnimatedSwitcher(
            duration: const Duration(milliseconds: 500),
            child: AspectRatio(
              key: ValueKey(index),
              aspectRatio: 1.55,
              child: Image.network(
                asset('/assets/illustrations/optimized-v1/gate-$img-1280.webp'),
                fit: BoxFit.cover,
              ),
            ),
          ),
          gap(),
          wrap([
            for (int i = 0; i < 6; i++)
              action(
                '0${i + 1}',
                () => setState(() => index = i),
                selected: i == index,
              ),
          ]),
          gap(),
          label(l(g['title']), color: gold, size: 24),
          gap(),
          label(l(g['body'])),
          gap(),
          for (final item in ['claim', 'source', 'boundary', 'afterstate'])
            label(l(g[item]), color: mint, size: 14),
        ],
      ),
    );
  }
}

bool get preview => ['localhost', '127.0.0.1'].contains(Uri.base.host);

class Observation extends StatefulWidget {
  const Observation({super.key});
  @override
  State<Observation> createState() => _Observation();
}

class _Observation extends State<Observation> {
  late final Future<List> fetch = Future.wait(
    ['/colony/status', '/colony/board?limit=8'].map(
      (path) async => jsonDecode(
        utf8.decode(
          (await http
                  .get(Uri.base.resolve(path))
                  .timeout(const Duration(seconds: 8)))
              .bodyBytes,
        ),
      ),
    ),
  );
  @override
  Widget build(BuildContext context) {
    final unavailable = label(
      l('No live observation|Нет данных с сервера Колонии|暂无实时数据'),
    );
    if (preview) return unavailable;
    return FutureBuilder<List>(
      future: fetch,
      builder: (c, s) {
        if (!s.hasData || s.data![0]['status'] != 'observed')
          return unavailable;
        final a = s.data![0],
            m = a['mcp']?['last_24h'],
            v = a['visits'],
            b = a['board'];
        final blocks = data['pages'][prefix + 'status.html']['blocks'];
        final values = {
          5: v?['last_24h'],
          8: v?['last_7d'],
          12: m?['requests'],
          15: m?['by_surface']?['connector'],
          17: m?['by_surface']?['mentat_bridge'],
          19: m?['by_surface']?['cursor_cloud'],
          21: m?['errors'],
          23: m?['rate_limited'],
          25: m?['average_latency_ms'],
          27: b?['received_last_7d'],
          30: b?['published_total'],
        };
        return panel(
          Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              label(
                l('Updated|Обновлено|更新于') +
                    ' · ' +
                    (a['observed_at'] ?? '—')
                        .toString()
                        .replaceFirst('T', ' ')
                        .split('.')
                        .first +
                    ' UTC',
                color: gold,
                size: 14,
              ),
              for (final e in values.entries.take(3))
                Padding(
                  padding: const EdgeInsets.symmetric(vertical: 9),
                  child: Row(
                    children: [
                      Expanded(child: label(blocks[e.key][1], size: 16)),
                      label((e.value ?? '—').toString(), size: 22, color: gold),
                    ],
                  ),
                ),
              ExpansionTile(
                collapsedIconColor: gold,
                iconColor: gold,
                title: label(
                  l('More metrics|Все показатели|更多指标'),
                  color: gold,
                ),
                children: [
                  for (final e in values.entries.skip(3))
                    label('${blocks[e.key][1]} · ${e.value ?? "—"}'),
                  for (final row in v?['top_paths_7d'] ?? [])
                    label(
                      '${row["path"]} · ${row["requests"] ?? row["count"] ?? "—"}',
                    ),
                ],
              ),
              gap(),
              label(blocks[38][1], color: gold),
              for (final n in s.data![1]['messages'] ?? [])
                label('${n["display_name"] ?? "—"} · ${n["body"]}'),
            ],
          ),
        );
      },
    );
  }
}

void notebook(BuildContext context) => showDialog(
  context: context,
  builder: (_) => const Dialog(child: Board()),
);
const storageKey = 'mindglass.colony.blackboard.v1';
const symbols = [
  'draw',
  'hypothesis',
  'evidence',
  'contradiction',
  'memory',
  'gate',
  'unknown',
];
const signs = ['✎', '◇', '⊙', '≠', '▤', '⋮', '?'];

class Board extends StatefulWidget {
  const Board({super.key});
  @override
  State<Board> createState() => _Board();
}

class _Board extends State<Board> {
  final imageKey = GlobalKey(),
      note = TextEditingController(),
      name = TextEditingController();
  List actions = [];
  int tool = 0;
  String colour = '#f6f0df', status = '';
  bool busy = false, shared = false;
  @override
  void initState() {
    super.initState();
    restore();
  }

  String get json => jsonEncode({
    'version': 1,
    'actions': actions.skip(math.max(0, actions.length - 80)).toList(),
  });
  Future<void> restore() async {
    try {
      String? raw;
      if (Uri.base.fragment.startsWith('board=')) {
        shared = true;
        final parts = Uri.base.fragment.substring(6).split('.');
        var bytes = base64Url.decode(base64Url.normalize(parts.last));
        if (parts.first == 'z') {
          final blob = web.Blob([bytes.toJS].toJS);
          final decoder = web.DecompressionStream('deflate-raw');
          final unpacked = blob.stream().pipeThrough(
            web.ReadableWritablePair(
              readable: decoder.readable,
              writable: decoder.writable,
            ),
          );
          bytes = (await web.Response(
            unpacked,
          ).arrayBuffer().toDart).toDart.asUint8List();
        }
        if (bytes.length > 180000) throw const FormatException();
        raw = utf8.decode(bytes);
      } else {
        raw = web.window.localStorage.getItem(storageKey);
      }
      if (raw != null && mounted) {
        final list = jsonDecode(raw)['actions'] as List;
        setState(
          () =>
              actions = list.whereType<Map>().take(80).toList().cast<dynamic>(),
        );
      }
    } catch (_) {
      if (mounted)
        setState(
          () => status = l(
            'Cannot open sketch|Не удалось открыть рисунок|无法打开草图',
          ),
        );
    }
  }

  void save() {
    try {
      if (!shared) web.window.localStorage.setItem(storageKey, json);
    } catch (_) {
      status = l('Local storage unavailable|Хранилище недоступно|存储不可用');
    }
  }

  @override
  void dispose() {
    name.dispose();
    note.dispose();
    super.dispose();
  }

  Future<void> copy(String value) async {
    await Clipboard.setData(ClipboardData(text: value));
    if (mounted) setState(() => status = l('Copied|Скопировано|已复制'));
  }

  Future<void> download() async {
    final boundary =
        imageKey.currentContext!.findRenderObject() as RenderRepaintBoundary;
    final image = await boundary.toImage(pixelRatio: 2);
    final bytes = await image.toByteData(format: ui.ImageByteFormat.png);
    image.dispose();
    if (bytes == null) return;
    final file = web.HTMLAnchorElement()
      ..href =
          'data:image/png;base64,${base64Encode(bytes.buffer.asUint8List())}'
      ..download = 'mind-glass-colony-blackboard.png';
    file.click();
  }

  Future<void> send() async {
    if (busy || note.text.trim().isEmpty) return;
    if (preview) {
      setState(
        () => status = l(
          'Local preview · message not sent|Локальное превью · записка не отправлена|本地预览，未发送',
        ),
      );
      return;
    }
    setState(() => busy = true);
    try {
      final res = await http
          .post(
            Uri.base.resolve('/colony/board'),
            headers: {'content-type': 'application/json'},
            body: jsonEncode({
              'body': note.text.trim(),
              'display_name': name.text.trim(),
              'locale': langs[lang],
              'website': '',
            }),
          )
          .timeout(const Duration(seconds: 10));
      if (res.statusCode != 202 || jsonDecode(res.body)['receipt_id'] == null)
        throw const FormatException();
      if (mounted) {
        status = jsonDecode(res.body)['receipt_id'];
        note.clear();
      }
    } catch (_) {
      status = l('Not sent|Не отправлено|发送失败');
    } finally {
      if (mounted) setState(() => busy = false);
    }
  }

  @override
  Widget build(BuildContext context) => ConstrainedBox(
    constraints: const BoxConstraints(maxWidth: 820),
    child: SingleChildScrollView(
      child: Padding(
        padding: const EdgeInsets.all(14),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Row(
              children: [
                Expanded(child: label(l('Notebook|Блокнот|画板'))),
                IconButton(
                  onPressed: () => Navigator.pop(context),
                  icon: const Icon(Icons.close),
                ),
              ],
            ),
            AspectRatio(
              aspectRatio: 1.6,
              child: LayoutBuilder(
                builder: (c, b) {
                  List<double> point(Offset p) => [
                    (p.dx / b.maxWidth).clamp(0, 1),
                    (p.dy / b.maxHeight).clamp(0, 1),
                  ];
                  return RepaintBoundary(
                    key: imageKey,
                    child: Listener(
                      onPointerDown: (e) => setState(() {
                        actions.add(
                          tool == 0
                              ? {
                                  'type': 'stroke',
                                  'points': [point(e.localPosition)],
                                  'colour': colour,
                                }
                              : {
                                  'type': 'symbol',
                                  'symbol': symbols[tool],
                                  'point': point(e.localPosition),
                                  'colour': colour,
                                  'size': .09,
                                },
                        );
                      }),
                      onPointerMove: (e) {
                        if (actions.isNotEmpty &&
                            actions.last['type'] == 'stroke')
                          setState(
                            () => actions.last['points'].add(
                              point(e.localPosition),
                            ),
                          );
                      },
                      onPointerUp: (_) => save(),
                      child: GestureDetector(
                        onPanUpdate: (_) {},
                        child: ClipRect(
                          child: CustomPaint(
                            size: Size.infinite,
                            painter: Sketch(actions),
                          ),
                        ),
                      ),
                    ),
                  );
                },
              ),
            ),
            gap(5),
            wrap([
              for (final col in [
                '#f6f0df',
                '#f6c85f',
                '#73d9e8',
                '#f38a77',
                '#c8adff',
              ])
                IconButton(
                  onPressed: () => setState(() => colour = col),
                  icon: Icon(
                    colour == col ? Icons.check_circle : Icons.circle,
                    color: hex(col),
                  ),
                  style: IconButton.styleFrom(backgroundColor: night),
                ),
            ]),
            wrap([
              for (int i = 0; i < symbols.length; i++)
                action(
                  signs[i],
                  () => setState(() => tool = i),
                  bg: i == tool ? ink : slate,
                ),
            ]),
            wrap([
              action(
                l('Undo|Отменить|撤销'),
                () => setState(() {
                  if (actions.isNotEmpty) actions.removeLast();
                  save();
                }),
                bg: ink,
              ),
              action(
                l('Clear|Очистить|清空'),
                () => setState(() {
                  actions = [];
                  save();
                }),
                bg: ink,
              ),
              action('PNG', download, bg: ink),
              action(
                l('Copy link|Скопировать ссылку|复制链接'),
                () => copy(
                  Uri.base
                      .replace(
                        fragment:
                            'board=j.${base64Url.encode(utf8.encode(json)).replaceAll("=", "")}',
                      )
                      .toString(),
                ),
                selected: true,
              ),
            ]),
            TextField(
              controller: note,
              maxLength: 320,
              decoration: InputDecoration(labelText: l('Note|Записка|笔记')),
            ),
            TextField(
              controller: name,
              maxLength: 64,
              decoration: InputDecoration(
                labelText: l('Name (optional)|Имя по желанию|姓名（可选）'),
              ),
            ),
            wrap([
              action(
                l('On board|На доску|写在画板上'),
                () => setState(() {
                  if (note.text.trim().isEmpty) return;
                  actions.add({
                    'type': 'note',
                    'text': note.text,
                    'point': [
                      .05,
                      .1 +
                          actions.where((e) => e['type'] == 'note').length %
                              6 *
                              .14,
                    ],
                    'colour': colour,
                    'size': .05,
                  });
                  save();
                }),
                bg: ink,
              ),
              action(l('Copy|Копировать|复制'), () => copy(note.text), bg: ink),
              action(
                l('Send to Colony|Отправить в Colony|发送给 Colony'),
                send,
                selected: true,
              ),
            ]),
            label(status),
          ],
        ),
      ),
    ),
  );
}

class Sketch extends CustomPainter {
  final List actions;
  Sketch(this.actions);
  @override
  void paint(Canvas canvas, Size s) {
    canvas.drawColor(slate, BlendMode.src);
    Offset point(dynamic pair) => Offset(pair[0] * s.width, pair[1] * s.height);
    for (final a in actions) {
      try {
        final color = hex(a['colour']);
        if (a['type'] == 'stroke') {
          final p = Paint()
            ..color = color
            ..strokeWidth = 2.5
            ..strokeCap = StrokeCap.round;
          final pts = a['points'];
          if (pts.length == 1) canvas.drawCircle(point(pts.first), 1.25, p);
          for (int i = 1; i < pts.length; i++)
            canvas.drawLine(point(pts[i - 1]), point(pts[i]), p);
        } else {
          final text = a['type'] == 'note'
              ? a['text']
              : signs[symbols.indexOf(a['symbol'])];
          final t = TextPainter(
            text: TextSpan(
              text: text,
              style: style(s.height * (a['size'] ?? .05), color: color),
            ),
            textDirection: TextDirection.ltr,
          )..layout(maxWidth: s.width * .90);
          t.paint(canvas, point(a['point']));
          t.dispose();
        }
      } catch (_) {
        continue;
      }
    }
  }

  @override
  bool shouldRepaint(Sketch old) => true;
}

class Cabinet extends StatefulWidget {
  const Cabinet({super.key});
  @override
  State<Cabinet> createState() => _Cabinet();
}

class _Cabinet extends State<Cabinet> {
  int current = 0;
  @override
  Widget build(BuildContext context) {
    final cards = data['cards'], card = cards[current];
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        GridView.count(
          shrinkWrap: true,
          physics: const NeverScrollableScrollPhysics(),
          crossAxisCount: MediaQuery.sizeOf(context).width < 540 ? 3 : 5,
          children: [
            for (int i = 0; i < 10; i++)
              InkWell(
                onHover: (over) {
                  if (over) setState(() => current = i);
                },
                onTap: () => setState(() => current = i),
                child: AnimatedContainer(
                  duration: const Duration(milliseconds: 260),
                  margin: const EdgeInsets.all(4),
                  padding: const EdgeInsets.all(8),
                  color: i == current ? gold : Colors.white,
                  child: SvgPicture.string(
                    cards[i][0],
                    semanticsLabel: l(cards[i][1]),
                  ),
                ),
              ),
          ],
        ),
        gap(),
        AnimatedSwitcher(
          duration: const Duration(milliseconds: 360),
          child: Column(
            key: ValueKey(current),
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              label(l(card[1]), size: 24),
              gap(),
              label(l(card[2])),
              gap(),
              Text(l(card[3])),
              gap(),
              Text(l(card[4])),
            ],
          ),
        ),
      ],
    );
  }
}
