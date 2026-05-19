function renderDashboard() {
    const total      = query('SELECT COUNT(*) as c FROM studenty')[0].c;
    const active     = query("SELECT COUNT(*) as c FROM studenty WHERE status='Навчається'")[0].c;
    const groups     = query('SELECT COUNT(*) as c FROM grupy')[0].c;
    const disciplines = query('SELECT COUNT(*) as c FROM dystsypliny')[0].c;
    const grades     = query('SELECT COUNT(*) as c FROM otsinky')[0].c;
    const avgGrade   = query('SELECT ROUND(AVG(otsin_nats),1) as avg FROM otsinky')[0].avg || 0;

    document.getElementById('stats-grid').innerHTML = `
        <div class="stat-card"><div class="icon">🎓</div><div class="value">${total}</div><div class="label">Всього студентів</div></div>
        <div class="stat-card"><div class="icon">✅</div><div class="value">${active}</div><div class="label">Навчаються</div></div>
        <div class="stat-card"><div class="icon">👥</div><div class="value">${groups}</div><div class="label">Академічних груп</div></div>
        <div class="stat-card"><div class="icon">📚</div><div class="value">${disciplines}</div><div class="label">Дисциплін</div></div>
        <div class="stat-card"><div class="icon">📝</div><div class="value">${grades}</div><div class="label">Записів про оцінки</div></div>
        <div class="stat-card"><div class="icon">⭐</div><div class="value">${avgGrade}</div><div class="label">Середній бал</div></div>
    `;

    const statuses = query('SELECT status, COUNT(*) as c FROM studenty GROUP BY status ORDER BY c DESC');
    const maxS = Math.max(...statuses.map(s => s.c), 1);
    document.getElementById('status-chart').innerHTML = statuses.map(s => `
        <div class="bar-row">
            <div class="bar-label">${s.status.substring(0, 9)}</div>
            <div class="bar-track">
                <div class="bar-fill" style="width:${(s.c / maxS * 100)}%">${s.c}</div>
            </div>
        </div>`).join('');

    const gradeColors = { A:'#10b981', B:'#3b82f6', C:'#06b6d4', D:'#f59e0b', E:'#f59e0b', FX:'#ef4444', F:'#ef4444' };
    const grades2 = query(`
        SELECT otsin_liter as l, COUNT(*) as c
        FROM otsinky
        WHERE otsin_liter IS NOT NULL
        GROUP BY otsin_liter
        ORDER BY CASE otsin_liter
            WHEN 'A'  THEN 1 WHEN 'B' THEN 2 WHEN 'C' THEN 3
            WHEN 'D'  THEN 4 WHEN 'E' THEN 5 WHEN 'FX' THEN 6 WHEN 'F' THEN 7
        END
    `);
    const maxG = Math.max(...grades2.map(g => g.c), 1);
    document.getElementById('grade-chart').innerHTML = grades2.map(g => `
        <div class="bar-row">
            <div class="bar-label">${g.l}</div>
            <div class="bar-track">
                <div class="bar-fill" style="width:${g.c / maxG * 100}%;background:${gradeColors[g.l] || '#3b82f6'}">${g.c}</div>
            </div>
        </div>`).join('');

    const groupsData = query(`
        SELECT g.nazva, COUNT(s.id) as c
        FROM grupy g LEFT JOIN studenty s ON s.grupa_id = g.id
        GROUP BY g.id ORDER BY c DESC
    `);
    const maxGr = Math.max(...groupsData.map(g => g.c), 1);
    document.getElementById('group-chart').innerHTML = groupsData.map(g => `
        <div class="bar-row">
            <div class="bar-label">${g.nazva}</div>
            <div class="bar-track">
                <div class="bar-fill" style="width:${g.c / maxGr * 100}%;background:linear-gradient(90deg,#8b5cf6,#06b6d4)">${g.c}</div>
            </div>
        </div>`).join('');
}

let allStudents = [];

