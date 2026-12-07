const table = document.querySelector('.schedule');
const tableBody = table.querySelector('tbody');
const scheduleStatus = document.getElementById('schedule-status');
const refreshInterval = 5 * 60 * 1000;

function renderSchedule(rows) {
    if (!Array.isArray(rows) || rows.length === 0) {
        throw new Error('В ответе нет строк расписания.');
    }

    const content = document.createDocumentFragment();
    const dayCount = table.tHead.rows[1].cells.length - 1;

    for (const row of rows) {
        if (!row || typeof row.start !== 'string' || typeof row.end !== 'string' ||
            !Array.isArray(row.lessons) || row.lessons.length !== dayCount) {
            throw new Error('В ответе неверный формат строки.');
        }

        const tr = document.createElement('tr');
        const time = tr.insertCell();
        time.className = 'time center';
        time.append(row.start, document.createElement('br'), row.end);

        for (const lesson of row.lessons) {
            const cell = tr.insertCell();
            if (lesson === null) {
                continue;
            }
            if (!lesson || !['lec', 'pr', 'lab'].includes(lesson.type) ||
                typeof lesson.subject !== 'string' || typeof lesson.place !== 'string' ||
                typeof lesson.teacher !== 'string' ||
                (lesson.note !== undefined && typeof lesson.note !== 'string')) {
                throw new Error('В ответе неверный формат занятия.');
            }

            cell.className = `lesson ${lesson.type}`;
            const subject = document.createElement('b');
            subject.textContent = lesson.subject;
            const teacher = document.createElement('span');
            teacher.className = 'teacher';
            teacher.textContent = lesson.teacher;
            cell.append(subject, document.createElement('br'), lesson.place, document.createElement('br'), teacher);
            if (lesson.note) {
                cell.append(document.createElement('br'), lesson.note);
            }
        }

        content.append(tr);
    }

    tableBody.replaceChildren(content);
}

async function updateSchedule() {
    try {
        const response = await fetch(table.dataset.source, {
            cache: 'no-store',
            signal: AbortSignal.timeout(10000),
        });
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        const data = await response.json();
        renderSchedule(data.rows);
        scheduleStatus.classList.remove('schedule-status_error');
        scheduleStatus.textContent = `Расписание обновлено в ${new Date().toLocaleTimeString('ru-RU')}. Автообновление каждые 5 минут.`;
    } catch (error) {
        console.error('Ошибка загрузки расписания:', error);
        scheduleStatus.classList.add('schedule-status_error');
        scheduleStatus.textContent = tableBody.rows.length
            ? 'Не удалось обновить расписание. Показаны последние загруженные данные.'
            : 'Не удалось загрузить расписание. Проверьте, что учебный сервер запущен.';
    }
}

scheduleStatus.textContent = 'Загрузка расписания…';
updateSchedule();
window.setInterval(updateSchedule, refreshInterval);
