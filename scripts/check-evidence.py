"""Replay guide examples and compare the Research chart with published ballots."""
import csv
import html
import json
from pathlib import Path
import re
import subprocess
import sys
import tempfile

site = Path(__file__).resolve().parents[1]
soda = Path(sys.argv[1]).resolve()
study = soda / 'docs/research/standard-2.3'


def run(php, configuration=None):
    with tempfile.TemporaryDirectory() as folder:
        root = Path(folder)
        (root / 'src').mkdir()
        example = root / 'src/Example.php'
        example.write_text(php)
        if configuration:
            (root / 'soda.php').write_text(configuration)
        result = subprocess.run([
            'php', soda / 'soda', 'quality', '--report-type=json', '--report-file=result.json',
            *([] if configuration else ['src/'])
        ], cwd=root, capture_output=True, text=True)
        assert (root / 'result.json').exists(), result.stdout + result.stderr
        report = json.loads((root / 'result.json').read_text())
        assert result.returncode == int(not report['passed'])
        for violation in report['violations']:
            assert Path(violation['file']).resolve() == example.resolve()
            violation['file'] = 'src/Example.php'
        return report


def snippet(page, name):
    return html.unescape(re.search(r'<code id="' + name + r'">(.*?)</code>', page, re.S).group(1))


agents = (site / 'ai-agents.html').read_text()
draft, revision, immediate, queued = re.findall(r'<pre><code>(.*?)</code>', html.unescape(agents), re.S)
assert run(draft) == json.loads(snippet(agents, 'report'))
assert queued in revision

# Both revisions pass Soda. Only the queued version satisfies the delivery test.
delivery_probe = """
final class Receipt {}
final class Message {
    public int $queued = 0;
    public int $sent = 0;
    public function enqueue(): Receipt { $this->queued++; return new Receipt; }
    public function send(): Receipt { $this->sent++; return new Receipt; }
}
$message = new Message;
notify($message);
echo json_encode([$message->queued, $message->sent]);
"""
for statement, expected in [(immediate, [0, 1]), (queued, [1, 0])]:
    example = revision.replace(queued, statement)
    assert run(example)['passed']
    observed = subprocess.check_output(['php'], input=example + delivery_probe, text=True)
    assert json.loads(observed) == expected

duplicates = (site / 'duplication.html').read_text()
config = snippet(duplicates, 'duplicate-config')
prices = "<?php\nfinal class Prices {\n" + snippet(duplicates, 'invoice') + '\n' + snippet(duplicates, 'receipt') + '\n}'
filters = snippet(duplicates, 'duplicate-filters')
filtered = run(prices, config.replace('new DuplicateMethods()', filters))
assert any(v['rule'] == 'duplicate_methods' for v in filtered['violations'])
docs = (soda / 'docs/rules/duplicate_methods.md').read_text()
membership = '<?php\n' + re.search(r'(final class Membership.*?\n})', docs, re.S).group(1)
for example, settings, score in [
    (membership, '', 92),
    (membership, 'similarity: 93', None),
    (prices, '', 100),
    (prices.replace(') {', ')\n    {', 1), '', 100),
    (prices.replace('===', '!==', 1), '', None),
    (prices, "ignore: ['Prices']", None),
]:
    report = run(example, config.replace('new DuplicateMethods()', f'new DuplicateMethods({settings})'))
    matches = [v for v in report['violations'] if v['rule'] == 'duplicate_methods']
    assert len(matches) == int(score is not None), (settings, matches)
    if score:
        assert f'{score}%' in matches[0]['message']

def rules(source):
    return {v['rule'] for v in run('<?php\n' + source)['violations']}


shipping = (site / 'business-logic.html').read_text()
cart = 'final class Cart { public int $subtotal; public bool $oversized; ' + snippet(shipping, 'policy') + ' }'
for decision, repeated in [(snippet(shipping, 'decision'), True), ('return $cart->shipsFree();', False)]:
    callers = ''.join(f'\nfunction {name}(Cart $cart): bool {{ {decision} }}' for name in ['banner', 'checkout', 'estimate'])
    assert ('repeated_foreign_state_decision' in rules(cart + callers)) == repeated

# Evaluate every cell in the shipping example with the displayed Cart method.
rows = re.findall(r'<tr><th scope="row">\$(\d+)</th><td>(\w+)</td><td>(\w+)</td>', shipping)
assert [int(row[0]) for row in rows] == [60, 75, 90]
probe = """
$cart = new Cart;
foreach (json_decode($argv[1]) as $subtotal) {
    $cart->subtotal = $subtotal;
    foreach ([false, true] as $oversized) {
        $cart->oversized = $oversized;
        echo $cart->shipsFree() ? "Free\\n" : "Paid\\n";
    }
}
"""
subtotals = json.dumps([int(row[0]) for row in rows])
actual = subprocess.check_output(['php', '-r', cart + probe, subtotals], text=True)
assert actual.splitlines() == [charge for _, *charges in rows for charge in charges]

wrapper = snippet((site / 'simplicity.html').read_text(), 'wrapper')
assert 'no_trivial_delegating_classes' in rules(wrapper)
export = snippet((site / 'readability.html').read_text(), 'export')
assert 'no_mode_parameters' in rules('final class Report { ' + export + ' }')

research = (site / 'research.html').read_text()
with (study / 'messages.csv').open() as source:
    votes = list(csv.DictReader(source))
with (study / 'symfony.csv').open() as source:
    packages = list(csv.DictReader(source))
assert len(packages) == 46 and sum(int(p['file_count']) for p in packages) == 3018


def majority(row, column, value):
    return sum(row[column + '_' + reviewer] == value for reviewer in 'abc') >= 2


scores = []
for rule in [None, 'no_mode_parameters', 'duplicate_methods', 'no_reflection']:
    sample = [v for v in votes if not rule or v['rule'] == rule]
    for version in ['2.2', '2.3']:
        useful = sum(majority(v, version, 'useful') for v in sample)
        scores.append(f'{useful} / {len(sample)}')
assert scores == re.findall(r'<b>(\d+ / \d+)</b>', research)
assert [sum(majority(v, 'preference', version) for v in votes) for version in ['2.3', '2.2']] == [68, 6]
print('PASS shipping, downloads, export, agent reports, six duplication scenarios and Symfony review results')
