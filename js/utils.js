function showSection(id, btn) {
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('nav button').forEach(b => b.classList.remove('active'));
    document.getElementById('section-' + id).classList.add('active');
    if (btn) btn.classList.add('active');
}

function filterTable(tableId, val) {
    const rows = document.querySelectorAll(`#${tableId}-el tbody tr`);
    const lower = val.toLowerCase();
    rows.forEach(r => {
        r.style.display = r.textContent.toLowerCase().includes(lower) ? '' : 'none';
    });
}

function filterByStatus(val) {
    const filtered = val ? allStudents.filter(s => s.status === val) : allStudents;
    renderStudentsTable(filtered);
}


function toast(msg, type = 'success') {
    const el = document.createElement('div');
    el.className = `toast toast-${type}`;
    el.innerHTML = `${type === 'success' ? '✅' : '❌'} ${msg}`;
    document.getElementById('toasts').appendChild(el);
    setTimeout(() => el.remove(), 3000);
}

function closeModal() {
    document.getElementById('modal-overlay').style.display = 'none';
}