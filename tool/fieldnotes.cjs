// Localized field notes share content with the two illustrated print editions.
const fs = require("node:fs");
const chapters = require("../docs/colony/story.json");
// Observatory handles /colony/* on mind.glass before requests reach Pages.
const bookAssets = "/books/colony";
const escape = (s) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

function notes(file, language) {
  const idx = ["en", "ru", "zh"].indexOf(language);
  const t = (en, ru, zh) => [en, ru, zh][idx];
  const base = idx ? "/" + language + "/" : "/";
  const demo = (id) => base + "#demo-" + id;
  const story = t("Colony’s story", "История Колонии", "Colony 的故事");
  const paper = t("Original paper", "Исходная статья", "原始论文");
  const play = t("Try it", "К опыту", "亲自试试");
  const blocks = [],
    anchors = {},
    nav = [];
  const row = (type, text, url = "", ...etc) =>
    blocks.push([type, text, url, ...etc]);
  const section = (id, name) => {
    anchors[id] = blocks.length;
    row("folio", name);
  };
  const title = (s) => row("h1", s);
  const intro = (s) => row("lead", s);
  const heading = (s) => row("h2", s);
  const paragraph = (s) => row("p", s);
  const link = (s, url) => row("a", s, url);
  const picture = (name) =>
    row(
      "plate",
      bookAssets + "/" + name + ".webp",
      {
        harbor: t(
          "Frog waits at the harbour with a letter.",
          "Frog ждёт на причале с письмом.",
          "青蛙拿着信在港口等待。",
        ),
        bench: t(
          "A grid becomes a working machine.",
          "Сетка превращается в механическую модель.",
          "网格变成了机械装置。",
        ),
        lamp: t(
          "Frog holds a lamp above a notebook.",
          "Frog держит лампу над блокнотом.",
          "青蛙在笔记本上方举着灯。",
        ),
      }[name],
    );
  const choice = (q, opts) => row("choice", q, "", opts);
  const pdf = t("English PDF", "Скачать PDF", "英文 PDF");
  const book = bookAssets + "/Colony-" + (idx === 1 ? "RU" : "EN") + ".pdf";
  const label = t("A local simulation", "Учебная симуляция", "本地模拟");
  if (file === "story") {
    section("start", "VALENTIN KALININ     /     2025 – 2026");
    title(
      t(
        "When the reply never came",
        "Когда ответ не пришёл",
        "当回复迟迟没有到来",
      ),
    );
    intro(
      t(
        "How coloured grids, a stuck pump and a double order changed the way I design agents.",
        "Как цветные сетки, сломанный насос и два одинаковых заказа изменили архитектуру моих агентов.",
        "彩色网格、卡住的水泵和重复的订单如何改变了我设计智能体的方式。",
      ),
    );
    picture("harbor");
    nav.push(
      [pdf, book],
      ["ARC", "#03"],
      ["Neocortex", "#05"],
      [t("Contact", "Связаться", "联系"), "#09"],
    );
    for (const c of chapters) {
      const offset = [3, 2, 4][idx];
      section(
        c[0],
        c[0] + "   /   " + (c[0] === "09" ? "Valentin Kalinin" : c[1]),
      );
      heading(c[offset]);
      paragraph(c[offset + 3]);
      if (c[0] === "03") picture("bench");
      if (c[0] === "09") picture("lamp");
      paragraph(c[offset + 6]);
      paragraph(c[offset + 9]);
      if (c[0] === "04")
        link(
          t(
            "View all 25 games · CSV",
            "Посмотреть все 25 игр · CSV",
            "全部 25 个游戏 · CSV",
          ),
          bookAssets + "/arc25.csv",
        );
      if (c[0] === "06")
        link(
          t("Choose a witness", "Выбрать свидетельство", "选择证据"),
          base + "colony.html",
        );
      if (c[0] === "07")
        link(
          t(
            "Revisit the lost reply",
            "Проверить пропавший ответ",
            "复查丢失的答复",
          ),
          base + "glass-mind.html",
        );
    }
    link("valentin@mind.glass", "mailto:valentin@mind.glass");
    link(
      t(
        "Sources and limits · GitHub",
        "Источники и границы выводов · GitHub",
        "来源与局限 · GitHub",
      ),
      "https://github.com/tdesc/mind-glass-flutter/tree/main/docs/colony",
    );
    link(pdf, book);
  }
  if (file === "colony") {
    nav.push(
      [story, base + "story.html"],
      [play, "#test"],
      ["Nova", demo("colony")],
    );
    section("colony", "01    /    COLONY");
    title(
      t(
        "Three voices, one source",
        "Три голоса, один источник",
        "三个声音，一个来源",
      ),
    );
    intro(
      t(
        "Two mentors say the upload succeeded. A third has doubts. Would you release the build?",
        "Два ментора говорят, что файл загружен. Третий сомневается. Выпускаем сборку?",
        "两位导师说上传成功，第三位有疑问。现在就发布吗？",
      ),
    );
    picture("harbor");
    section("nova", "02    /    NOVA");
    heading(t("Trace the message", "Откуда пришла новость", "消息从哪里来"));
    paragraph(
      t(
        "Nova routes the check. The builder quotes the chat. The reviewer quotes a summary made from that same chat. The person who opened the destination is looking at yesterday’s file.",
        "Nova распределила проверку. Сборщик ссылается на сообщение в чате. Проверяющий цитирует сводку из того же чата. А коллега, открывший папку назначения, видит вчерашний файл.",
        "Nova 分派检查。构建者引用聊天消息，复核者引用同一聊天的摘要。打开目标目录的同事却只看到了昨天的文件。",
      ),
    );
    section("test", label);
    choice(
      t(
        "What do you ask for next?",
        "Что запросите у команды?",
        "下一步询问什么？",
      ),
      [
        [
          t("Take a vote", "Провести голосование", "投票"),
          t(
            "Two votes lead back to one message. We still cannot say which file arrived.",
            "Два голоса ведут к одной записи. Какой файл доставлен, всё ещё неизвестно.",
            "两票来自同一条消息。仍然无法确定上传的是哪个文件。",
          ),
        ],
        [
          t(
            "Check the destination",
            "Проверить место доставки",
            "查看目标位置",
          ),
          t(
            "The storage owner returns the digest of yesterday’s build. It differs from today’s. Gabi can now reject this delivery and name the missing file.",
            "Владелец хранилища вернул контрольную сумму вчерашней сборки. Она отличается от сегодняшней. Габи может отклонить поставку и точно назвать недостающий файл.",
            "存储方返回昨天版本的校验值。它与今天的不同。Gabi 能拒绝交付并说明缺少哪个文件。",
          ),
        ],
        [
          t(
            "Ask for another summary",
            "Заказать ещё одну сводку",
            "再要一份摘要",
          ),
          t(
            "A clearer summary still depends on the original claim. Ask someone with access to the destination.",
            "Текст стал понятнее, но источник остался прежним. Нужен участник с доступом к месту доставки.",
            "摘要更清楚了，但来源相同。需要能访问目标位置的参与者。",
          ),
        ],
      ],
    );
    section("decision", "03    /    PERSONA CAD");
    heading(
      t("A role comes with a limit", "Где заканчивается роль", "职责的边界"),
    );
    paragraph(
      t(
        "In Cognition Architecture Design, a mentor has a history, a remit and a handoff. Nova routes work. A reviewer tests a claim independently. Gabi decides whether the product meets the agreed condition. The next shift inherits the check and its result, never the previous shift’s permissions.",
        "В Cognition Architecture Design у ментора есть история, полномочия и правило передачи работы. Nova выбирает исполнителя. Ревьюер независимо проверяет результат. Габи решает, выполнено ли обещание пользователю. Следующей смене передают результат и способ проверки. Доступы выдаются отдельно.",
        "在认知架构设计中，导师有经历、权限和交接规则。Nova 分派任务，复核者独立验证，Gabi 判断是否兑现用户承诺。下一班接收结果与验证方法，权限需另行取得。",
      ),
    );
    section("memory", "04    /    HIPPOCAMPUS");
    heading(t("What can the next shift remember?", "Что вспомнит следующая смена?", "下一班能回忆起什么？"));
    paragraph(
      t(
        "Yesterday’s build also had two reports based on one message. In Colony’s Docker runtime, Hippocampus helps recall the episode. The Knowledge service stores the graph in PostgreSQL and uses Qdrant to find similar cases. To verify today’s delivery, the reviewer still needs the file at its destination.",
        "Вчера два отчёта о сборке тоже опирались на одно сообщение. В Колонии на Docker такой эпизод помогает вспомнить Hippocampus. Служба Knowledge хранит граф знаний в PostgreSQL и ищет похожие случаи через Qdrant. Чтобы проверить сегодняшнюю поставку, ревьюеру всё равно нужен файл в месте доставки.",
        "昨天的两份构建报告也来自同一条消息。在 Docker 中运行的 Colony 通过 Hippocampus 回忆这段经历。Knowledge 服务把知识图谱保存在 PostgreSQL 中，用 Qdrant 检索相似案例。要核实今天的交付，复核者仍需检查目标位置的文件。",
      ),
    );
    link(
      t("The mentor’s memory", "Память ментора", "导师的记忆"),
      base + "story.html#06",
    );
    link(
      t(
        "Try Nova’s missing reply experiment",
        "Пройти опыт Nova с потерянным ответом",
        "体验 Nova 的丢失回复实验",
      ),
      demo("colony"),
    );
    link(
      t(
        "Next · Two cups of coffee",
        "Дальше · Две чашки кофе",
        "下一篇 · 两杯咖啡",
      ),
      base + "factory.html",
    );
  }
  if (file === "factory") {
    nav.push(
      [story, base + "story.html"],
      [play, "#test"],
      [t("Build", "Собрать", "构建"), demo("factory")],
    );
    section("factory", "01    /    GLASS FACTORY");
    title(t("One tap too many?", "Кофе один или два?", "到底要几杯咖啡？"));
    intro(
      t(
        "A customer taps twice. Your café must make one coffee. A minute later the same customer buys a second one. Now the café must make two.",
        "Гость дважды нажал «Купить». Бариста должен сварить один кофе. Через минуту тот же гость берёт ещё один для друга. Теперь кофе должно быть два.",
        "顾客连点两次购买，咖啡师只该做一杯。一分钟后，他又替朋友买了一杯。现在应该做两杯。",
      ),
    );
    picture("bench");
    section("test", label);
    choice(
      t(
        "The register saw IDs 17, 17, 18. Which rule do you ship?",
        "Касса получила заказы 17, 17, 18. Какое правило выпустим?",
        "收银台收到编号 17、17、18。应该用哪条规则？",
      ),
      [
        [
          t("Count every tap", "Считать каждое нажатие", "每次点击都算"),
          t(
            "Three coffees. A retry became a new purchase. The duplicate test fails.",
            "Три чашки. Повтор стал отдельной покупкой. Тест на дубли провален.",
            "三杯。重试被当成新订单，去重测试失败。",
          ),
        ],
        [
          t("One per customer", "Один на покупателя", "每人一杯"),
          t(
            "One coffee. It blocks the duplicate and loses the second sale. This is why the acceptance test needs a second order.",
            "Одна чашка. Дубль сняли, но потеряли вторую покупку. Именно для этого нужен второй заказ в тесте.",
            "一杯。拦住了重复，也丢掉了第二笔生意。验收必须包括第二个订单。",
          ),
        ],
        [
          t("One per order ID", "Один на номер заказа", "每个订单号一杯"),
          t(
            "Two coffees. Reuse the result for 17 and fulfil 18. This checks sequential taps. Concurrent requests and a crash still require durable storage and a separate test.",
            "Две чашки. Для 17 вернули прежний результат, для 18 создали новый. Проверены последовательные нажатия. При одновременных запросах и сбоях нужна отдельная проверка с надёжным хранилищем.",
            "两杯。17 复用已有结果，18 创建新结果。这里只验证了顺序点击，并发和重启仍需持久化与独立测试。",
          ),
        ],
      ],
    );
    heading(t("What Gabi accepts", "Что принимает Габи", "Gabi 验收什么"));
    paragraph(
      t(
        "Nova turns the request into two examples. The builder implements the counter. A reviewer repeats both cases. Gabi checks both promises. The browser demo uses an in-memory store and never sends an order to a real café.",
        "Nova переводит пожелание гостя в два примера. Исполнитель собирает счётчик. Проверяющий повторяет оба сценария. Для приёмки Габи важно и убрать дубль, и сохранить вторую покупку. Демо хранит данные в памяти браузера и не отправляет заказ в кафе.",
        "Nova 把需求转成两个例子，开发者实现计数器，复核者重放两种情况。Gabi 同时检查去重和保留第二次购买。数据只在浏览器内存中，不会真的下单。",
      ),
    );
    link(
      t("Test duplicate orders", "Испытать кассу", "测试重复订单"),
      base + "?duplicates=1#demo-factory",
    );
    link(
      t(
        "What if the reply goes missing?",
        "А если ответ потерялся?",
        "如果答复丢失了呢？",
      ),
      base + "glass-mind.html",
    );
  }
  if (file === "glass-mind") {
    nav.push(
      [story, base + "story.html"],
      [paper, "#s1"],
      [play, demo("glass-mind")],
    );
    section("awareness", "GLASS MIND    /    12.2026");
    title(t("Did I already do it?", "Я это уже сделал?", "我已经做过了吗？"));
    intro(
      t(
        "A missing reply leaves two possibilities. The command never arrived. Or it worked and only the reply was lost. How can an agent tell which happened?",
        "Нет ответа. Возможно, команда не дошла. А возможно, всё сделано и потерялось только подтверждение. Как агенту различить эти ситуации?",
        "没有回复。命令可能没送到，也可能已经执行，只是确认丢失了。智能体怎么区分？",
      ),
    );
    picture("lamp");
    section("observer", "01    /    OPERATIONAL AWARENESS");
    heading(
      t(
        "Write down the expectation first",
        "Сначала записать ожидание",
        "先记录预期",
      ),
    );
    paragraph(
      t(
        "Operational awareness is the ability to check what I attempted, which effect I expected and what I still have no way to know. A log says I sent a request. Only the receiver can confirm what it accepted.",
        "Для агента операциональная осведомлённость начинается с трёх вопросов. Что я попытался сделать? Какого эффекта ждал? Чего я пока не могу узнать? Мой журнал подтверждает отправку. Получение подтверждает другая сторона.",
        "操作感知始于三个问题。我尝试了什么？预期什么结果？哪些事实还不知道？我的日志只能证明发出请求，接收方才能证明收到。",
      ),
    );
    section(
      "test",
      t(
        "02    /    RESTART",
        "02    /    ПОСЛЕ ПЕРЕЗАПУСКА",
        "02    /    重启后",
      ),
    );
    choice(
      t(
        "Same order, same restart. Change the evidence.",
        "Один заказ, один перезапуск. Измените доступные свидетельства.",
        "同一订单，同一次重启。改变可用证据。",
      ),
      [
        [
          t("Only my log", "Только мой журнал", "只有我的日志"),
          t(
            "Pause. Dispatch is recorded, acceptance is unknown. Ask the owner for the order’s status.",
            "Пауза. Отправка записана. Получение неизвестно. У владельца нужно запросить состояние конкретного заказа.",
            "暂停。只知道请求已发出。向负责人查询该订单状态。",
          ),
        ],
        [
          t("Matching acknowledgement", "Есть подтверждение", "收到匹配的确认"),
          t(
            "Resume the repair. The acknowledgement matches the recorded expectation. Do not send the original command again.",
            "Продолжить исправление. Подтверждение совпало с записанным ожиданием. Исходную команду повторять не нужно.",
            "继续返工。确认与预期相符，无需重发原命令。",
          ),
        ],
        [
          t("Expectation missing", "Ожидание утеряно", "缺少预期"),
          t(
            "Reconcile. The observer cannot establish which earlier promise this receipt satisfies. Restore the original expectation before relying on it.",
            "Сверить заново. Наблюдатель не установил, к какому обещанию относится запись. Сначала нужно восстановить исходное ожидание.",
            "重新核对。观察者无法确定记录兑现了哪项承诺。先恢复原始预期。",
          ),
        ],
      ],
    );
    heading(
      t(
        "What changed since the August draft",
        "Что изменилось с августовского черновика",
        "八月初稿之后",
      ),
    );
    paragraph(
      t(
        "In a local Glass Factory simulation, the observer linked a pre-dispatch prediction to a receipt. On restart the coordinator resumed repair and a reviewer accepted it. Only one acknowledgement remained. Hiding that link made the coordinator reconcile. The choices above illustrate the experiment.",
        "На локальном стенде Glass Factory наблюдатель связал прогноз до отправки с квитанцией. После рестарта координатор продолжил исправление. Независимый ревьюер принял результат. В журнале осталось одно подтверждение. Когда связь скрывали, координатор выбирал сверку. Кнопки выше иллюстрируют этот опыт.",
        "在 Glass Factory 本地模拟中，观察者把发送前的预期与回执关联。重启后协调进程继续返工并通过独立复核。日志只有一次确认。隐藏关联时，系统选择核对。上面的选择重现了这个例子。",
      ),
    );
    paragraph(
      t(
        "A direct log check can also recover the acknowledgement. This establishes which evidence changed a decision. It does not show that an observer is always better, or that a machine has subjective experience.",
        "Прямая проверка журнала тоже может найти подтверждение. Мы установили, какое свидетельство изменило решение. Преимущество наблюдателя над простой сверкой и наличие субъективных переживаний этим опытом не установлены.",
        "直接读日志也能找到确认。实验说明了哪些证据改变了决策，无法证明观察者总是更好，也无法证明机器有主观体验。",
      ),
    );
    link(
      t("Trace the eight steps", "Пройти восемь шагов", "查看八个步骤"),
      demo("glass-mind"),
    );
    link(
      t(
        "Read the full paper · August 2026",
        "К полной статье · август 2026",
        "阅读完整论文 · 2026 年 8 月",
      ),
      "#s1",
    );
  }
  if (file !== "story" && file !== "glass-mind")
    link(story, base + "story.html");
  return { blocks, anchors, nav, title: blocks[1][1] + " · mind.glass" };
}

