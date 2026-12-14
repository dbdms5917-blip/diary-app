const API = '/api/diaries';

const form = document.getElementById('diary-form');
const idInput = document.getElementById('diary-id');
const dateInput = document.getElementById('date');
const titleInput = document.getElementById('title');
const contentInput = document.getElementById('content');
const submitBtn = document.getElementById('submit-btn');
const cancelBtn = document.getElementById('cancel-btn');
const formTitle = document.getElementById('form-title');
const messageEl = document.getElementById('message');
const listEl = document.getElementById('diary-list');
const emptyEl = document.getElementById('empty');

// 로컬 시간 기준 오늘 날짜 (YYYY-MM-DD)
function today() {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  return now.toISOString().slice(0, 10);
}

function showMessage(text, type = '') {
  messageEl.textContent = text;
  messageEl.className = `message ${type}`;
}

async function request(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || '요청에 실패했습니다.');
  return data;
}

function resetForm() {
  form.reset();
  idInput.value = '';
  dateInput.value = today();
  formTitle.textContent = '새 일기 쓰기';
  submitBtn.textContent = '저장';
  cancelBtn.hidden = true;
}

function startEdit(diary) {
  idInput.value = diary._id;
  dateInput.value = diary.date;
  titleInput.value = diary.title;
  contentInput.value = diary.content;
  formTitle.textContent = '일기 수정하기';
  submitBtn.textContent = '수정 완료';
  cancelBtn.hidden = false;
  showMessage('');
  form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  titleInput.focus();
}

function renderList(diaries) {
  listEl.innerHTML = '';
  emptyEl.hidden = diaries.length > 0;

  diaries.forEach((diary) => {
    const li = document.createElement('li');
    li.className = 'diary-item';

    const head = document.createElement('div');
    head.className = 'diary-head';

    const info = document.createElement('div');
    info.style.minWidth = '0';

    const dateEl = document.createElement('div');
    dateEl.className = 'diary-date';
    dateEl.textContent = diary.date;

    const titleEl = document.createElement('div');
    titleEl.className = 'diary-title';
    titleEl.textContent = diary.title;

    const preview = document.createElement('div');
    preview.className = 'diary-preview';
    preview.textContent = diary.content;

    info.append(dateEl, titleEl, preview);
    head.appendChild(info);

    const detail = document.createElement('div');
    detail.hidden = true;

    const body = document.createElement('div');
    body.className = 'diary-body';
    body.textContent = diary.content;

    const buttons = document.createElement('div');
    buttons.className = 'diary-buttons';

    const editBtn = document.createElement('button');
    editBtn.className = 'btn small';
    editBtn.textContent = '수정';
    editBtn.addEventListener('click', () => startEdit(diary));

    const delBtn = document.createElement('button');
    delBtn.className = 'btn small danger';
    delBtn.textContent = '삭제';
    delBtn.addEventListener('click', () => deleteDiary(diary));

    buttons.append(editBtn, delBtn);
    detail.append(body, buttons);

    // 클릭 시 상세 내용 펼치기/접기
    head.addEventListener('click', () => {
      detail.hidden = !detail.hidden;
      preview.hidden = !detail.hidden;
    });

    li.append(head, detail);
    listEl.appendChild(li);
  });
}

async function loadDiaries() {
  try {
    const diaries = await request(API);
    renderList(diaries);
  } catch (err) {
    showMessage(err.message, 'error');
  }
}

async function deleteDiary(diary) {
  if (!confirm(`"${diary.title}" 일기를 삭제할까요?`)) return;
  try {
    await request(`${API}/${diary._id}`, { method: 'DELETE' });
    if (idInput.value === diary._id) resetForm();
    showMessage('일기를 삭제했어요.', 'success');
    loadDiaries();
  } catch (err) {
    showMessage(err.message, 'error');
  }
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const payload = {
    date: dateInput.value,
    title: titleInput.value.trim(),
    content: contentInput.value.trim(),
  };
  const id = idInput.value;

  submitBtn.disabled = true;
  try {
    if (id) {
      await request(`${API}/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
      showMessage('일기를 수정했어요.', 'success');
    } else {
      await request(API, { method: 'POST', body: JSON.stringify(payload) });
      showMessage('일기를 저장했어요.', 'success');
    }
    resetForm();
    loadDiaries();
  } catch (err) {
    showMessage(err.message, 'error');
  } finally {
    submitBtn.disabled = false;
  }
});

cancelBtn.addEventListener('click', () => {
  resetForm();
  showMessage('');
});

resetForm();
loadDiaries();