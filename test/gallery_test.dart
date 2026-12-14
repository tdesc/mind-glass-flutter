import 'dart:typed_data';

import 'package:flutter_test/flutter_test.dart';
import 'package:mind_glass_web/replay.dart';

void main() {
  test('Only public Dota match links and IDs are accepted', () {
    expect(matchNumber('17'), '17');
    expect(
      matchNumber('https://www.opendota.com/matches/8545123412?lang=en'),
      '8545123412',
    );
    expect(matchNumber('https://example.com/matches/123'), isNull);
    expect(matchNumber('0'), isNull);
  });
  test('Bounded Source 2 metadata reads with and without Snappy', () {
    final data = [34, 4, 34, 2, 8, 17];
    expect(replayId(Uint8List.fromList([2, 0, 6, ...data])), '17');
    expect(replayId(Uint8List.fromList([66, 0, 8, 6, 20, ...data])), '17');
    for (final invalid in [
      [1],
      [2, 1, 1],
      [66, 0, 4, 5, 1, 0, 0],
    ]) {
      expect(
        () => replayId(Uint8List.fromList(invalid)),
        throwsFormatException,
      );
    }
  });
}