function renderStudents() {
    allStudents = query(`
        SELECT s.id, s.prizvishche, s.imya, s.po_batkovi,
               s.data_narodzhennya, s.statt, s.email, s.telefon,
               s.status, g.nazva as grupa, s.data_vstuplenniya
        FROM studenty s
        JOIN grupy g ON s.grupa_id = g.id
        ORDER BY s.prizvishche, s.imya
    `);
    renderStudentsTable(allStudents);
}

function renderStudentsTable(data) {
    const statusBadge = s => {
        const map = {
            'Навчається':     'status-active',
            'Академвідпустка':'status-akadem',
            'Відрахований':   'status-vid',
            'Випускник':      'status-vyp'
        };
        return `<span class="status ${map[s] || ''}">${s}</span>`;
    };

    document.getElementById('students-table').innerHTML = `
        <table id="students-table-el">
            <thead>
                <tr>
                    <th>#</th><th>ПІБ</th><th>Група</th><th>Дата нар.</th>
                    <th>Email</th><th>Телефон</th><th>Статус</th><th>Дії</th>
                </tr>
            </thead>
            <tbody>
                ${data.length ? data.map((s, i) => `
                    <tr>
                        <td style="color:var(--text3)">${i + 1}</td>
                        <td><strong>${s.prizvishche} ${s.imya}</strong>${s.po_batkovi ? ' ' + s.po_batkovi : ''}</td>
                        <td><span style="color:var(--accent2)">${s.grupa}</span></td>
                        <td style="color:var(--text2)">${s.data_narodzhennya || '—'}</td>
                        <td style="color:var(--text2);font-size:0.7rem">${s.email || '—'}</td>
                        <td style="color:var(--text2)">${s.telefon || '—'}</td>
                        <td>${statusBadge(s.status)}</td>
                        <td>
                            <button class="btn btn-sm btn-outline" onclick="editStudent(${s.id})">✏️</button>
                            <button class="btn btn-sm btn-red"     onclick="deleteStudent(${s.id})">🗑️</button>
                        </td>
                    </tr>`).join('') : `<tr><td colspan="8" class="empty">Немає студентів</td></tr>`}
            </tbody>
        </table>`;
}

function deleteStudent(id) {
    if (!confirm('Видалити студента?')) return;
    if (exec(`DELETE FROM studenty WHERE id = ${id}`)) {
        toast('Студента видалено', 'success');
        renderStudents();
        renderDashboard();
    }
}

function editStudent(id) {
    const s = query(`SELECT s.*, g.id as gid FROM studenty s JOIN grupy g ON s.grupa_id=g.id WHERE s.id=${id}`)[0];
    if (!s) return;
    const grupy = query('SELECT id, nazva FROM grupy ORDER BY nazva');

    showModal('Редагувати студента', `
        <div class="form-grid">
            <div class="form-group"><label class="form-label">Прізвище</label><input id="e-prz" value="${s.prizvishche || ''}"></div>
            <div class="form-group"><label class="form-label">Ім'я</label><input id="e-imya" value="${s.imya || ''}"></div>
        </div>
        <div class="form-group"><label class="form-label">По батькові</label><input id="e-pob" value="${s.po_batkovi || ''}"></div>
        <div class="form-grid">
            <div class="form-group">
                <label class="form-label">Група</label>
                <select id="e-grp">
                    ${grupy.map(g => `<option value="${g.id}"${g.id === s.gid ? ' selected' : ''}>${g.nazva}</option>`).join('')}
                </select>
            </div>
            <div class="form-group">
                <label class="form-label">Статус</label>
                <select id="e-st">
                    ${['Навчається','Академвідпустка','Відрахований','Випускник']
        .map(v => `<option${v === s.status ? ' selected' : ''}>${v}</option>`).join('')}
                </select>
            </div>
        </div>
        <div class="form-group"><label class="form-label">Email</label><input id="e-email" value="${s.email || ''}"></div>
        <div class="form-group"><label class="form-label">Телефон</label><input id="e-tel" value="${s.telefon || ''}"></div>
    `, () => {
        const prz  = document.getElementById('e-prz').value.trim();
        const imya = document.getElementById('e-imya').value.trim();
        if (!prz || !imya) { toast("Прізвище та ім'я обов'язкові", 'error'); return; }

        if (exec(
            `UPDATE studenty SET prizvishche=?, imya=?, po_batkovi=?, grupa_id=?, status=?, email=?, telefon=? WHERE id=?`,
            [prz, imya,
                document.getElementById('e-pob').value,
                document.getElementById('e-grp').value,
                document.getElementById('e-st').value,
                document.getElementById('e-email').value,
                document.getElementById('e-tel').value,
                id]
        )) {
            toast('Студента оновлено', 'success');
            closeModal();
            renderStudents();
            renderDashboard();
        }
    });
}

