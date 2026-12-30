// Используем GOOGLE_SCRIPT_URL из brief.js, не объявляя заново

const reviewsList = document.getElementById('reviews-list');
const reviewsEmpty = document.getElementById('reviews-empty');
const reviewsCount = document.getElementById('reviews-count');
const openReviewFormBtn = document.getElementById('open-review-form');
const cancelReviewBtn = document.getElementById('cancel-review');
const reviewFormWrap = document.getElementById('review-form-wrap');
const reviewForm = document.getElementById('review-form');
const starRating = document.getElementById('star-rating');
const stars = starRating.querySelectorAll('.star');
const reviewRatingInput = document.getElementById('review-rating');
const reviewToast = document.getElementById('review-toast');

let selectedRating = 0;
let isFormOpen = false;
let userReviews = [];

// Обработка клика по звёздам (слева направо)
stars.forEach(star => {
    star.addEventListener('click', () => {
        selectedRating = Number(star.dataset.val);
        if (reviewRatingInput) reviewRatingInput.value = selectedRating;
        stars.forEach(s => {
            const val = Number(s.dataset.val);
            s.classList.toggle('active', val <= selectedRating);
        });
    });
});

openReviewFormBtn.addEventListener('click', () => {
    isFormOpen = !isFormOpen;
    reviewFormWrap.style.display = isFormOpen ? 'block' : 'none';
    if (isFormOpen) {
        reviewForm.reset();
        selectedRating = 0;
        reviewRatingInput.value = 0;
        stars.forEach(s => s.classList.remove('active'));
        document.getElementById('review-name').focus();
    }
});

cancelReviewBtn.addEventListener('click', () => {
    isFormOpen = false;
    reviewFormWrap.style.display = 'none';
});


function formatDate(iso) {
    if (!iso) return '';
    const d = new Date(iso);
    return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', year: 'numeric' });
}

function starsHtml(rating) {
    let html = '';
    for (let i = 1; i <= 5; i++) {
        html += i <= rating ? '★' : '☆';
    }
    return html;
}

function renderReviews(reviews) {
    if (!reviewsList) return;
    reviewsList.innerHTML = '';
    userReviews = reviews;

    if (reviews.length === 0) {
        if (reviewsEmpty) reviewsEmpty.style.display = 'block';
        reviewsList.style.display = 'none';
        if (reviewsCount) reviewsCount.textContent = '';
        return;
    }

    if (reviewsEmpty) reviewsEmpty.style.display = 'none';
    reviewsList.style.display = 'grid';
    if (reviewsCount) {
        reviewsCount.textContent = `${reviews.length} отзыв(ов)`;
    }

    reviews.forEach(r => {
        const card = document.createElement('article');
        card.className = 'review-card';
        const initial = (r.name || 'К').charAt(0).toUpperCase();
        card.innerHTML = `
            <div class="review-header">
                <div class="review-avatar">${initial}</div>
                <div class="review-meta">
                    <span class="review-name">${escapeHtml(r.name)}</span>
                    ${r.project ? `<span class="review-project">${escapeHtml(r.project)}</span>` : ''}
                    <span class="review-date">${r.date || ''}</span>
                </div>
            </div>
            <div class="review-rating">${starsHtml(r.rating)}</div>
            <div class="review-text">${escapeHtml(r.text)}</div>
            ${r.url ? `<a href="${escapeHtml(r.url)}" class="card-link" target="_blank" rel="noopener noreferrer" style="margin-bottom: 12px; display: inline-block;">Посмотреть сайт →</a>` : ''}
            ${r.moderation ? '<div class="review-moderation">Отправлен на модерацию</div>' : ''}
        `;
        reviewsList.appendChild(card);
    });
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

async function loadReviews() {
    try {
        const res = await fetch(`${GOOGLE_SCRIPT_URL}?action=getReviews&t=${Date.now()}`);
        if (!res.ok) throw new Error('Не удалось загрузить отзывы');
        const data = await res.json();
        if (data.ok && Array.isArray(data.reviews)) {
            const fetched = data.reviews.map(normalizeReview);
            const pendingLocal = userReviews.filter(r => r.moderation);
            renderReviews([...pendingLocal, ...fetched]);
        } else {
            throw new Error(data.error || 'Нет данных');
        }
    } catch (err) {
        console.warn('Отзывы недоступны:', err);
        renderReviews(userReviews);
    }
}

function normalizeReview(r) {
    return {
        name: r.name || 'Клиент',
        project: r.project || '',
        url: r.url || '',
        rating: Number(r.rating) || 0,
        text: r.text || '',
        date: r.date || formatDate(r.createdAt || r.timestamp),
        moderation: String(r.status || '').toLowerCase() === 'pending'
    };
}

if (reviewForm) {
    reviewForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!selectedRating || selectedRating < 1 || selectedRating > 5) {
            alert('Пожалуйста, выберите оценку от 1 до 5 звёзд.');
            return;
        }

        const nameInput = document.getElementById('review-name');
        const projectInput = document.getElementById('review-project');
        const urlInput = document.getElementById('review-url');
        const textInput = document.getElementById('review-text');

        const name = nameInput ? nameInput.value.trim() : '';
        const project = projectInput ? projectInput.value.trim() : '';
        const url = urlInput ? urlInput.value.trim() : '';
        const text = textInput ? textInput.value.trim() : '';

        if (!name || !text) {
            alert('Пожалуйста, заполните имя и текст отзыва.');
            return;
        }

        const submitBtn = reviewForm.querySelector('button[type="submit"]');
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.textContent = 'Отправляем…';
        }

        const payload = { name, project, url, rating: selectedRating, text };

        try {
            await fetch(GOOGLE_SCRIPT_URL, {
                method: 'POST',
                mode: 'no-cors',
                body: JSON.stringify(payload)
            });

            const now = new Date();
            const optimistic = {
                name,
                project,
                url,
                rating: selectedRating,
                text,
                date: formatDate(now.toISOString()),
                moderation: true
            };
            renderReviews([optimistic, ...userReviews]);

            showToast('Спасибо! Отзыв отправлен на модерацию и скоро появится здесь.');
            reviewForm.reset();
            selectedRating = 0;
            if (reviewRatingInput) reviewRatingInput.value = 0;
            stars.forEach(s => s.classList.remove('active'));
            isFormOpen = false;
            if (reviewFormWrap) reviewFormWrap.style.display = 'none';
        } catch (err) {
            showToast('Ошибка сети. Попробуйте позже или напишите в Telegram.');
        } finally {
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.textContent = 'Отправить отзыв';
            }
        }
    });
}

function showToast(message) {
    reviewToast.textContent = message;
    reviewToast.style.display = 'block';
    setTimeout(() => { reviewToast.style.display = 'none'; }, 5000);
}

loadReviews();
