import 'dart:js_interop';

import 'package:flutter/widgets.dart';
import 'package:flutter/semantics.dart';
import 'package:web/web.dart' as web;

@JS('mountColony')
external _Surface mountColony(web.HTMLElement host, JSFunction select);

extension type _Surface(JSObject _) implements JSObject {
  external void render(int index, bool sketch);
  external void dispose();
}

Widget platformGallery(int index, ValueChanged<int> select) =>
    _GalleryView(index, select);

class _GalleryView extends StatefulWidget {
  const _GalleryView(this.index, this.select);
  final int index;
  final ValueChanged<int> select;

  @override
  State<_GalleryView> createState() => _GalleryViewState();
}

class _GalleryViewState extends State<_GalleryView> {
  _Surface? surface;
  late final SemanticsHandle semantics;

  @override
  void initState() {
    super.initState();
    // Flutter hides platform views from accessibility until semantics is enabled.
    semantics = SemanticsBinding.instance.ensureSemantics();
  }

  void render() => surface?.render(widget.index, Uri.base.fragment == 'sketch');

  @override
  void didUpdateWidget(_GalleryView oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (widget.index != oldWidget.index) render();
  }

  @override
  Widget build(BuildContext context) => HtmlElementView.fromTagName(
    tagName: 'div',
    onElementCreated: (element) {
      final host = element as web.HTMLElement;
      surface = mountColony(host, ((int i) => widget.select(i)).toJS);
      render();
    },
  );

  @override
  void dispose() {
    surface?.dispose();
    semantics.dispose();
    super.dispose();
  }
}
