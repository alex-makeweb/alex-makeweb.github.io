const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbyf2YuxEGe0u4X3JDrOWjYH243cQU8sMQYLMVDsE9sDJQnP3O0N0omyJ2BbLPNtEyjIYQ/exec';

// Выбор одного формата сайта
document.querySelectorAll('#site-type-chips .chip').forEach(function(btn) {
    btn.addEventListener('click', function() {
        document.querySelectorAll('#site-type-chips .chip').forEach(function(b) {
            b.classList.remove('active');
        });
        btn.classList.add('active');
    });
});

// Множественный выбор функций
document.querySelectorAll('#features-chips .chip').forEach(function(btn) {
    btn.addEventListener('click', function() {
        btn.classList.toggle('active');
    });
});

// Отправка анкеты в Google Таблицу
document.getElementById('brief-form').addEventListener('submit', async function(e) {
    e.preventDefault();

    const submitBtn = this.querySelector('button[type="submit"]');
    const typeEl = document.querySelector('#site-type-chips .chip.active');
    const siteType = typeEl ? typeEl.dataset.val : 'Не указан';
    const niche = document.getElementById('brief-niche').value.trim();
    const notes = document.getElementById('brief-notes').value.trim() || 'Без особых пожеланий';
    const name = document.getElementById('brief-name').value.trim() || 'Не указано';
    const contact = document.getElementById('brief-contact').value.trim();

    if (!niche || !contact) {
        alert('Пожалуйста, укажите нишу бизнеса и ваш контакт для связи!');
        return;
    }

    const selectedFeatures = [];
    document.querySelectorAll('#features-chips .chip.active').forEach(function(btn) {
        selectedFeatures.push(btn.dataset.val);
    });
    const featuresText = selectedFeatures.length > 0 ? selectedFeatures.join(', ') : 'Базовый набор';

    submitBtn.disabled = true;
    submitBtn.textContent = 'Отправляем...';

    const payload = {
        siteType: siteType,
        niche: niche,
        features: featuresText,
        notes: notes,
        name: name,
        contact: contact
    };

    try {
        await fetch(GOOGLE_SCRIPT_URL, {
            method: 'POST',
            mode: 'no-cors',
            body: JSON.stringify(payload)
        });
        alert('Анкета отправлена! Я изучу задачу и скоро напишу вам.');
        document.getElementById('brief-form').reset();
    } catch (err) {
        alert('Ошибка сети. Напишите, пожалуйста, напрямую в Telegram @Kirbyy322.');
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Отправить анкету';
    }
});
