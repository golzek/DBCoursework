function showModal(title, body, onSave) {
    document.getElementById('modal-content').innerHTML = `
        <div class="modal-header">
            <div class="modal-title">${title}</div>
            <button class="modal-close" onclick="closeModal()">✕</button>
        </div>
        <div class="modal-body">${body}</div>
        <div class="modal-footer">
            <button class="btn btn-outline" onclick="closeModal()">Скасувати</button>
            <button class="btn btn-green"   id="modal-save-btn">💾 Зберегти</button>
        </div>`;
    document.getElementById('modal-save-btn').onclick = onSave;
    document.getElementById('modal-overlay').style.display = 'flex';
}

function openModal(type) {
    if (type === 'add-student') {
        _modalAddStudent();
    } else if (type === 'add-group') {
        _modalAddGroup();
    } else if (type === 'add-grade') {
        _modalAddGrade();
    }
}
function _modalAddStudent() {
    const grupy = query('SELECT id, nazva FROM grupy ORDER BY nazva');

    showModal('Додати студента', `
        <div class="form-grid">
            <div class="form-group">
                <label class="form-label">Прізвище *</label>
                <input id="a-prz" placeholder="Іваненко">
            </div>
            <div class="form-group">
                <label class="form-label">Ім'я *</label>
                <input id="a-imya" placeholder="Олег">
            </div>
        </div>
        <div class="form-group">
            <label class="form-label">По батькові</label>
            <input id="a-pob" placeholder="Петрович">
        </div>
        <div class="form-grid">
            <div class="form-group">
                <label class="form-label">Дата народження</label>
                <input type="date" id="a-dnar">
            </div>
            <div class="form-group">
                <label class="form-label">Стать</label>
                <select id="a-st">
                    <option value="">—</option>
                    <option>Чоловіча</option>
                    <option>Жіноча</option>
                </select>
            </div>
        </div>
        <div class="form-grid">
            <div class="form-group">
                <label class="form-label">Група *</label>
                <select id="a-grp">
                    ${grupy.map(g => `<option value="${g.id}">${g.nazva}</option>`).join('')}
                </select>
            </div>
            <div class="form-group">
                <label class="form-label">Дата вступу *</label>
                <input type="date" id="a-dvst" value="2024-09-01">
            </div>
        </div>
        <div class="form-group">
            <label class="form-label">Email</label>
            <input id="a-email" type="email" placeholder="student@ztu.edu.ua">
        </div>
        <div class="form-group">
            <label class="form-label">Телефон</label>
            <input id="a-tel" placeholder="+380671234567">
        </div>
    `, () => {
        const prz  = document.getElementById('a-prz').value.trim();
        const imya = document.getElementById('a-imya').value.trim();
        const dvst = document.getElementById('a-dvst').value;

        if (!prz || !imya || !dvst) {
            toast("Заповніть обов'язкові поля", 'error');
            return;
        }

        if (exec(
            `INSERT INTO studenty
             (prizvishche, imya, po_batkovi, data_narodzhennya, statt, email, telefon, grupa_id, data_vstuplenniya)
             VALUES (?,?,?,?,?,?,?,?,?)`,
            [prz, imya,
                document.getElementById('a-pob').value,
                document.getElementById('a-dnar').value,
                document.getElementById('a-st').value,
                document.getElementById('a-email').value,
                document.getElementById('a-tel').value,
                document.getElementById('a-grp').value,
                dvst]
        )) {
            toast('Студента додано', 'success');
            closeModal();
            renderStudents();
            renderDashboard();
        }
    });
}
function _modalAddGroup() {
    const specs = query('SELECT id, nazva, osvitni_riven FROM specialnosti ORDER BY nazva');

    showModal('Додати групу', `
        <div class="form-group">
            <label class="form-label">Назва групи *</label>
            <input id="g-naz" placeholder="ВТ-24-1">
        </div>
        <div class="form-grid">
            <div class="form-group">
                <label class="form-label">Курс *</label>
                <select id="g-kurs">
                    <option value="1">1</option><option value="2">2</option>
                    <option value="3">3</option><option value="4">4</option>
                </select>
            </div>
            <div class="form-group">
                <label class="form-label">Спеціальність *</label>
                <select id="g-spec">
                    ${specs.map(s => `<option value="${s.id}">${s.nazva} (${s.osvitni_riven})</option>`).join('')}
                </select>
            </div>
        </div>
        <div class="form-group">
            <label class="form-label">Староста</label>
            <input id="g-star" placeholder="Прізвище Ім'я">
        </div>
    `, () => {
        const naz = document.getElementById('g-naz').value.trim();
        if (!naz) { toast('Введіть назву групи', 'error'); return; }

        if (exec(
            `INSERT INTO grupy (nazva, kurs, specialnist_id, starosta) VALUES (?,?,?,?)`,
            [naz,
                document.getElementById('g-kurs').value,
                document.getElementById('g-spec').value,
                document.getElementById('g-star').value]
        )) {
            toast('Групу додано', 'success');
            closeModal();
            renderGroups();
            renderDashboard();
        }
    });
}
function _modalAddGrade() {
    const students = query(`SELECT id, prizvishche || ' ' || imya as fio FROM studenty ORDER BY prizvishche`);
    const plans    = query(`
        SELECT np.id,
               d.nazva || ' (сем.' || np.semestr || ', ' || g.nazva || ')' as label
        FROM navchalnyi_plan np
        JOIN dystsypliny d ON np.dystsyplina_id = d.id
        JOIN grupy g       ON np.grupa_id        = g.id
        ORDER BY d.nazva
    `);

    showModal('Додати оцінку', `
        <div class="form-group">
            <label class="form-label">Студент *</label>
            <select id="gr-st">
                ${students.map(s => `<option value="${s.id}">${s.fio}</option>`).join('')}
            </select>
        </div>
        <div class="form-group">
            <label class="form-label">Дисципліна (план) *</label>
            <select id="gr-plan">
                ${plans.map(p => `<option value="${p.id}">${p.label}</option>`).join('')}
            </select>
        </div>
        <div class="form-grid">
            <div class="form-group">
                <label class="form-label">Бали (1–100)</label>
                <input type="number" id="gr-nats" min="1" max="100" placeholder="85">
            </div>
            <div class="form-group">
                <label class="form-label">Дата здачі</label>
                <input type="date" id="gr-dat" value="${new Date().toISOString().split('T')[0]}">
            </div>
        </div>
        <div class="form-group">
            <label class="form-label">Спроба</label>
            <select id="gr-sp">
                <option value="1">1</option>
                <option value="2">2</option>
                <option value="3">3</option>
            </select>
        </div>
    `, () => {
        const nats = parseInt(document.getElementById('gr-nats').value);
        if (isNaN(nats) || nats < 1 || nats > 100) {
            toast('Введіть бали від 1 до 100', 'error');
            return;
        }
        let lit, five;
        if      (nats >= 90) { lit = 'A';  five = 5; }
        else if (nats >= 82) { lit = 'B';  five = 4; }
        else if (nats >= 75) { lit = 'C';  five = 4; }
        else if (nats >= 67) { lit = 'D';  five = 3; }
        else if (nats >= 60) { lit = 'E';  five = 3; }
        else if (nats >= 35) { lit = 'FX'; five = 2; }
        else                 { lit = 'F';  five = 1; }

        if (exec(
            `INSERT OR REPLACE INTO otsinky
             (student_id, navch_plan_id, otsin_nats, otsin_5, otsin_liter, data_zdachi, sproba)
             VALUES (?,?,?,?,?,?,?)`,
            [document.getElementById('gr-st').value,
                document.getElementById('gr-plan').value,
                nats, five, lit,
                document.getElementById('gr-dat').value,
                document.getElementById('gr-sp').value]
        )) {
            toast(`Оцінку додано: ${nats} балів → ${lit}`, 'success');
            closeModal();
            renderGrades();
            renderDashboard();
        }
    });
}