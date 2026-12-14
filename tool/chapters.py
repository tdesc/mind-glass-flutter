import json
from html import escape
from pathlib import Path
root = Path(__file__).resolve().parents[1]
sections=json.loads((root/'assets/sections.json').read_text())
chapters={
'factory.html':(2,'The duplicate order',[
('The brief','A customer asks Nova for a single build. Two clicks arrive with the same order ID. The team records one acceptance test before choosing who will implement it. Count the launches, even if the customer receives more than one reply.'),
('The handoff','A builder handles the request. An independent reviewer repeats the double click and inspects the order log. With one recorded launch, the duplicate check passes. The reviewer still needs the build result before reporting completion.'),
('A missing reply','What if the connection closed after the click? Open Glass Mind and follow the same example through eight decisions. This is a teaching scenario. No factory order is sent.')]),
'society.html':(1,'How a team reaches a decision',[
('Colony','A sponsor gives the team a goal and keeps the final decision. Specialists work within a defined scope. The work leaves records that another participant can inspect.'),
('MoME','The Mixture of Mentat Experts chooses a specialist for a particular request. For example, a reviewer can check a change independently of its author. Recording who was chosen lets the team revisit that choice later.'),
('Society Protocol','Steward checks the proposed exchange. A delivered message and an accepted task are two different events. Keep the delivery record, then wait for the recipient’s answer before promising a review.')]),
'threshold.html':(1,'At the edge of the city',[
('A scarce resource','Imagine a city where every claim costs a drop of water. Its inhabitants save their strongest words for things they can show. A receipt becomes the smallest useful proof that something happened.'),
('A path into the city','Enter with one question. Ask who observed the event, who interpreted it and who can act. Follow their records in sequence and mark the first step you cannot verify.'),
('Many voices','Two specialists might still disagree. A useful account preserves the disagreement and names the observation that could settle it.')]),
'arc-agi-3.html':(2,'One move in an unfamiliar world',[
('Observe','Record the visible grid, objects and relationships before touching the controls.'),
('Hypothesize','A red square moved. Did colour matter, or was it the square on the left? Both fit the first observation.'),
('Motor gate','Choose one permitted move that separates the two ideas. If the scene gives you no such move, keep both explanations open.'),
('Afterstate','Compare the next frame with both predictions. A mismatch tells you which rule to question.'),
('Replay','Keep the starting frame, action, result and unresolved alternatives together so another researcher can replay the decision.'),
('Transfer','Try the surviving rule on another arrangement. Preserve its limits. This example illustrates a method and makes no benchmark claim.')]),
'dota-copilot.html':(3,'Габи · один момент матча',[
('Вопрос игрока','«Мы проиграли драку, потому что я пришёл поздно?» Начни с одного эпизода и запиши свою версию до просмотра повтора.'),
('Проверка','Найди момент первого контакта, своё появление в зоне боя и первую потерю союзника. Если ты уже был рядом, проверь позицию и видимость. Само присутствие ещё не объясняет исход.'),
('Следующий матч','Выбери одно наблюдаемое изменение. Например, перед выходом к цели проверь, видишь ли ближайшего союзника. Вернись к следующему повтору и сравни два эпизода. Это учебный пример, данные матча не загружаются.')]),
'maker.html':(5,'Valentin Kalinin',[
('Neocortex · What should an agent remember?', 'I’m Valentin Kalinin. My background in CAD and logic design taught me to trace a signal all the way back to its source. I use that habit to study memory. When an agent recognises a situation, I want to know which earlier observation it used and how its choice would change without that memory.'),
('NS-IR · From an observation to a rule', 'Suppose a build request times out. The agent remembers a similar delay. I use NS-IR to explore how a learned association can meet an explicit rule, such as “one launch per order”. The order ID lets the agent check whether the remembered case actually applies.'),
('World model · Predict two possible outcomes', 'The server might have started the job before the connection dropped. Or the request might never have arrived. A world model should predict what the log would show in each case. Looking up the order separates those possibilities without risking a duplicate.'),
('Self-awareness · What did I cause?', 'Did the agent send the request, or only plan to send it? I want it to keep its own action separate from the event it observes. I call this operational self-awareness. It describes a testable ability to track predictions, actions and errors. It leaves the question of consciousness open.'),
('My test', 'Give the agent the same timeout twice. In one run, the log contains its order. In the other, the log is empty. Can it explain why it waits in one case and investigates the missing request in the other? That is the kind of experiment I want a reader to be able to repeat.')])}
for path,(i,title,parts) in chapters.items():
    s=sections[i]
    lang='ru' if i==3 else 'en'
    url='https://mind.glass/'+('' if i==5 else path)
    source='' if path in ('factory.html','maker.html') else f'<a href="{url}">{"Оригинал" if i==3 else "Original publication"}</a>'
    if i==5: source='<a href="frontiers.html">Frontiers</a><a href="index.html#maker">About me</a>'
    body=''.join(f'<h2>{escape(h)}</h2><p>{escape(p)}</p>' for h,p in parts)
    (root/'web'/path).write_text(f'''<!doctype html><html lang="{lang}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{title} · mind.glass</title><link rel="stylesheet" href="reading.css">
<header style="background:{s['background']}"><a href="index.html#{s['id']}">mind.glass</a>{source}</header><main><small>{"Учебный пример" if i==3 else "Illustration" if path=='factory.html' else "Research notes" if i==5 else "Field notes · abridged"}</small><h1>{title}</h1>{body}
<a href="index.html#{s['id']}">{s['title']}</a> · <a href="glass-mind.html">Glass Mind</a></main></html>''')