function renderGroups() {
    const data = query(`
        SELECT g.id, g.nazva, g.kurs, s.nazva as spec, g.starosta,
               COUNT(st.id) as k
        FROM grupy g
        JOIN specialnosti s ON g.specialnist_id = s.id
        LEFT JOIN studenty st ON st.grupa_id = g.id
        GROUP BY g.id ORDER BY g.nazva
    `);

    document.getElementById('groups-table').innerHTML = `
        <div class="table-container">
            <div class="table-header"><div class="table-title">Академічні групи</div></div>
            <table>
                <thead>
                    <tr><th>#</th><th>Група</th><th>Курс</th><th>Спеціальність</th><th>Студентів</th><th>Староста</th><th>Дії</th></tr>
                </thead>
                <tbody>
                    ${data.map((g, i) => `
                        <tr>
                            <td style="color:var(--text3)">${i + 1}</td>
                            <td><strong style="color:var(--accent2)">${g.nazva}</strong></td>
                            <td>${g.kurs}</td>
                            <td style="color:var(--text2)">${g.spec}</td>
                            <td><span class="grade grade-b">${g.k}</span></td>
                            <td style="color:var(--text2)">${g.starosta || '—'}</td>
                            <td><button class="btn btn-sm btn-red" onclick="deleteGroup(${g.id})">🗑️</button></td>
                        </tr>`).join('')}
                </tbody>
            </table>
        </div>`;
}

function deleteGroup(id) {
    if (!confirm("Видалити групу? (всі студенти прив'язані до неї)")) return;
    if (exec(`DELETE FROM grupy WHERE id=${id}`)) {
        toast('Групу видалено', 'success');
        renderGroups();
        renderDashboard();
    }
}

function renderGrades() {
    const data = query(`
        SELECT o.id,
               s.prizvishche || ' ' || s.imya as student,
               g.nazva as grupa,
               d.nazva as dystsyplina,
               o.otsin_nats, o.otsin_5, o.otsin_liter,
               o.data_zdachi, o.sproba
        FROM otsinky o
        JOIN studenty s      ON o.student_id    = s.id
        JOIN navchalnyi_plan np ON o.navch_plan_id = np.id
        JOIN grupy g         ON s.grupa_id       = g.id
        JOIN dystsypliny d   ON np.dystsyplina_id = d.id
        ORDER BY o.data_zdachi DESC, s.prizvishche
    `);

    const gradeBadge = l => {
        const cls = { A:'grade-a', B:'grade-b', C:'grade-c', D:'grade-d', E:'grade-e', FX:'grade-f', F:'grade-f' }[l] || '';
        return l ? `<span class="grade ${cls}">${l}</span>` : '—';
    };

    document.getElementById('grades-table').innerHTML = `
        <div class="table-container">
            <div class="table-header">
                <div class="table-title">Відомість оцінок</div>
                <input type="text" class="search-input" placeholder="Пошук..."
                       oninput="filterTable('grades-table-inner', this.value)" style="width:200px">
            </div>
            <table id="grades-table-inner-el">
                <thead>
                    <tr>
                        <th>#</th><th>Студент</th><th>Група</th><th>Дисципліна</th>
                        <th>Бали (100)</th><th>Оцінка (5)</th><th>ECTS</th>
                        <th>Дата</th><th>Спроба</th><th>Дії</th>
                    </tr>
                </thead>
                <tbody>
                    ${data.length ? data.map((o, i) => `
                        <tr>
                            <td style="color:var(--text3)">${i + 1}</td>
                            <td><strong>${o.student}</strong></td>
                            <td style="color:var(--accent2)">${o.grupa}</td>
                            <td>${o.dystsyplina}</td>
                            <td><strong style="color:${o.otsin_nats >= 75 ? 'var(--green)' : o.otsin_nats >= 60 ? 'var(--yellow)' : 'var(--red)'}">
                                ${o.otsin_nats || '—'}
                            </strong></td>
                            <td>${o.otsin_5 || '—'}</td>
                            <td>${gradeBadge(o.otsin_liter)}</td>
                            <td style="color:var(--text2)">${o.data_zdachi || '—'}</td>
                            <td>${o.sproba > 1 ? `<span style="color:var(--yellow)">${o.sproba}</span>` : o.sproba}</td>
                            <td><button class="btn btn-sm btn-red" onclick="deleteGrade(${o.id})">🗑️</button></td>
                        </tr>`).join('') : `<tr><td colspan="10" class="empty">Немає оцінок</td></tr>`}
                </tbody>
            </table>
        </div>`;
}

