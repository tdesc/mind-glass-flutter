import 'dart:js_interop';

import 'package:web/web.dart' as web;

void Function() observeScene(void Function(String) select) {
  final listener = ((web.Event _) => select(Uri.base.fragment)).toJS;
  web.window.addEventListener('popstate', listener);
  return () => web.window.removeEventListener('popstate', listener);
}

void pushScene(String id) {
  web.window.history.pushState(null, '', '${Uri.base.replace(fragment: id)}');
}
