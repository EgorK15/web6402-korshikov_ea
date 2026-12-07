class ContactQuestion {
    constructor(data) {
        this.name = data.get('name').trim();
        this.email = data.get('email');
        this.question = data.get('question').trim();
        this.applicant = data.has('applicant');
    }

    print() {
        const applicant = this.applicant ? 'да' : 'нет';
        console.log(
            `Вопрос приёмной комиссии\nИмя: ${this.name}\nПочта: ${this.email}\nВопрос: ${this.question}\nАбитуриент: ${applicant}`
        );
    }
}

const form = document.querySelector('.contact-form');
const fieldset = form.querySelector('.contact-form__fields');
const statusMessage = form.querySelector('.contact-form__status');
const fields = [...form.querySelectorAll('.contact-form__input')];

function validateField(field) {
    const value = field.value.trim();
    let message = '';

    if (field.name === 'name' && !value) {
        message = 'Введите имя.';
    } else if (field.name === 'email') {
        if (!value) {
            message = 'Введите электронную почту.';
        } else if (field.validity.typeMismatch) {
            message = 'Введите почту в формате name@example.com.';
        }
    } else if (field.name === 'question' && !value) {
        message = 'Напишите вопрос.';
    }

    document.getElementById(field.getAttribute('aria-describedby')).textContent = message;
    field.setAttribute('aria-invalid', String(Boolean(message)));
    return message === '';
}

function showStatus(message, isError = false) {
    statusMessage.textContent = message;
    statusMessage.classList.toggle('contact-form__status_error', isError);
}

form.addEventListener('input', (event) => {
    if (fields.includes(event.target)) {
        validateField(event.target);
        showStatus('');
    }
});

form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (fieldset.disabled) {
        return;
    }

    const invalidFields = fields.filter((field) => !validateField(field));
    if (invalidFields.length > 0) {
        invalidFields[0].focus();
        return;
    }

    const request = new ContactQuestion(new FormData(form));
    request.print();
    fieldset.disabled = true;
    showStatus('Отправка вопроса…');

    try {
        const response = await fetch(form.action, {
            method: form.method,
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(request),
            signal: AbortSignal.timeout(10000),
        });

        if (!response.ok) {
            showStatus(`Сервер вернул ошибку HTTP ${response.status}.`, true);
            return;
        }

        showStatus('Учебный вопрос принят.');
        form.reset();
    } catch {
        showStatus('Не удалось отправить вопрос. Проверьте, что учебный сервер запущен, и повторите отправку.', true);
    } finally {
        fieldset.disabled = false;
    }
});

fieldset.disabled = false;
showStatus('');