function deleteGrade(id) {
    if (!confirm('Видалити оцінку?')) return;
    if (exec(`DELETE FROM otsinky WHERE id=${id}`)) {
        toast('Оцінку видалено', 'success');
        renderGrades();
        renderDashboard();
    }
}

function renderDisciplines() {
    const data = query(`
        SELECT d.id, d.nazva, d.kod, k.nazva as kafedra, d.kredyty, d.forma_kontrolyu
        FROM dystsypliny d
        JOIN kafedry k ON d.kafedra_id = k.id
        ORDER BY d.nazva
    `);

    const controlBadge = f => {
        const cls = f === 'Іспит' ? 'status-vid' : f === 'Залік' ? 'status-active' : 'status-akadem';
        return `<span class="status ${cls}">${f}</span>`;
    };

    document.getElementById('disciplines-table').innerHTML = `
        <div class="table-container">
            <div class="table-header"><div class="table-title">Навчальні дисципліни</div></div>
            <table>
                <thead>
                    <tr><th>#</th><th>Назва</th><th>Код</th><th>Кафедра</th><th>Кредити ЄКТС</th><th>Форма контролю</th></tr>
                </thead>
                <tbody>
                    ${data.map((d, i) => `
                        <tr>
                            <td style="color:var(--text3)">${i + 1}</td>
                            <td><strong>${d.nazva}</strong></td>
                            <td><span style="color:var(--accent2);font-size:0.7rem">${d.kod}</span></td>
                            <td style="color:var(--text2)">${d.kafedra}</td>
                            <td style="text-align:center">${d.kredyty}</td>
                            <td>${controlBadge(d.forma_kontrolyu)}</td>
                        </tr>`).join('')}
                </tbody>
            </table>
        </div>`;
}

function renderTeachers() {
    const data = query(`
        SELECT v.id, v.prizvishche, v.imya, v.po_batkovi,
               k.nazva as kafedra, v.posada, v.naukovyi_stupin, v.email
        FROM vykladachi v
        JOIN kafedry k ON v.kafedra_id = k.id
        ORDER BY v.prizvishche
    `);

    document.getElementById('teachers-table').innerHTML = `
        <div class="table-container">
            <div class="table-header"><div class="table-title">Список викладачів</div></div>
            <table>
                <thead>
                    <tr><th>#</th><th>ПІБ</th><th>Кафедра</th><th>Посада</th><th>Науковий ступінь</th><th>Email</th></tr>
                </thead>
                <tbody>
                    ${data.map((v, i) => `
                        <tr>
                            <td style="color:var(--text3)">${i + 1}</td>
                            <td><strong>${v.prizvishche} ${v.imya} ${v.po_batkovi || ''}</strong></td>
                            <td style="color:var(--text2)">${v.kafedra}</td>
                            <td>${v.posada}</td>
                            <td>${v.naukovyi_stupin ? `<span style="color:var(--accent3)">${v.naukovyi_stupin}</span>` : '—'}</td>
                            <td style="color:var(--text2);font-size:0.7rem">${v.email || '—'}</td>
                        </tr>`).join('')}
                </tbody>
            </table>
        </div>`;
}