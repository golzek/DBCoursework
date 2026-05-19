let db = null;

const SQL_SCHEMA = `
CREATE TABLE IF NOT EXISTS kafedry (
    id      INTEGER PRIMARY KEY AUTOINCREMENT,
    nazva   TEXT NOT NULL,
    kod     TEXT NOT NULL UNIQUE,
    zavid   TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS specialnosti (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    kod            TEXT NOT NULL,
    nazva          TEXT NOT NULL,
    kafedra_id     INTEGER NOT NULL,
    osvitni_riven  TEXT NOT NULL,
    FOREIGN KEY (kafedra_id) REFERENCES kafedry(id)
);

CREATE TABLE IF NOT EXISTS grupy (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    nazva          TEXT NOT NULL UNIQUE,
    kurs           INTEGER NOT NULL,
    specialnist_id INTEGER NOT NULL,
    starosta       TEXT,
    FOREIGN KEY (specialnist_id) REFERENCES specialnosti(id)
);

CREATE TABLE IF NOT EXISTS studenty (
    id                INTEGER PRIMARY KEY AUTOINCREMENT,
    prizvishche       TEXT NOT NULL,
    imya              TEXT NOT NULL,
    po_batkovi        TEXT,
    data_narodzhennya DATE,
    statt             TEXT,
    email             TEXT UNIQUE,
    telefon           TEXT,
    adresa            TEXT,
    grupa_id          INTEGER NOT NULL,
    status            TEXT NOT NULL DEFAULT 'Навчається',
    data_vstuplenniya DATE NOT NULL,
    FOREIGN KEY (grupa_id) REFERENCES grupy(id)
);

CREATE TABLE IF NOT EXISTS vykladachi (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    prizvishche    TEXT NOT NULL,
    imya           TEXT NOT NULL,
    po_batkovi     TEXT,
    kafedra_id     INTEGER NOT NULL,
    posada         TEXT NOT NULL,
    naukovyi_stupin TEXT,
    email          TEXT UNIQUE,
    FOREIGN KEY (kafedra_id) REFERENCES kafedry(id)
);

CREATE TABLE IF NOT EXISTS dystsypliny (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    nazva          TEXT NOT NULL,
    kod            TEXT NOT NULL UNIQUE,
    kafedra_id     INTEGER NOT NULL,
    kredyty        REAL NOT NULL DEFAULT 3,
    forma_kontrolyu TEXT NOT NULL,
    FOREIGN KEY (kafedra_id) REFERENCES kafedry(id)
);

CREATE TABLE IF NOT EXISTS navchalnyi_plan (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    grupa_id        INTEGER NOT NULL,
    dystsyplina_id  INTEGER NOT NULL,
    vykladach_id    INTEGER NOT NULL,
    semestr         INTEGER NOT NULL,
    navchalny_rik   TEXT NOT NULL,
    FOREIGN KEY (grupa_id)       REFERENCES grupy(id),
    FOREIGN KEY (dystsyplina_id) REFERENCES dystsypliny(id),
    FOREIGN KEY (vykladach_id)   REFERENCES vykladachi(id)
);

CREATE TABLE IF NOT EXISTS otsinky (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id    INTEGER NOT NULL,
    navch_plan_id INTEGER NOT NULL,
    otsin_nats    INTEGER,
    otsin_5       INTEGER,
    otsin_liter   TEXT,
    data_zdachi   DATE,
    sproba        INTEGER NOT NULL DEFAULT 1,
    FOREIGN KEY (student_id)    REFERENCES studenty(id),
    FOREIGN KEY (navch_plan_id) REFERENCES navchalnyi_plan(id)
);
`;

