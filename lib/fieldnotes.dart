part of 'main.dart';

const _journalInk = Color(0xff102d3a);
const _verdigris = Color(0xff00685c);

// Keep the short account and the archival paper on one scroll surface.
// In particular, a deep link to an old heading must work on the first frame.
Widget _noteBlock(List row, ValueChanged<String> go, bool compact) {
  final String type = row[0], text = row[1], url = row[2];
  switch (type) {
    case 'plate':
      return Padding(
        padding: const EdgeInsets.only(top: 6, bottom: 18),
        child: ClipRRect(
          borderRadius: BorderRadius.circular(15),
          child: AspectRatio(
            aspectRatio: text.endsWith('lamp.webp') ? 1.5 : 1672 / 941,
            child: Image.network(
              asset(text),
              semanticLabel: url,
              fit: BoxFit.cover,
              errorBuilder: (_, _, _) => Center(child: Text(url)),
            ),
          ),
        ),
      );
    case 'choice':
      return _Question(key: ValueKey(text), prompt: text, options: row[3]);
    case 'a':
      return Align(
        alignment: Alignment.centerLeft,
        child: TextButton.icon(
          style: TextButton.styleFrom(
            foregroundColor: _verdigris,
            padding: const EdgeInsets.symmetric(vertical: 12),
          ),
          onPressed: () => go(url),
          icon: const Icon(Icons.arrow_forward_rounded, size: 19),
          label: Text(text, style: style(16, color: _verdigris, height: 1.35)),
        ),
      );
    case 'folio':
      return Padding(
        padding: const EdgeInsets.only(top: 20, bottom: 13),
        child: Row(
          children: [
            Container(
              width: 8,
              height: 8,
              decoration: const BoxDecoration(
                color: Color(0xffb94820),
                shape: BoxShape.circle,
              ),
            ),
            gap(10),
            Flexible(
              child: Text(
                text,
                style: style(
                  13,
                  color: _verdigris,
                ).copyWith(letterSpacing: 0.7),
              ),
            ),
          ],
        ),
      );
    case 'h1':
    case 'h2':
      final primary = type == 'h1';
      return Semantics(
        header: true,
        child: Padding(
          padding: const EdgeInsets.only(top: 4, bottom: 16),
          child: Text(
            text,
            style: style(
              primary ? (compact ? 36 : 52) : (compact ? 26 : 34),
              color: _journalInk,
              weight: FontWeight.w900,
              height: 1.12,
            ).copyWith(letterSpacing: lang == 2 ? 0 : -0.8),
          ),
        ),
      );
    default:
      final lead = type == 'lead';
      return Padding(
        padding: const EdgeInsets.only(bottom: 17),
        child: Text(
          text,
          style: style(
            compact ? (lead ? 19 : 17) : (lead ? 22 : 19),
            weight: lead ? FontWeight.w500 : FontWeight.w400,
            height: lead ? 1.46 : 1.57,
            color: lead ? _verdigris : _journalInk,
          ),
        ),
      );
  }
}

class _Question extends StatefulWidget {
  final String prompt;
  final List options;
  const _Question({super.key, required this.prompt, required this.options});
  @override
  State<_Question> createState() => _QuestionState();
}

class _QuestionState extends State<_Question> {
  int? selected;
  @override
  Widget build(BuildContext context) {
    return Container(
      padding: EdgeInsets.all(MediaQuery.sizeOf(context).width < 550 ? 17 : 26),
      margin: const EdgeInsets.only(bottom: 24),
      decoration: BoxDecoration(
        color: _journalInk,
        borderRadius: BorderRadius.circular(18),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Text(
            widget.prompt,
            style: style(21, height: 1.3, color: Colors.white),
          ),
          gap(15),
          for (int i = 0; i < widget.options.length; i++)
            Padding(
              padding: const EdgeInsets.only(bottom: 8),
              child: Semantics(
                selected: selected == i,
                child: TextButton(
                  onPressed: () => setState(() => selected = i),
                  style: TextButton.styleFrom(
                    backgroundColor: selected == i
                        ? gold
                        : const Color(0xff254956),
                    foregroundColor: selected == i ? _journalInk : Colors.white,
                    alignment: Alignment.centerLeft,
                    padding: const EdgeInsets.symmetric(
                      horizontal: 14,
                      vertical: 14,
                    ),
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(10),
                    ),
                  ),
                  child: Text(
                    widget.options[i][0],
                    style: style(16, height: 1.34),
                  ),
                ),
              ),
            ),
          if (selected != null)
            Semantics(
              liveRegion: true,
              child: Padding(
                padding: const EdgeInsets.only(top: 9),
                child: Text(
                  widget.options[selected!][1],
                  style: style(
                    17,
                    height: 1.48,
                    color: Colors.white,
                    weight: FontWeight.w400,
                  ),
                ),
              ),
            ),
        ],
      ),
    );
  }
}

Widget _paperTable(List rows) => LayoutBuilder(
  builder: (context, c) {
    final headings = rows.first as List;
    if (c.maxWidth < 590 || headings.length > 4) {
      return Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          for (final cells in rows.skip(1))
            Container(
              margin: const EdgeInsets.only(bottom: 10),
              padding: const EdgeInsets.all(14),
              decoration: BoxDecoration(
                color: Colors.white70,
                borderRadius: BorderRadius.circular(10),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  for (int i = 0; i < cells.length; i++) ...[
                    if (i < headings.length)
                      Text(headings[i], style: style(13, color: _verdigris)),
                    Text(
                      cells[i],
                      style: style(16, weight: FontWeight.w400, height: 1.45),
                    ),
                    gap(8),
                  ],
                ],
              ),
            ),
        ],
      );
    }
    return Table(
      children: [
        for (int i = 0; i < rows.length; i++)
          TableRow(
            decoration: BoxDecoration(
              color: i == 0
                  ? _journalInk
                  : i.isOdd
                  ? Colors.white70
                  : const Color(0xffecf3eb),
            ),
            children: [
              for (int j = 0; j < headings.length; j++)
                Padding(
                  padding: const EdgeInsets.all(9),
                  child: Text(
                    j < rows[i].length ? rows[i][j] : '',
                    style: style(
                      15,
                      color: i == 0 ? Colors.white : _journalInk,
                      height: 1.45,
                      weight: i == 0 ? FontWeight.w700 : FontWeight.w400,
                    ),
                  ),
                ),
            ],
          ),
      ],
    );
  },
);
