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
roster = snippet(duplicates, 'roster')
first, second = roster.split('public function hasTeam')
renamed = first + 'public function includesUser' + second.replace('team_id', 'user_id')
filters = snippet(duplicates, 'duplicate-filters')
filtered = run(roster, config.replace('new DuplicateMethods()', filters))
assert any(v['rule'] == 'duplicate_methods' for v in filtered['violations'])
for example, settings, score in [
    (roster, '', 92),
    (renamed, '', 100),
    (renamed.replace('isNotEmpty()) {', 'isNotEmpty())\n            {', 1), '', 100),
    (renamed.replace('if ($group', 'if (! $group'), '', None),
    (roster, 'similarity: 93', None),
    (renamed, "ignore: ['Roster']", None),
]:
    report = run(example, config.replace('new DuplicateMethods()', f'new DuplicateMethods({settings})'))
    matches = [v for v in report['violations'] if v['rule'] == 'duplicate_methods']
    assert len(matches) == int(score is not None), (settings, matches)
    if score:
        assert f'{score}%' in matches[0]['message']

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
print('PASS agent reports, six duplication scenarios and Symfony review results')