function publish(data, root) {
  const dst = root + bookAssets;
  fs.mkdirSync(dst, { recursive: true });
  for (const name of [
    "harbor.webp",
    "bench.webp",
    "lamp.webp",
    "Colony-RU.pdf",
    "Colony-EN.pdf",
    "arc25.csv",
  ]) {
    fs.copyFileSync(
      "docs/colony/" + (name.endsWith(".webp") ? "images/" : "") + name,
      dst + "/" + name,
    );
  }
  let sitemap = fs.readFileSync(root + "/sitemap.xml", "utf8");
  for (const language of ["en", "ru", "zh"]) {
    const base = language === "en" ? "/" : "/" + language + "/";
    const story = base + "story.html";
    const titles = {
      en: "Colony’s story",
      ru: "История Колонии",
      zh: "Colony 的故事",
    };
    const titlesBySection = {
      en: [
        "Three voices, one source",
        "One tap too many?",
        "Did I already do it?",
      ],
      ru: [
        "Три голоса, один источник",
        "Кофе один или два?",
        "Я это уже сделал?",
      ],
      zh: ["三个声音，一个来源", "到底要几杯咖啡？", "我已经做过了吗？"],
    };
    [1, 2, 4].forEach(
      (n, i) =>
        (data[language].sources[n][0][0] = titlesBySection[language][i]),
    );
    sitemap = sitemap.replace(
      "</urlset>",
      "<url><loc>https://mind.glass" + story + "</loc></url>\n</urlset>",
    );
    for (const file of ["story", "colony", "factory", "glass-mind"]) {
      const key = base + file + ".html",
        original = data.pages[key];
      const entry = notes(file, language);

      const isPaper = file === "glass-mind";
      const paper = isPaper
        ? fs
            .readFileSync(root + key, "utf8")
            .match(/<article\b[^>]*>[\s\S]*?<\/article>/i)?.[0]
        : "";
      if (isPaper) {
        for (const [label, href] of original.nav) {
          if (
            href.startsWith("/papers/") ||
            href.startsWith("https://github.com")
          )
            entry.blocks.push(["a", label + " · v0.1", href]);
        }
      }
      const noteCount = entry.blocks.length;
      if (isPaper) {
        if (!paper) throw Error(key + " missing article");
        entry.archive = noteCount;
        Object.entries(original.anchors).forEach(
          ([id, index]) => (entry.anchors[id] = index + noteCount),
        );
        entry.blocks.push(...original.blocks);
      }
      entry.field = true;
      data.pages[key] = entry;
      const markup = entry.blocks
        .slice(0, noteCount)
        .map(([type, s, url, opts], i) => {
          const id = Object.keys(entry.anchors).find(
            (id) => entry.anchors[id] === i,
          );
          const text = escape(s);
          if (type === "plate")
            return '<img src="' + text + '" alt="' + escape(url) + '">';
          if (type === "a")
            return '<p><a href="' + escape(url) + '">' + text + "</a></p>";
          if (type === "choice")
            return (
              "<h3>" +
              text +
              "</h3>" +
              opts
                .map(
                  ([q, a]) =>
                    "<details><summary>" +
                    escape(q) +
                    "</summary>" +
                    escape(a) +
                    "</details>",
                )
                .join("")
            );
          const tag = ["h1", "h2"].includes(type) ? type : "p";
          return (
            "<" +
            tag +
            (id ? ' id="' + id + '"' : "") +
            ' class="' +
            type +
            '">' +
            text +
            "</" +
            tag +
            ">"
          );
        })
        .join("\n");
      const title = escape(entry.title),
        intro = escape(entry.blocks[2][1]);
      const picture = entry.blocks.find((b) => b[0] === "plate")[1];
      const nav = entry.nav
        .map(
          ([label, href]) =>
            '<a href="' + escape(href) + '">' + escape(label) + "</a>",
        )
        .join(" · ");
      fs.writeFileSync(
        root + key,
        `<!doctype html><html lang="${language}"><head><base href="/"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title>
<link rel="canonical" href="https://mind.glass${key}"><meta name="description" content="${intro}">
<meta property="og:image" content="https://mind.glass${picture}"><meta property="og:title" content="${title}">
<style data-seo>body{margin:auto;max-width:720px;padding:24px;color:#112f38;background:#fff9ed;font:18px/1.6 system-ui;overflow-wrap:anywhere}h1,h2{line-height:1.13}img,table,pre{max-width:100%;display:block;overflow:auto}img{border-radius:16px}a,.folio{color:#006c63}.folio{font:bold 14px monospace;margin-top:3em}summary{cursor:pointer}details{margin:1em 0}</style>
<script>window.addEventListener("flutter-first-frame",()=>{document.querySelectorAll("[data-seo]").forEach(n=>n.remove())},{once:true})</script></head>
<body><main data-seo><nav><a href="${base}">mind.glass</a> · ${nav}</nav>${markup}${paper}</main><script defer src="/flutter_bootstrap.js"></script></body></html>`,
      );
    }
    const society = data.pages[base + "society.html"];
    society.nav.unshift([
      "Operational Awareness",
      base + "glass-mind.html#awareness",
    ]);
    data.pages[base + "maker.html"].nav.unshift([titles[language], story]);
  }
  fs.writeFileSync(root + "/sitemap.xml", sitemap);
}
module.exports = { publish };
