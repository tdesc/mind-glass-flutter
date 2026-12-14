import 'dart:async';

import 'package:flutter_svg/flutter_svg.dart';

import 'dart:ui' as ui;

import 'package:flutter/services.dart';
import 'package:flutter/rendering.dart';

import 'dart:convert';
import 'dart:js_interop';
import 'dart:math' as math;
import 'dart:typed_data';

import 'package:flutter_web_plugins/url_strategy.dart';
import 'package:material_ui/material_ui.dart';
import 'package:web/web.dart' as web;
import 'package:http/http.dart' as http;

import 'replay.dart';
part 'labs.dart';
part 'motion.dart';
part 'reader.dart';
part 'editorial.dart';
part 'factory.dart';
part 'landing.dart';
part 'mars.dart';
part 'workshop.dart';

late Map data;
const names = ['thought', 'colony', 'factory', 'gabi', 'glass-mind', 'maker'];
const langs = ['en', 'ru', 'zh'];
const ink = Color(0xff251853),
    gold = Color(0xffffd991),
    mint = Color(0xff91edc3),
    night = Color(0xff0d171c),
    slate = Color(0xff1a2c34);
int lang = 0;
String l(String s) => s.split('|')[lang];
Map get locale => data[langs[lang]];
List get worlds => locale['worlds'];
String get prefix => lang == 0 ? '/' : '/${langs[lang]}/';
String asset(String s) =>
    Uri.base.resolve(s.replaceFirst(RegExp(r'^/+'), '/')).toString();
Color hex(String s) => Color(int.parse('ff${s.substring(1)}', radix: 16));
TextStyle style(
  double n, {
  Color? color,
  FontWeight weight = FontWeight.w700,
  double height = 1.2,
}) => TextStyle(
  fontFamilyFallback: const ["MindSC"],
  fontSize: n,
  color: color,
  fontWeight: weight,
  height: height,
);
Widget gap([double n = 14]) => SizedBox(height: n, width: n);
// MindSC uses a full-width U+2019. Keep quotes intact outside English words.
final _wordApostrophe = RegExp(r'[A-Za-z]’(?=[A-Za-z])');
Widget label(String s, {double size = 16, Color? color, bool center = false}) =>
    Text(
      lang == 0 && s.contains('’')
          ? s.replaceAllMapped(
              _wordApostrophe,
              (m) => m[0]!.replaceAll('’', "'"),
            )
          : s,
      style: style(size, color: color),
      textAlign: center ? TextAlign.center : null,
    );
Widget action(
  String s,
  VoidCallback fn, {
  bool selected = false,
  Color? fg,
  Color? bg,
}) => TextButton(
  onPressed: fn,
  style: TextButton.styleFrom(
    foregroundColor: fg ?? (selected ? night : Colors.white),
    backgroundColor: bg ?? (selected ? gold : Colors.white10),
    padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 13),
    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
  ),
  child: label(s, size: 15, center: true),
);
Widget wrap(List<Widget> children) => Wrap(
  spacing: 7,
  runSpacing: 5,
  crossAxisAlignment: WrapCrossAlignment.center,
  children: children,
);
Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  setUrlStrategy(null);
  final res = await http.get(Uri.base.resolve('/native.json'));
  data = jsonDecode(utf8.decode(res.bodyBytes));
  runApp(
    MaterialApp(
      debugShowCheckedModeBanner: false,
      theme: ThemeData(colorSchemeSeed: ink, useMaterial3: true),
      home: const Site(),
    ),
  );
}

class Site extends StatefulWidget {
  const Site({super.key});
  @override
  State<Site> createState() => _Site();
}

class _Site extends State<Site> {
  late JSFunction listener;
  late String path, fragment;
  late int scene;
  bool lab = false, home = true;
  final scroll = ScrollController();
  Map<int, GlobalKey> marks = {};
  @override
  void initState() {
    super.initState();
    listener = ((web.Event e) => read()).toJS;
    web.window.addEventListener('popstate', listener);
    read();
  }

  @override
  void dispose() {
    web.window.removeEventListener('popstate', listener);
    scroll.dispose();
    super.dispose();
  }

