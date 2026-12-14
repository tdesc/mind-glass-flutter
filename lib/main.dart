import 'package:flutter_web_plugins/url_strategy.dart';

import 'dart:convert';

import 'package:material_ui/material_ui.dart';
import 'package:flutter/services.dart';
import 'package:url_launcher/url_launcher.dart';

import 'platform_gallery.dart'
    if (dart.library.js_interop) 'platform_gallery_web.dart';
import 'routes.dart' if (dart.library.js_interop) 'routes_web.dart';

typedef Section = Map<String, dynamic>;

Future<List<Section>> loadSections() async {
  final raw = await rootBundle.loadString('assets/sections.json');
  return (jsonDecode(raw) as List).cast<Section>();
}

Future<void> main() async {
  // Scene fragments are managed by routes_web, including browser Back.
  setUrlStrategy(null);
  WidgetsFlutterBinding.ensureInitialized();
  runApp(
    MaterialApp(
      title: 'mind.glass',
      debugShowCheckedModeBanner: false,
      home: Gallery(await loadSections()),
    ),
  );
}

// The sketchbook on the adjoining tile crosses the last 5% of the glass head.
class HeadClipper extends CustomClipper<Rect> {
  const HeadClipper();

  @override
  Rect getClip(Size size) => Rect.fromLTWH(0, 0, size.width * .95, size.height);

  @override
  bool shouldReclip(HeadClipper oldClipper) => false;
}

class Gallery extends StatefulWidget {
  const Gallery(this.sections, {super.key});
  final List<Section> sections;

  @override
  State<Gallery> createState() => _GalleryState();
}

class _GalleryState extends State<Gallery> {
  int index = 0;
  String scene(String id) =>
      const {
        'society': 'colony',
        'arc': 'factory',
        'nova': 'colony',
        'mentors': 'gabi',
        'sketch': 'maker',
      }[id] ??
      id;
  late final VoidCallback stopObserving;

  @override
  void initState() {
    super.initState();
    final selected = widget.sections.indexWhere(
      (s) => s['id'] == scene(Uri.base.fragment),
    );
    if (selected >= 0) index = selected;
    stopObserving = observeScene((id) {
      final next = widget.sections.indexWhere((s) => s['id'] == scene(id));
      setState(() => index = next < 0 ? 0 : next);
    });
  }

  @override
  void dispose() {
    stopObserving();
    super.dispose();
  }

  void select(int i) {
    final next = i % widget.sections.length;
    if (index == next) return;
    pushScene(widget.sections[next]['id']);
    setState(() => index = next);
  }

  Future<void> readPage(String page) async {
    final url = Uri.base.resolve(page);
    if (!await launchUrl(url, webOnlyWindowName: '_blank') && mounted) {
      ScaffoldMessenger.of(context)
          .showSnackBar(SnackBar(content: Text(url.toString())));
    }
  }

