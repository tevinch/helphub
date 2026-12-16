<?php
declare(strict_types=1);

// Run against a clean checkout of FreshRSS 1.31.0.
require $argv[1] . '/tests/bootstrap.php';
FreshRSS_Context::initSystem();
FreshRSS_Context::setUserConf(clone FreshRSS_UserConfiguration::default());
date_default_timezone_set('Europe/Paris');
Minz_Request::_controllerName('index');
Minz_Request::_actionName('normal');

function check(bool $ok, string $what): void {
    if (!$ok) {
        throw new RuntimeException($what);
    }
}

final class DayPreview {
    public FreshRSS_Entry $entry;
    public function render(): string {
        ob_start();
        include __DIR__ . '/through-day.phtml';
        return trim((string) ob_get_clean());
    }
}

$view = new DayPreview();
$view->entry = new FreshRSS_Entry(5, pubdate: strtotime('2026-08-01'));
$view->entry->_dateAdded(strtotime('2026-10-25 23:59:59'));
FreshRSS_Context::$sort = 'id';
FreshRSS_Context::$order = 'ASC';
$db = new PDO('sqlite::memory:');
$db->exec('CREATE TABLE entries (id INTEGER, title TEXT)');
$add = $db->prepare('INSERT INTO entries VALUES (?,?)');
foreach ([
    ['2026-10-24 12:00', 'red'],
    ['2026-10-25 00:00', 'blue'],
    ['2026-10-25 12:00', 'green'],
    ['2026-10-25 23:59:59', 'red'],
    ['2026-10-26 00:00', 'blue'],
] as [$time, $title]) {
    $add->execute([strtotime($time) . '000000', $title]);
}

foreach ([
    '' => ['red', 'blue', 'green', 'red'],
    'intitle:red OR intitle:blue' => ['red', 'blue', 'red'],
    'date:2026-10-25/ intitle:red' => ['red', 'red'],
] as $search => $expected) {
    $params = ['get' => 'f_5', 'sort' => 'id', 'order' => 'ASC', 'state' => '2'];
    Minz_Request::_params($params + ['search' => $search]);
    FreshRSS_Context::$search = new FreshRSS_BooleanSearch($search);
    $original = FreshRSS_index_Controller::transitionLink($view->entry);
    $html = $view->render();
    check($html === $view->render(), 'Inconsistent rendering');
    check($original === FreshRSS_index_Controller::transitionLink($view->entry), 'Day link changed');
    check(preg_match('/href="([^"]+)"/', $html, $match) === 1, 'Missing link');
    parse_str(parse_url(html_entity_decode($match[1]), PHP_URL_QUERY), $query);
    check(!array_diff_assoc($params, $query) && $query['a'] === 'normal', 'Lost view options');
    check(str_contains($query['search'], 'date:/2026-10-25'), 'Wrong end date');
    [$values, $sql] = FreshRSS_EntryDAO::sqlBooleanSearch('e.', new FreshRSS_BooleanSearch($query['search']));
    $statement = $db->prepare('SELECT title FROM entries e WHERE ' . $sql . ' ORDER BY id');
    $statement->execute($values);
    check($statement->fetchAll(PDO::FETCH_COLUMN) === $expected, $query['search']);
    echo $html, PHP_EOL;
}

foreach ([['id', 'DESC'], ['date', 'ASC'], ['lastUserModified', 'ASC'], ['f.name', 'ASC']] as [$sort, $order]) {
    FreshRSS_Context::$sort = $sort;
    FreshRSS_Context::$order = $order;
    check($view->render() === '', 'Unexpected shortcut');
}
check(!$view->entry->isRead(), 'Read state changed');
echo "Checks passed\n";