  void go(String ref) {
    if (ref.isEmpty) return;
    final u = Uri.base.resolve(
      ref.replaceFirst(RegExp('^//assets/'), '/assets/'),
    );
    if (!['http', 'https', 'mailto'].contains(u.scheme)) return;
    if (u.scheme == 'mailto' ||
        (u.origin != Uri.base.origin && u.host != 'mind.glass') ||
        (!data['pages'].containsKey(u.path) &&
            !['/', '/ru/', '/zh/'].contains(u.path))) {
      web.window.open(u.toString(), '_blank', 'noopener');
      return;
    }
    web.window.history.pushState(
      null,
      '',
      u.toString().replaceFirst(u.origin, ''),
    );
    read();
  }

  void read() {
    final u = Uri.base;
    lang = u.path.endsWith('-ru.html') || u.path.startsWith('/ru/')
        ? 1
        : u.path.startsWith('/zh/')
        ? 2
        : 0;
    path = u.path.endsWith('/') ? '${u.path}index.html' : u.path;
    if (data['pages'].containsKey(path + '.html')) path += '.html';
    if (path.endsWith('-ru.html')) lang = 1;
    fragment = u.fragment;
    if (path.endsWith('/dota-copilot.html')) path = '${prefix}gabi.html';
    home = [
      'index',
      'studio',
      'gallery',
      'flutter',
    ].any((s) => path.endsWith('/$s.html'));
    if (home &&
        [
          'nova',
          'inside',
          'greet',
          'catalog',
          'claim',
          'rabbit-hole',
        ].contains(fragment)) {
      home = false;
      path = prefix + (fragment == 'nova' ? 'colony.html' : 'workshop.html');
    }
    lab =
        home &&
        (fragment.startsWith('demo-') || u.queryParameters.containsKey('demo'));
    final id = home
        ? fragment.replaceFirst('demo-', '')
        : path.split('/').last.split('.').first;
    scene = names.indexOf(id);
    if (scene < 0)
      scene =
          const {
            'society': 1,
            'nova': 1,
            'arc-agi-3': 2,
            'english-mentat': 3,
            'threshold': 4,
            'frontiers': 5,
            'sketch': 5,
          }[id] ??
          0;
    if (fragment == 'sketch') lab = true;
    if (fragment.startsWith('board=')) {
      home = false;
      path = prefix + 'workshop.html';
      fragment = 'inside';
    }
    final page = data['pages'][path];
    web.document.title = home && fragment == 'first-landing'
        ? 'First Landing · Glass Factory'
        : home
        ? 'mind.glass · ${worlds[scene][0]}'
        : page?['title'] ?? 'mind.glass';
    web.document.documentElement?.setAttribute('lang', langs[lang]);
    marks = {};
    setState(() {});
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (!mounted) return;
      if (scroll.hasClients) scroll.jumpTo(0);
      final ctx = marks[page?['anchors']?[fragment]]?.currentContext;
      if (ctx != null) Scrollable.ensureVisible(ctx);
      if (fragment == 'sketch' || Uri.base.fragment.startsWith('board='))
        notebook(context);
    });
  }

  void choose(int i) => go('$prefix#${names[i]}');
  @override
  Widget build(BuildContext context) {
    if (home && fragment == 'first-landing') return Landing(go: go);
    final w = worlds[scene],
        width = MediaQuery.sizeOf(context).width,
        small = width < 880;
    final front = path.endsWith('/frontiers.html');
    final highlight = !front && !path.endsWith('/status.html');
    final dark =
        lab || (!home && (scene == 3 || path.contains('crystal-maiden-')));
    final chapter = path.endsWith('/colony.html');
    final chapterIndex = math.max(
      0,
      ['colony', 'nova', 'test', 'decision'].indexOf(fragment),
    );
    final Color paper = chapter
        ? hex(['#91edc3', '#95d6ff', '#ffe456', '#c5f3ff'][chapterIndex])
        : path.endsWith('/maker.html')
        ? hex('#ffe1b9')
        : path.endsWith('/factory.html')
        ? hex('#ffe456')
        : dark
        ? night
        : front
        ? const Color(0xfffff9ed)
        : home
        ? hex(w[4])
        : const Color(0xfffff8e9);
    final Color pen = chapter
        ? hex(["#123f39", "#152570", "#22165e", "#20204d"][chapterIndex])
        : dark
        ? Colors.white
        : front
        ? ink
        : hex(w[5]);
    Widget tab(String text, VoidCallback fn, [bool active = false]) =>
        TextButton(
          style: TextButton.styleFrom(
            minimumSize: Size(0, small ? 36 : 42),
            padding: EdgeInsets.symmetric(horizontal: small ? 6 : 11),
            foregroundColor: active ? paper : pen,
            backgroundColor: active ? pen : null,
          ),
          onPressed: fn,
          child: label(text, size: small ? 13 : 15),
        );
    return Scaffold(
      backgroundColor: paper,
      body: AnimatedContainer(
        duration: const Duration(milliseconds: 320),
        color: paper,
        child: SafeArea(
          child: DefaultTextStyle(
            style: style(16, color: pen),
            child: Column(
              children: [
                Padding(
                  padding: EdgeInsets.symmetric(
                    horizontal: small ? 10 : 28,
                    vertical: small ? 4 : 12,
                  ),
                  child: Row(
                    children: [
                      Flexible(
                        child: InkWell(
                          onTap: () => choose(0),
                          child: FittedBox(
                            child: Transform.rotate(
                              angle: -.05,
                              child: Text(
                                'mind.glass',
                                style: style(small ? 25 : 38).copyWith(
                                  letterSpacing: -2,
                                  fontStyle: FontStyle.italic,
                                  fontWeight: FontWeight.w900,
                                ),
                              ),
                            ),
                          ),
                        ),
                      ),
                      const Spacer(),
                      if (width >= 1100)
                        for (int i = 0; i < 5; i++)
                          tab(
                            worlds[i][0],
                            () => choose(i),
                            scene == i && highlight,
                          ),
                      tab(
                        l('Frontiers|Фронтиры|前沿'),
                        () => go('${prefix}frontiers.html'),
                        front,
                      ),
                      const Spacer(),
                      for (
                        int i = 0;
                        i < (path.startsWith('/assets/') ? 2 : 3);
                        i++
                      )
                        tab(['EN', 'RU', '中文'][i], () {
                          final file = path.startsWith('/assets/')
                              ? path.substring(1)
                              : path.substring(prefix.length);
                          String target =
                              (i == 0 ? '/' : '/${langs[i]}/') + file;
                          if (path.startsWith('/assets/') ||
                              !data['pages'].containsKey(target))
                            target = path.replaceFirst(
                              RegExp(r'-(en|ru)\.html$'),
                              i == 1 ? '-ru.html' : '-en.html',
                            );
                          go(
                            '$target${Uri.base.hasQuery ? "?${Uri.base.query}" : ""}#$fragment',
                          );
                        }, i == lang),
                      if (width >= 1100)
                        tab(
                          worlds[5][0],
                          () => choose(5),
                          scene == 5 && !front,
                        ),
                    ],
                  ),
                ),
                if (!home && (data['pages'][path]?['nav'] ?? []).isNotEmpty)
                  SingleChildScrollView(
                    scrollDirection: Axis.horizontal,
                    child: Row(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        for (final nav in data['pages'][path]['nav'])
                          tab(
                            chapter && lang == 1 && nav[1] == '#test'
                                ? 'Эксперимент'
                                : nav[0],
                            () => go(nav[1]),
                            nav[1] == '#' + fragment,
                          ),
                      ],
                    ),
                  ),
                Expanded(
                  child: LayoutBuilder(
                    builder: (context, c) => SingleChildScrollView(
                      controller: scroll,
                      child: ConstrainedBox(
                        constraints: BoxConstraints(minHeight: c.maxHeight),
                        child: Center(
                          child: home
                              ? (lab
                                    ? Lab(
                                        key: ValueKey(scene),
                                        i: scene,
                                        go: go,
                                      )
                                    : cover(c, w, pen, paper, small))
                              : reader(data['pages'][path], go, marks),
                        ),
                      ),
                    ),
                  ),
                ),
                Center(
                  child: ConstrainedBox(
                    constraints: BoxConstraints(maxWidth: small ? 460 : 630),
                    child: Row(
                      children: [
                        for (int i = 0; i < 6; i++)
                          Expanded(
                            child: Semantics(
                              selected: scene == i && highlight,
                              button: true,
                              excludeSemantics: true,
                              onTap: () => choose(i),
                              label: worlds[i][0],
                              child: InkWell(
                                onTap: () => choose(i),
                                child: Column(
                                  children: [
                                    SizedBox.square(
                                      dimension: small ? 47 : 68,
                                      child: AnimatedOpacity(
                                        duration: const Duration(
                                          milliseconds: 220,
                                        ),
                                        opacity: lab && scene != i ? .68 : 1,
                                        child: portrait(i),
                                      ),
                                    ),
                                    if (small)
                                      FittedBox(
                                        child: label(
                                          [
                                            worlds[0][0],
                                            'Colony',
                                            'Factory',
                                            'Gabi',
                                            'Mind',
                                            l('About|Обо мне|关于'),
                                          ][i],
                                          size: 11,
                                        ),
                                      ),
                                    gap(3),
                                    AnimatedContainer(
                                      duration: const Duration(
                                        milliseconds: 200,
                                      ),
                                      height: 3,
                                      width: scene == i && highlight ? 30 : 0,
                                      color: pen,
                                    ),
                                    gap(5),
                                  ],
                                ),
                              ),
                            ),
                          ),
                      ],
                    ),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget cover(BoxConstraints c, List w, Color pen, Color paper, bool small) {
    final h = c.maxHeight, b = c.maxWidth;
    final side = small
        ? scene == 0
              ? math.min(b * .74, h * .43)
              : math.min(b * .58, h * .35)
        : math.min(b * .46, h * .90);
    final titleWidth = small
        ? math.min(b * .53, h * .353)
        : math.min(b * .41, h * .70);
    final title = SizedBox(
      width: titleWidth,
      child: Column(
        crossAxisAlignment: small
            ? CrossAxisAlignment.center
            : CrossAxisAlignment.start,
        children: [
          FittedBox(
            fit: BoxFit.scaleDown,
            child: Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                Icon(
                  Icons.star_outline_rounded,
                  size: small ? 16 : 21,
                  color: pen,
                ),
                gap(8),
                label(l("RESEARCH|ИССЛЕДОВАНИЕ|研究"), size: small ? 11 : 14),
                gap(10),
                Container(width: small ? 24 : 42, height: 1.5, color: pen),
                gap(10),
                label("0${scene + 1} / 06", size: small ? 11 : 14),
              ],
            ),
          ),
          gap(small ? 9 : 24),
          Transform.rotate(
            angle: -.042,
            child: Stack(
              children: [
                forTitle(w, titleWidth),
                Positioned(
                  right: 0,
                  top: 2,
                  child: Transform.rotate(
                    angle: .14,
                    child: Container(
                      padding: EdgeInsets.symmetric(
                        horizontal: titleWidth * .032,
                        vertical: titleWidth * .019,
                      ),
                      decoration: BoxDecoration(
                        color: hex(w[6]),
                        borderRadius: BorderRadius.circular(80),
                      ),
                      child: label(
                        w[3].replaceAll('<br>', '\n'),
                        size: titleWidth * .05,
                        center: true,
                      ),
                    ),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
    final pic = SizedBox.square(
      dimension: side,
      child: scene == 0
          ? const Mirror()
          : FloatArt(key: ValueKey(scene), i: scene),
    );
    final desc = SizedBox(
      width: small ? b - 54 : math.min(b * .42, 530),
      child: Column(
        crossAxisAlignment: small
            ? CrossAxisAlignment.center
            : CrossAxisAlignment.start,
        children: [
          label(w[8], size: small ? 16 : 19, center: small),
          gap(13),
          FilledButton(
            style: FilledButton.styleFrom(
              backgroundColor: pen,
              foregroundColor: paper,
              padding: EdgeInsets.symmetric(
                horizontal: 26,
                vertical: small ? 14 : 19,
              ),
            ),
            onPressed: () => go('$prefix#demo-${names[scene]}'),
            child: label(w[9], center: true),
          ),
          TextButton(
            onPressed: () => go(locale['sources'][scene][0][1]),
            child: Text(
              locale['sources'][scene][0][0],
              style: style(small ? 14 : 16, color: pen).copyWith(
                decoration: TextDecoration.underline,
                decorationColor: pen,
              ),
            ),
          ),
        ],
      ),
    );
    return AnimatedSwitcher(
      duration: const Duration(milliseconds: 350),
      transitionBuilder: (w, a) => FadeTransition(
        opacity: a,
        child: SlideTransition(
          position: Tween<Offset>(
            begin: const Offset(.038, 0),
            end: Offset.zero,
          ).animate(CurvedAnimation(parent: a, curve: Curves.easeOutCubic)),
          child: w,
        ),
      ),
      child: small
          ? Column(
              key: ValueKey(scene),
              children: [gap(8), title, gap(9), pic, gap(12), desc],
            )
          : Row(
              key: ValueKey(scene),
              mainAxisAlignment: MainAxisAlignment.spaceEvenly,
              children: [
                Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [title, gap(28), desc],
                ),
                pic,
              ],
            ),
    );
  }

  Widget forTitle(List w, double width) => Column(
    crossAxisAlignment: CrossAxisAlignment.start,
    children: [
      for (int j = 1; j <= 2; j++)
        SizedBox(
          width: width * (j == 1 ? .74 : 1),
          height: width * .255,
          child: FittedBox(
            fit: lang == 2 ? BoxFit.contain : BoxFit.fill,
            alignment: Alignment.centerLeft,
            child: Text(
              w[j],
              style: style(110, height: 1.13, weight: FontWeight.w900).copyWith(
                fontFamily: 'Oswald',
                letterSpacing: -3,
                shadows: [
                  for (final dx in [-1.6, 1.6])
                    Shadow(offset: Offset(dx, 0), color: hex(w[5])),
                ],
                fontVariations: const [FontVariation('wght', 700)],
              ),
            ),
          ),
        ),
    ],
  );
}

Widget portrait(int i) {
  if (i == 6)
    return ClipRect(
      child: FractionallySizedBox(
        widthFactor: 2,
        heightFactor: 2.19,
        alignment: Alignment.topRight,
        child: Image.network(asset('/atlas.webp'), fit: BoxFit.fill),
      ),
    );
  if (i == 0)
    return Padding(
      padding: const EdgeInsets.all(4),
      child: ClipOval(
        child: Image.network(
          asset('/assets/illustrations/glass-mind-objects/reflect.jpg'),
          fit: BoxFit.cover,
        ),
      ),
    );
  final atlas = i.isOdd;
  return ClipRect(
    clipper: i == 4 ? const HeadClipper() : null,
    child: FractionallySizedBox(
      widthFactor: atlas ? 2 : 3,
      heightFactor: i == 1
          ? 2.19
          : atlas
          ? 1.844
          : 2,
      alignment: Alignment(
        i == 5
            ? 1
            : i == 4
            ? 0
            : -1,
        i >= 3 ? 1 : -1,
      ),
      child: Image.network(
        asset(atlas ? '/atlas.webp' : '/crew.webp'),
        fit: BoxFit.fill,
        filterQuality: FilterQuality.medium,
      ),
    ),
  );
}

class HeadClipper extends CustomClipper<Rect> {
  const HeadClipper();
  @override
  Rect getClip(Size s) =>
      Rect.fromLTWH(s.width * .05, 0, s.width * .90, s.height);
  @override
  bool shouldReclip(HeadClipper oldClipper) => false;
}

class FloatArt extends StatefulWidget {
  final int i;
  const FloatArt({required this.i, super.key});
  @override
  State<FloatArt> createState() => _FloatArt();
}

class _FloatArt extends State<FloatArt> with SingleTickerProviderStateMixin {
  late final a = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: 3200),
  )..repeat(reverse: true);
  @override
  void dispose() {
    a.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => AnimatedBuilder(
    animation: a,
    child: Stack(
      fit: StackFit.expand,
      children: [
        Align(
          alignment: Alignment.bottomCenter,
          child: FractionallySizedBox(
            widthFactor: .55,
            heightFactor: .05,
            child: CustomPaint(painter: GroundShadow()),
          ),
        ),
        portrait(widget.i),
      ],
    ),
    builder: (c, child) => Transform.translate(
      offset: Offset(
        0,
        MediaQuery.disableAnimationsOf(c)
            ? 0
            : 12 * Curves.easeInOut.transform(a.value) - 6,
      ),
      child: child,
    ),
  );
}