  void quiz(Section q) {
    int? chosen;
    showDialog<void>(
      context: context,
      builder: (context) => StatefulBuilder(
        builder: (context, update) {
          return AlertDialog(
            scrollable: true,
            title: Text(q['title']),
            content: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text('Interactive example'),
                Text(q['question']),
                for (var i = 0; i < q['options'].length; i++)
                  OutlinedButton(
                    onPressed: () => update(() => chosen = i),
                    child: Text(q['options'][i]),
                  ),
                if (chosen != null) ...[
                  Text(
                    chosen == q['answer'] ? 'Exactly.' : 'Take another look.',
                  ),
                  Text(q['feedback']),
                ],
              ],
            ),
            actions: [
              TextButton(
                onPressed: () => Navigator.pop(context),
                child: const Text('Close'),
              ),
            ],
          );
        },
      ),
    );
  }

  void trace(List steps) {
    var position = 0;
    showDialog<void>(
      context: context,
      builder: (context) => StatefulBuilder(
        builder: (context, update) {
          final step = steps[position];
          return AlertDialog(
            scrollable: true,
            title: Text(
              'Example · ${position + 1}/${steps.length} · ${step[0]}',
            ),
            content: Text(step[1]),
            actions: [
              TextButton(
                onPressed: () => Navigator.pop(context),
                child: const Text('Close'),
              ),
              if (position > 0)
                TextButton(
                  onPressed: () => update(() => position--),
                  child: const Text('Back'),
                ),
              if (position + 1 < steps.length)
                FilledButton(
                  onPressed: () => update(() => position++),
                  child: const Text('Next'),
                ),
            ],
          );
        },
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final surface = platformGallery(index, select);
    if (surface != null) return surface;
    final s = widget.sections[index];
    Color color(String key) =>
        Color(int.parse('ff${s[key].substring(1)}', radix: 16));
    final ink = color('ink');
    final paper = color('background');
    final wide = MediaQuery.sizeOf(context).width > 950;
    final atlas = const [1, 3, 5].contains(index);
    final art = AnimatedSwitcher(
      duration: MediaQuery.disableAnimationsOf(context)
          ? Duration.zero
          : const Duration(milliseconds: 320),
      child: Semantics(
        key: ValueKey(index),
        image: true,
        label: s['alt'],
        child: AspectRatio(
          aspectRatio: 1,
          child: ClipRect(
            clipper: s['id'] == 'glass-mind' ? const HeadClipper() : null,
            child: FractionallySizedBox(
              widthFactor: atlas ? 2 : 3,
              heightFactor: atlas ? (index < 3 ? 2.19 : 1.844) : 2,
              alignment: Alignment(
                atlas
                    ? (index == 1 || index == 3 ? -1 : 1)
                    : index == 2
                    ? -1
                    : (index % 3).toDouble() - 1,
                index < 3 ? -1 : 1,
              ),
              child: Image.asset(
                atlas ? 'assets/atlas.png' : 'assets/crew.webp',
                fit: BoxFit.fill,
                excludeFromSemantics: true,
              ),
            ),
          ),
        ),
      ),
    );
    final copy = Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          s['title'].toString().toUpperCase(),
          style: TextStyle(
            fontWeight: FontWeight.w900,
            height: 1,
            fontSize: wide ? 64 : 42,
            color: ink,
          ),
        ),
        const SizedBox(height: 18),
        Text(s['intro'], style: TextStyle(color: ink, fontSize: 20)),
        const SizedBox(height: 14),
        Text(s['detail'], style: TextStyle(color: ink, fontSize: 16)),
        const SizedBox(height: 18),
        if ((s['steps'] as List).isNotEmpty)
          FilledButton(
            onPressed: () => trace(s['steps']),
            child: const Text('Explore 8 steps'),
          ),
        if (s['quiz'] != null)
          FilledButton(
            onPressed: () => quiz(s['quiz']),
            child: Text(s['quiz']['button']),
          ),
        if (s['id'] == 'maker')
          FilledButton(
            onPressed: () => readPage('studio.html#sketch'),
            child: const Text('Open sketchbook'),
          ),
        Wrap(
          children: [
            for (var j = 0; j < s['pages'].length; j++)
              TextButton(
                style: TextButton.styleFrom(foregroundColor: ink),
                onPressed: () => readPage(s['pages'][j]),
                child: Text(
                  index == 2 && j == 0
                      ? 'Case study'
                      : index == 5 && j == 0
                      ? 'My research'
                      : s['links'][j]['label'],
                ),
              ),
          ],
        ),
      ],
    );
    return Scaffold(
      backgroundColor: paper,
      body: SafeArea(
        child: CallbackShortcuts(
          bindings: {
            const SingleActivator(LogicalKeyboardKey.arrowLeft): () =>
                select(index - 1),
            const SingleActivator(LogicalKeyboardKey.arrowRight): () =>
                select(index + 1),
          },
          child: Focus(
            autofocus: true,
            child: GestureDetector(
              onHorizontalDragEnd: (e) {
                final v = e.primaryVelocity ?? 0;
                if (v.abs() > 150) select(index + (v < 0 ? 1 : -1));
              },
              child: ListView(
                padding: EdgeInsets.all(wide ? 40 : 18),
                children: [
                  Row(
                    children: [
                      Expanded(
                        child: Text(
                          'mind.glass',
                          style: TextStyle(
                            color: ink,
                            fontSize: 28,
                            fontStyle: FontStyle.italic,
                            fontWeight: FontWeight.w900,
                          ),
                        ),
                      ),
                      IconButton(
                        tooltip: 'Previous',
                        onPressed: () => select(index - 1),
                        icon: Icon(Icons.chevron_left, color: ink),
                      ),
                      IconButton(
                        tooltip: 'Next',
                        onPressed: () => select(index + 1),
                        icon: Icon(Icons.chevron_right, color: ink),
                      ),
                    ],
                  ),
                  Wrap(
                    spacing: 6,
                    children: [
                      for (var i = 0; i < widget.sections.length; i++)
                        ChoiceChip(
                          label: Text(widget.sections[i]['title']),
                          selected: index == i,
                          onSelected: (_) => select(i),
                        ),
                    ],
                  ),
                  const SizedBox(height: 24),
                  if (wide)
                    Row(
                      children: [
                        Expanded(child: copy),
                        Expanded(child: art),
                      ],
                    )
                  else ...[
                    art,
                    const SizedBox(height: 16),
                    copy,
                  ],
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}