const SQL_DATA = `
INSERT OR IGNORE INTO kafedry (nazva, kod, zavid) VALUES
    ('Інженерія програмного забезпечення', 'ІПЗ', 'проф. Вакалюк Т.А.'),
    ('Комп''ютерна інженерія',             'КІ',  'доц. Мороз І.В.'),
    ('Математика та фізика',               'МФ',  'проф. Сидоренко В.П.');

INSERT OR IGNORE INTO specialnosti (kod, nazva, kafedra_id, osvitni_riven) VALUES
    ('121',  'Інженерія програмного забезпечення', 1, 'Бакалавр'),
    ('123',  'Комп''ютерна інженерія',             2, 'Бакалавр'),
    ('121м', 'Інженерія програмного забезпечення', 1, 'Магістр');

INSERT OR IGNORE INTO grupy (nazva, kurs, specialnist_id, starosta) VALUES
    ('ВТ-22-1', 2, 1, 'Іваненко Олег'),
    ('ВТ-22-2', 2, 1, 'Петренко Марія'),
    ('КІ-23-1', 1, 2, 'Коваленко Дмитро'),
    ('ВТ-21-1', 3, 1, 'Мельник Анна');

INSERT OR IGNORE INTO studenty (prizvishche, imya, po_batkovi, data_narodzhennya, statt, email, telefon, grupa_id, status, data_vstuplenniya) VALUES
    ('Головня',    'Євген',  'Миколайович', '2003-05-15', 'Чоловіча', 'holovnia@student.ztu.edu.ua',    '+380671234567', 1, 'Навчається',    '2022-09-01'),
    ('Іваненко',   'Олег',   'Петрович',    '2003-03-22', 'Чоловіча', 'ivanenko@student.ztu.edu.ua',    '+380672345678', 1, 'Навчається',    '2022-09-01'),
    ('Петренко',   'Марія',  'Олексіївна',  '2003-07-10', 'Жіноча',   'petrenko@student.ztu.edu.ua',    '+380673456789', 2, 'Навчається',    '2022-09-01'),
    ('Коваль',     'Дарина', 'Вікторівна',  '2004-01-30', 'Жіноча',   'koval@student.ztu.edu.ua',       NULL,            1, 'Навчається',    '2022-09-01'),
    ('Сидоренко',  'Максим', 'Андрійович',  '2003-11-05', 'Чоловіча', 'sydorenko@student.ztu.edu.ua',   '+380675678901', 1, 'Академвідпустка','2022-09-01'),
    ('Мельник',    'Анна',   'Сергіївна',   '2002-08-14', 'Жіноча',   'melnyk@student.ztu.edu.ua',      '+380676789012', 4, 'Навчається',    '2021-09-01'),
    ('Бондаренко', 'Ігор',   'Михайлович',  '2002-12-25', 'Чоловіча', 'bondarenko@student.ztu.edu.ua',  '+380677890123', 4, 'Навчається',    '2021-09-01'),
    ('Кравченко',  'Олена',  'Іванівна',    '2004-04-18', 'Жіноча',   'kravchenko@student.ztu.edu.ua',  NULL,            3, 'Навчається',    '2023-09-01'),
    ('Ткаченко',   'Василь', 'Олегович',    '2003-09-02', 'Чоловіча', 'tkachenko@student.ztu.edu.ua',   '+380679012345', 2, 'Навчається',    '2022-09-01'),
    ('Шевченко',   'Юлія',   'Романівна',   '2003-06-20', 'Жіноча',   'shevchenko@student.ztu.edu.ua',  '+380670123456', 1, 'Навчається',    '2022-09-01');

INSERT OR IGNORE INTO vykladachi (prizvishche, imya, po_batkovi, kafedra_id, posada, naukovyi_stupin, email) VALUES
    ('Чижмотря', 'Олег',    'Васильович',   1, 'Старший викладач', NULL,     'chyzhmotria@ztu.edu.ua'),
    ('Сугоняк',  'Інна',    'Іванівна',     1, 'Доцент',           'к.т.н.', 'suioniak@ztu.edu.ua'),
    ('Кравченко','Світлана','Миколаївна',   1, 'Доцент',           'к.т.н.', 's.kravchenko@ztu.edu.ua'),
    ('Вакалюк',  'Тетяна',  'Анатоліївна',  1, 'Профе сор',        'д.п.н.', 'vakaliuk@ztu.edu.ua'),
    ('Сидоренко','Василь',  'Петрович',     3, 'Доцент',           'к.ф.-м.н.','v.sydorenko@ztu.edu.ua');

INSERT OR IGNORE INTO dystsypliny (nazva, kod, kafedra_id, kredyty, forma_kontrolyu) VALUES
    ('Бази даних',                           'BD-01',  1, 4, 'Іспит'),
    ('Алгоритми та структури даних',         'ASD-01', 1, 4, 'Іспит'),
    ('Веб-технології',                       'WT-01',  1, 3, 'Залік'),
    ('Математичний аналіз',                  'MA-01',  3, 5, 'Іспит'),
    ('Дискретна математика',                 'DM-01',  3, 4, 'Іспит'),
    ('Об''єктно-орієнтоване програмування',  'OOP-01', 1, 4, 'Іспит');

INSERT OR IGNORE INTO navchalnyi_plan (grupa_id, dystsyplina_id, vykladach_id, semestr, navchalny_rik) VALUES
    (1, 1, 1, 3, '2023-2024'),
    (1, 2, 2, 3, '2023-2024'),
    (1, 3, 3, 4, '2023-2024'),
    (1, 4, 5, 1, '2022-2023'),
    (2, 1, 1, 3, '2023-2024'),
    (4, 1, 1, 5, '2023-2024'),
    (4, 6, 2, 5, '2023-2024');

INSERT OR IGNORE INTO otsinky (student_id, navch_plan_id, otsin_nats, otsin_5, otsin_liter, data_zdachi, sproba) VALUES
    (1,  1, 85, 4, 'B',  '2024-01-15', 1),
    (1,  2, 92, 5, 'A',  '2024-01-18', 1),
    (2,  1, 74, 4, 'C',  '2024-01-15', 1),
    (2,  2, 60, 3, 'E',  '2024-01-18', 2),
    (4,  1, 95, 5, 'A',  '2024-01-15', 1),
    (10, 1, 78, 4, 'C',  '2024-01-15', 1),
    (6,  6, 88, 4, 'B',  '2024-01-20', 1),
    (7,  7, 55, 2, 'FX', '2024-01-22', 1);
`;

async function initDB() {
    const SQL = await initSqlJs({
        locateFile: f => `https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.2/${f}`
    });
    db = new SQL.Database();
    db.run(SQL_SCHEMA);
    db.run(SQL_DATA);

    renderDashboard();
    renderStudents();
    renderGroups();
    renderGrades();
    renderDisciplines();
    renderTeachers();
}


function query(sql, params = []) {
    try {
        const res = db.exec(sql, params);
        if (!res.length) return [];
        return res[0].values.map(row => {
            const obj = {};
            res[0].columns.forEach((c, i) => obj[c] = row[i]);
            return obj;
        });
    } catch (e) {
        return { error: e.message };
    }
}

function exec(sql, params = []) {
    try {
        db.run(sql, params);
        return true;
    } catch (e) {
        toast(e.message, 'error');
        return false;
    }
}