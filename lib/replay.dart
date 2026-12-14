import 'dart:typed_data';

String? matchNumber(String value) {
  final raw = value.trim();
  if (RegExp(r'^[1-9]\d{0,15}$').hasMatch(raw)) return raw;
  final u = Uri.tryParse(raw);
  if (u == null ||
      !['https', 'http'].contains(u.scheme) ||
      !RegExp(r'(^|\.)(opendota\.com|dotabuff\.com|stratz\.com|dota2\.com)$')
          .hasMatch(u.host))
    return null;
  return RegExp(r'^/(match|matches|matchdetails)/([1-9]\d{0,15})(/|$)')
      .firstMatch(u.path)
      ?.group(2);
}

class Reader {
  final Uint8List bytes;
  int cursor = 0;
  Reader(this.bytes);
  Uint8List take(int n) {
    if (n < 0 || cursor + n > bytes.length) throw const FormatException();
    return Uint8List.sublistView(bytes, cursor, cursor += n);
  }

  int little(int n) => take(n).reversed.fold(0, (x, b) => 256 * x + b);
  int number() {
    int value = 0, mult = 1;
    for (int i = 0; i < 10; i++) {
      final b = little(1);
      value += (b % 128) * mult;
      if (b < 128) return value;
      mult *= 128;
    }
    throw const FormatException();
  }

  dynamic field(int key) {
    while (cursor < bytes.length) {
      final tag = number();
      final v = switch (tag % 8) {
        0 => number(),
        1 => take(8),
        2 => take(number()),
        5 => take(4),
        _ => throw const FormatException(),
      };
      if (tag == key) return v;
    }
    throw const FormatException();
  }

  Uint8List unpack() {
    final n = number();
    if (n > 1048576) throw const FormatException();
    final out = Uint8List(n);
    int at = 0;
    while (cursor < bytes.length) {
      final tag = little(1), kind = tag % 4, q = tag >> 2;
      if (kind == 0) {
        final count = 1 + (q < 60 ? q : little(q - 59));
        out.setRange(at, at + count, take(count));
        at += count;
      } else {
        final count = kind == 1 ? 4 + (q & 7) : q + 1,
            dist = kind == 1
                ? (q >> 3) * 256 + little(1)
                : little(kind == 2 ? 2 : 4);
        if (dist <= 0 || dist > at || at + count > n)
          throw const FormatException();
        for (int j = 0; j < count; j++) {
          out[at] = out[at - dist];
          at++;
        }
      }
    }
    if (at != n) throw const FormatException();
    return out;
  }
}

String replayId(Uint8List bytes) {
  final r = Reader(bytes);
  final cmd = r.number();
  if (cmd != 2 && cmd != 66) throw const FormatException();
  r.number();
  final chunk = r.take(r.number());
  final info = Reader(cmd == 66 ? Reader(chunk).unpack() : chunk);
  final id = Reader(Reader(info.field(34)).field(34)).field(8).toString();
  return matchNumber(id) ?? (throw const FormatException());
}
