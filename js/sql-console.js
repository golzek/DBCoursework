function runSQL() {
    const sql = document.getElementById('sql-input').value.trim();
    if (!sql) return;

    const t = Date.now();
    try {
        const res = db.exec(sql);
        const ms  = Date.now() - t;
        document.getElementById('sql-status').textContent = `✓ ${ms}ms`;

        if (!res.length) {
            document.getElementById('sql-result').innerHTML =
                `<pre style="color:var(--green)">-- Запит виконано успішно. Рядків не повернуто.</pre>`;
            renderStudents();
            renderGroups();
            renderGrades();
            renderDashboard();
            return;
        }

        const cols = res[0].columns;
        const rows = res[0].values;

        const colW  = cols.map((c, ci) =>
            Math.max(c.length, ...rows.map(r => String(r[ci] ?? 'NULL').length))
        );
        const header = cols.map((c, i) => c.padEnd(colW[i])).join(' | ');
        const sep    = colW.map(w => '-'.repeat(w)).join('-+-');
        const body   = rows.map(r =>
            r.map((v, i) => String(v ?? 'NULL').padEnd(colW[i])).join(' | ')
        ).join('\n');

        document.getElementById('sql-result').innerHTML =
            `<pre style="color:var(--green)">${header}\n${sep}\n${body}\n\n-- ${rows.length} рядків</pre>`;

    } catch (e) {
        document.getElementById('sql-status').textContent = '✗ Error';
        document.getElementById('sql-result').innerHTML =
            `<pre style="color:var(--red)">-- Помилка: ${e.message}</pre>`;
    }
}

function setQuery(q) {
    document.getElementById('sql-input').value = q;

    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('nav button').forEach(b => b.classList.remove('active'));
    document.getElementById('section-sql').classList.add('active');
    const navBtns = document.querySelectorAll('nav button');
    navBtns[navBtns.length - 1].classList.add('active');
}