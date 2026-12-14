part of 'main.dart';

class ResearchLink extends StatelessWidget {
  const ResearchLink(this.fields, this.open, {super.key});
  final List fields;
  final VoidCallback open;
  @override
  Widget build(BuildContext context) {
    final String number = fields[0], topic = fields[1], author = fields[2];
    return Semantics(
      button: true,
      label: '$number · $topic · $author',
      onTap: open,
      excludeSemantics: true,
      child: Material(
        color: Colors.transparent,
        child: InkWell(
          onTap: open,
          child: Container(
            padding: const EdgeInsets.symmetric(vertical: 15),
            decoration: const BoxDecoration(
              border: Border(top: BorderSide(color: Color(0x36251853))),
            ),
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                SizedBox(
                  width: 44,
                  child: Text(
                    number,
                    style: style(
                      16,
                      color: const Color(0xff6641a2),
                      height: 1.55,
                    ),
                  ),
                ),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(topic, style: style(19, height: 1.3, color: ink)),
                      gap(4),
                      Text(
                        author,
                        style: style(
                          15,
                          height: 1.35,
                          color: const Color(0xff554b70),
                          weight: FontWeight.w500,
                        ),
                      ),
                    ],
                  ),
                ),
                const Padding(
                  padding: EdgeInsets.only(top: 4, left: 8),
                  child: Icon(Icons.link, size: 20, color: ink),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

Widget editorialNote(String text) => Padding(
  padding: const EdgeInsets.only(top: 8, bottom: 12),
  child: Text(
    text,
    style: style(
      15,
      height: 1.45,
      weight: FontWeight.w500,
      color: const Color(0xff554b70),
    ),
  ),
);

Widget readingLink(String title, VoidCallback onTap) => Align(
  alignment: Alignment.centerLeft,
  child: TextButton(
    onPressed: onTap,
    child: Text(
      title,
      style: style(
        16,
        color: ink,
        height: 1.35,
      ).copyWith(decoration: TextDecoration.underline),
    ),
  ),
);

Widget frontCover(List blocks, ValueChanged<String> go) => LayoutBuilder(
  builder: (context, box) {
    final wide = box.maxWidth > 590;
    final atlas = ClipOval(
      child: Image.network(
        asset(
          '/assets/illustrations/illustrate-paper-terra-incognita-atlas-v2-color.webp',
        ),
        width: wide ? 222 : 108,
        height: wide ? 222 : 108,
        fit: BoxFit.cover,
      ),
    );
    final title = Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        label(
          blocks[0][1].toUpperCase().replaceFirst('✳', '').trim(),
          size: 13,
        ),
        gap(12),
        Text(
          l('Research frontiers|Фронтиры науки|研究前沿'),
          style: style(
            wide ? 54 : 36,
            height: 1.13,
            color: ink,
          ).copyWith(fontFamily: 'Oswald'),
        ),
      ],
    );
    return Container(
      margin: const EdgeInsets.only(bottom: 30),
      padding: const EdgeInsets.only(top: 16, bottom: 24),
      decoration: const BoxDecoration(
        border: Border(bottom: BorderSide(color: ink)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Expanded(
                child: wide
                    ? Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          title,
                          gap(18),
                          Text(
                            blocks[2][1],
                            style: style(
                              18,
                              height: 1.5,
                              weight: FontWeight.w500,
                            ),
                          ),
                        ],
                      )
                    : title,
              ),
              gap(12),
              atlas,
            ],
          ),
          if (!wide) ...[
            gap(16),
            Text(
              blocks[2][1],
              style: style(17, height: 1.48, weight: FontWeight.w500),
            ),
          ],
          gap(18),
          action(
            l('Try the light switches|Попробовать выключатели|试试灯光开关'),
            () => go(blocks[3][2]),
            fg: Colors.white,
            bg: ink,
          ),
        ],
      ),
    );
  },
);
