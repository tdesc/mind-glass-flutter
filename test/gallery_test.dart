import 'package:material_ui/material_ui.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mind_glass_web/main.dart';

void main() {
  test('Glass Mind excludes the adjoining sketchbook at any scale', () {
    for (final side in [64.0, 390.0, 512.0]) {
      final clip = const HeadClipper().getClip(Size.square(side));
      expect(clip.contains(Offset(side * .93, side / 2)), isTrue);
      expect(clip.contains(Offset(side * .98, side / 2)), isFalse);
    }
  });

  for (final size in [const Size(390, 844), const Size(1440, 900)]) {
    testWidgets('Switch every scene at $size', (tester) async {
      tester.view.devicePixelRatio = 1;
      tester.view.physicalSize = size;
      addTearDown(tester.view.resetDevicePixelRatio);
      addTearDown(tester.view.resetPhysicalSize);
      final sections = (await tester.runAsync(loadSections))!;
      await tester.pumpWidget(MaterialApp(home: Gallery(sections)));
      for (final section in sections) {
        final chip = find.widgetWithText(ChoiceChip, section['title']);
        await tester.ensureVisible(chip);
        await tester.pumpAndSettle();
        await tester.tap(chip);
        await tester.pumpAndSettle();
        expect(tester.widget<ChoiceChip>(chip).selected, isTrue);
        // A 680px tile must scale beyond the 512px source cell.
        expect(tester.widget<Image>(find.byType(Image)).fit, BoxFit.fill);
        expect(tester.takeException(), isNull);
      }
    });
  }

  testWidgets('Six scenes and a complete example', (tester) async {
    final sections = await tester.runAsync(loadSections);
    expect(sections, hasLength(6));
    await tester.pumpWidget(MaterialApp(home: Gallery(sections!)));
    await tester.tap(find.text('Glass Mind'));
    await tester.pumpAndSettle();
    final open = find.text('Explore 8 steps');
    await tester.scrollUntilVisible(open, 250);
    await tester.pumpAndSettle();
    await tester.tap(open);
    await tester.pumpAndSettle();
    for (var i = 1; i < 8; i++) {
      await tester.tap(find.text('Next'));
      await tester.pumpAndSettle();
    }
    expect(find.textContaining('Afterstate'), findsOneWidget);
  });
  testWidgets('Swipe through the four quizzes and check both answers', (
    tester,
  ) async {
    tester.view.devicePixelRatio = 1;
    tester.view.physicalSize = const Size(1440, 900);
    addTearDown(tester.view.resetDevicePixelRatio);
    addTearDown(tester.view.resetPhysicalSize);
    final sections = (await tester.runAsync(loadSections))!;
    await tester.pumpWidget(MaterialApp(home: Gallery(sections)));
    for (final section in sections.take(4)) {
      final quiz = section['quiz'];
      await tester.tap(find.text(quiz['button']));
      await tester.pumpAndSettle();
      for (var i = 0; i < 2; i++) {
        await tester.tap(find.text(quiz['options'][i]));
        await tester.pumpAndSettle();
        expect(
          find.text(i == quiz['answer'] ? 'Exactly.' : 'Take another look.'),
          findsOneWidget,
        );
        expect(find.text(quiz['feedback']), findsOneWidget);
      }
      await tester.tap(find.text('Close'));
      await tester.pumpAndSettle();
      await tester.fling(find.byType(ListView), const Offset(-350, 0), 900);
      await tester.pumpAndSettle();
    }
    expect(find.text('Explore 8 steps'), findsOneWidget);
  });
}
