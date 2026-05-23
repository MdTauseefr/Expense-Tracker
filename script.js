/* ── Data ── */
    const CAT_ICONS = {
      Food: '🛒', Transport: '🚌', Shopping: '🛍️',
      Health: '❤️', Entertainment: '🎮', Salary: '💼', Other: '📌'
    };

    let transactions = JSON.parse(localStorage.getItem('txns') || 'null') || [
      { id: 1, desc: 'Monthly salary',   amount: 80000, cat: 'Salary',        type: 'income',  date: '2026-05-01' },
      { id: 2, desc: 'Groceries',        amount: 3200,  cat: 'Food',          type: 'expense', date: '2026-05-10' },
      { id: 3, desc: 'Metro pass',       amount: 500,   cat: 'Transport',     type: 'expense', date: '2026-05-12' },
      { id: 4, desc: 'Netflix',          amount: 649,   cat: 'Entertainment', type: 'expense', date: '2026-05-18' },
    ];
    let filter = 'all';
    let nextId  = Math.max(...transactions.map(t => t.id), 0) + 1;

    function save() {
      localStorage.setItem('txns', JSON.stringify(transactions));
    }

    /* ── Helpers ── */
    function fmt(n) {
      return '₹' + Math.round(n).toLocaleString('en-IN');
    }
    function today() {
      return new Date().toISOString().slice(0, 10);
    }

    /* ── Actions ── */
    function addTx() {
      const desc   = document.getElementById('f-desc').value.trim();
      const amount = parseFloat(document.getElementById('f-amount').value);
      const cat    = document.getElementById('f-cat').value;
      const type   = document.getElementById('f-type').value;
      if (!desc || !amount || amount <= 0) {
        document.getElementById('f-desc').focus();
        return;
      }
      transactions.unshift({ id: nextId++, desc, amount, cat, type, date: today() });
      document.getElementById('f-desc').value   = '';
      document.getElementById('f-amount').value = '';
      save();
      render();
    }

    function deleteTx(id) {
      transactions = transactions.filter(t => t.id !== id);
      save();
      render();
    }

    function setFilter(f, el) {
      filter = f;
      document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
      el.classList.add('active');
      render();
    }

    /* ── Render ── */
    function render() {
      /* Month label */
      document.getElementById('month-label').textContent =
        new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });

      /* Summary */
      const income  = transactions.filter(t => t.type === 'income' ).reduce((s, t) => s + t.amount, 0);
      const expense = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
      const bal     = income - expense;

      document.getElementById('s-income' ).textContent = fmt(income);
      document.getElementById('s-expense').textContent = fmt(expense);
      const balEl = document.getElementById('s-balance');
      balEl.textContent = fmt(Math.abs(bal)) + (bal < 0 ? ' deficit' : '');
      balEl.style.color = bal < 0 ? 'var(--expense)' : 'var(--text)';

      /* List */
      const visible = filter === 'all'
        ? transactions
        : transactions.filter(t => t.type === filter);

      const list = document.getElementById('tx-list');
      if (!visible.length) {
        list.innerHTML = `<div class="empty">
          <span class="empty-icon">🗂️</span>
          No transactions yet. Add one above!
        </div>`;
      } else {
        list.innerHTML = visible.map(t => `
          <div class="tx">
            <div class="tx-icon ${t.type === 'income' ? 'inc' : 'exp'}">
              ${CAT_ICONS[t.cat] || '📌'}
            </div>
            <div class="tx-info">
              <div class="tx-name">${t.desc}</div>
              <div class="tx-meta">${t.cat} &middot; ${t.date}</div>
            </div>
            <span class="tx-amount ${t.type === 'income' ? 'inc' : 'exp'}">
              ${t.type === 'income' ? '+' : '−'}${fmt(t.amount)}
            </span>
            <button class="tx-del" onclick="deleteTx(${t.id})" title="Delete">✕</button>
          </div>`).join('');
      }

      /* Bar chart */
      const expTx = transactions.filter(t => t.type === 'expense');
      const bw    = document.getElementById('bar-wrap');
      if (!expTx.length) { bw.style.display = 'none'; return; }
      bw.style.display = 'block';

      const bycat = {};
      expTx.forEach(t => { bycat[t.cat] = (bycat[t.cat] || 0) + t.amount; });
      const sorted = Object.entries(bycat).sort((a, b) => b[1] - a[1]);
      const max    = sorted[0][1];

      document.getElementById('bars').innerHTML = sorted.map(([cat, val]) => `
        <div class="bar-row">
          <span class="bar-label">${CAT_ICONS[cat] || '📌'} ${cat}</span>
          <div class="bar-track">
            <div class="bar-fill" style="width:${Math.round(val / max * 100)}%"></div>
          </div>
          <span class="bar-val">${fmt(val)}</span>
        </div>`).join('');
    }

    /* ── Keyboard shortcut: Enter to add ── */
    document.getElementById('f-amount').addEventListener('keydown', e => {
      if (e.key === 'Enter') addTx();
    });

    render();