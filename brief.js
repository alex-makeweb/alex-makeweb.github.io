const WEB3FORMS_KEY = '45b4cfb2-f7be-4a87-8afa-dcf8015d9a3d';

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

// Отправка анкеты через Web3Forms
document.getElementById('brief-form').addEventListener('submit', async function(e) {
    e.preventDefault();

    const typeEl = document.querySelector('#site-type-chips .chip.active');
    const siteType = typeEl ? typeEl.dataset.val : 'Не указан';
    const niche = document.getElementById('brief-niche').value.trim();
    const notes = document.getElementById('brief-notes').value.trim() || 'Без особых пожеланий';
    const name = document.getElementById('brief-name').value.trim();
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

    const payload = {
        access_key: WEB3FORMS_KEY,
        subject: 'Новая анкета на сайт от ' + (name || contact),
        Формат_сайта: siteType,
        Ниша_бизнеса: niche,
        Функции: featuresText,
        Пожелания: notes,
        Имя: name || 'Не указано',
        Контакт: contact
    };

    const submitUrl = 'https://api.' + '://web3forms.com';

    try {
        const res = await fetch(submitUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify(payload)
        });
        const data = await res.json();

        if (data.success) {
            alert('Анкета отправлена! Я изучу задачу и скоро напишу вам.');
            document.getElementById('brief-form').reset();
        } else {
            alert('Ошибка отправки: ' + data.message);
        }
    } catch (err) {
        alert('Ошибка сети. Напишите, пожалуйста, напрямую в Telegram @Kirbyy322.');
    }
});
