
(() => {
  const form = document.getElementById('booking');
  const $ = (id) => document.getElementById(id);
  const [name, surname, phone, service, address] =
    ['name', 'surname', 'phone', 'service', 'address'].map($);
  const dateBtn = $('date-btn'), agree = $('agree'), nextBtn = $('next');
  const hint = $('hint'), result = $('result'), resultWrap = $('result-wrap');
  const touched = new Set();
  let selectedDate = null;

  phone.addEventListener('input', () => {
    let d = phone.value.replace(/\D/g, '');
    if (d[0] === '7' || d[0] === '8') d = d.slice(1);
    d = d.slice(0, 10);
    let out = d.length ? '+7 (' + d.slice(0, 3) : '';
    if (d.length > 3) out += ') ' + d.slice(3, 6);
    if (d.length > 6) out += '-' + d.slice(6, 8);
    if (d.length > 8) out += '-' + d.slice(8, 10);
    phone.value = out;
  });

  const MONTHS = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль',
    'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const firstMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const lastMonth = new Date(today.getFullYear(), today.getMonth() + 2, 1); // запись на 3 месяца вперёд
  let view = new Date(firstMonth);

  const grid = $('cal-grid'), title = $('cal-title');
  const prev = $('cal-prev'), next = $('cal-next');

  function renderCalendar() {
    const y = view.getFullYear(), m = view.getMonth();
    title.textContent = `${MONTHS[m]} ${y}`;
    prev.disabled = view <= firstMonth;
    next.disabled = view >= lastMonth;
    grid.innerHTML = '';

    const offset = (new Date(y, m, 1).getDay() + 6) % 7; // неделя с понедельника
    const total = new Date(y, m + 1, 0).getDate();
    let day = 1 - offset;
    while (day <= total) {
      const row = document.createElement('div');
      row.className = 'row g-2 mb-2';
      for (let i = 0; i < 7; i++, day++) {
        const col = document.createElement('div');
        col.className = 'col';
        if (day >= 1 && day <= total) {
          const date = new Date(y, m, day);
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'day';
          b.textContent = day;
          b.disabled = date < today;
          if (selectedDate && date.getTime() === selectedDate.getTime()) b.classList.add('is-selected');
          b.addEventListener('click', () => pickDate(date));
          col.append(b);
        }
        row.append(col);
      }
      grid.append(row);
    }
  }

  function pickDate(date) {
    selectedDate = date;
    dateBtn.textContent = date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
    bootstrap.Dropdown.getOrCreateInstance(dateBtn).hide();
    check();
  }

  prev.addEventListener('click', () => { view = new Date(view.getFullYear(), view.getMonth() - 1, 1); renderCalendar(); });
  next.addEventListener('click', () => { view = new Date(view.getFullYear(), view.getMonth() + 1, 1); renderCalendar(); });
  renderCalendar();

  const rules = {
    name: () => name.value.trim().length >= 2,
    surname: () => surname.value.trim().length >= 2,
    phone: () => phone.value.replace(/\D/g, '').length === 11,
    service: () => service.value !== '',
    address: () => address.value !== '',
  };

  function check() {
    // подсвечиваем ошибки только в тех полях, которых уже касались
    Object.entries(rules).forEach(([id, ok]) => {
      if (touched.has(id)) $(id).classList.toggle('is-invalid', !ok());
    });
    const allOk = Object.values(rules).every((ok) => ok())
      && selectedDate && form.querySelector('[name="time"]:checked') && agree.checked;
    nextBtn.disabled = !allOk;
    hint.hidden = !!allOk;
    return !!allOk;
  }

  Object.keys(rules).forEach((id) => {
    $(id).addEventListener('blur', () => { touched.add(id); check(); });
    $(id).addEventListener('input', check);
    $(id).addEventListener('change', () => { touched.add(id); check(); });
  });
  form.querySelectorAll('[name="time"]').forEach((r) => r.addEventListener('change', check));
  agree.addEventListener('change', check);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!check()) return;
    const time = form.querySelector('[name="time"]:checked').value;
    result.textContent = `${name.value.trim()}, мы записали вас: ${service.value}, ${dateBtn.textContent} в ${time}, ${address.value}. Подтвердите запись в мессенджере ниже.`;
    resultWrap.hidden = false;
    document.querySelectorAll('.msg').forEach((a) => {
      a.removeAttribute('aria-disabled');
      a.removeAttribute('tabindex');
    });
    resultWrap.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  check();
})();
