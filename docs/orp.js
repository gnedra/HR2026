(() => {
  'use strict';

  const numbers = new Intl.NumberFormat('ru-RU', {
    useGrouping: false,
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  const labels = ['ч/год', 'шт. ед.'];
  const format = [minutes => numbers.format(minutes / 60), rate => numbers.format(rate)];
  const escape = value => value.replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[char]);

  function sum(pairs) {
    return pairs.reduce(([minutes, rate], [m, r]) => [minutes + m, rate + r], [0, 0]);
  }

  function sectionRows(units, names) {
    return names.map(name => {
      const pairs = units.flatMap(unit => Object.values(unit.sections[name] ?? {}));
      return [name, pairs.length ? sum(pairs) : null];
    });
  }

  function detailRows(units, section) {
    const rows = new Map();
    for (const unit of units) {
      for (const [name, pair] of Object.entries(unit.sections[section] ?? {})) {
        rows.set(name, sum([rows.get(name) ?? [0, 0], pair]));
      }
    }
    return [...rows];
  }

  function chart(rows, metric, scale = rows) {
    if (!rows.length) return '<p>По выбранному разделу данных нет</p>';
    const max = Math.max(0, ...scale.map(([, values]) => values?.[metric] ?? 0));
    return '<dl>' + rows.map(([name, values]) => {
      const value = values?.[metric];
      const shown = values ? format[metric](value) + ' ' + labels[metric] : '—';
      const share = max && values ? 100 * value / max : 0;
      const bar = values ? '<span class="orp-bar" aria-hidden="true"><i style="--share:' + share + '%"></i></span>' : '';
      return '<div><dt>' + escape(name) + '</dt><dd><strong>' + shown + '</strong>' + bar + '</dd></div>';
    }).join('') + '</dl>';
  }

  function detailTable(rows, itemLabel) {
    if (!rows.length) return '<p>По выбранному подразделению данных нет</p>';
    return '<table class="orp-table workload-items"><thead><tr><th scope="col">' + itemLabel +
      '</th><th scope="col">Часов в год</th><th scope="col">Шт. ед.</th></tr></thead><tbody>' +
      rows.map(([name, values]) => '<tr><th scope="row">' + escape(name) + '</th><td>' +
        format[0](values[0]) + '</td><td>' + format[1](values[1]) + '</td></tr>').join('') +
      '</tbody></table>';
  }

  for (const root of document.querySelectorAll('[data-workload]')) {
    const type = root.dataset.workload;
    const {units, sections} = HR_WORKLOAD[type];
    const itemLabel = type === 'orp' ? 'Функция' : 'Процесс';
    const field = name => root.querySelector('[data-slot="' + name + '"]');
    const unitFilter = field('unit');
    const metricFilter = field('metric');
    const sectionFilter = field('section');
    const list = field('breakdown');
    let previousSection = '';
    units.forEach((unit, index) => unitFilter.add(new Option(unit.name, String(index))));
    sections.forEach(section => sectionFilter.add(new Option(section, section)));

    function render() {
      const selected = unitFilter.value === 'branches' ? units.filter(unit => unit.name !== 'Администрация')
        : unitFilter.value === '' ? units : [units[Number(unitFilter.value)]];
      const metric = Number(metricFilter.value);
      const section = sectionFilter.value;
      const rows = sectionRows(selected, sections);
      const visibleRows = section ? rows.filter(([name]) => name === section) : rows;
      const reported = visibleRows.map(([, values]) => values).filter(Boolean);
      const [minutes, rate] = sum(reported);
      const hasData = reported.length > 0;
      const show = (metric, value) => hasData ? format[metric](value) : '—';

      field('totals').innerHTML =
        '<article><strong>' + show(0, minutes) + '</strong><span>Трудозатраты, ч/год</span></article>' +
        '<article><strong>' + show(1, rate) + '</strong><span>Расчётные штатные единицы</span></article>';
      field('section-chart').innerHTML = chart(visibleRows, metric, rows);

      const openSections = new Set([...list.querySelectorAll('details[open]')]
        .map(details => details.dataset.section));
      list.innerHTML = visibleRows.map(([name, values]) => {
        const open = openSections.has(name) || (section === name && section !== previousSection);
        const shown = values ? format[metric](values[metric]) + ' ' + labels[metric] : '—';
        const safeName = escape(name);
        return '<details class="workload-section" data-manual-open data-section="' + safeName + '"' + (open ? ' open' : '') +
          '><summary><span>' + safeName + '</span><strong>' + shown + '</strong></summary>' +
          '<div>' + detailTable(detailRows(selected, name), itemLabel) + '</div></details>';
      }).join('');
      previousSection = section;

      if (type === 'orp') {
        const functions = section ? detailRows(selected, section)
          .filter(([name]) => name !== 'Администрация · общие трудозатраты') : [];
        field('functions').hidden = !functions.length;
        if (functions.length) {
          field('functions-title').textContent = 'Функции раздела «' + section + '»';
          field('functions-chart').innerHTML = chart(functions, metric);
        }
      }
    }

    [unitFilter, metricFilter, sectionFilter].forEach(filter => filter.addEventListener('change', render));
    render();
  }
})();
