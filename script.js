
function handleLogin(event) {
  if (event) {
    event.preventDefault();
  }

  const email = document.getElementById('email')?.value.trim() || '';
  const password = document.getElementById('password')?.value.trim() || '';
  const errorAlert = document.getElementById('errorAlert');

  if (!email || !password) {
    if (errorAlert) {
      errorAlert.classList.remove('d-none');
      errorAlert.textContent = 'Por favor ingresa email y contraseña.';
    }
    return false;
  }

  if (email === 'admin@alkewallet.com' && password === '123456') {
    if (errorAlert) {
      errorAlert.classList.add('d-none');
    }
    localStorage.setItem('isLoggedIn', 'true');
    window.location.assign('menu.html');
    return true;
  }

  if (errorAlert) {
    errorAlert.classList.remove('d-none');
    errorAlert.textContent = 'Credenciales incorrectas. Inténtalo de nuevo.';
  }
  const passwordField = document.getElementById('password');
  if (passwordField) {
    passwordField.value = '';
  }
  return false;
}

window.handleLogin = handleLogin;

document.addEventListener('DOMContentLoaded', function () {
  const path = window.location.pathname.split('/').pop() || 'index.html';
  const isLoginPage = path === 'index.html' || path === '' || path === '/';
  const isMenuPage = path === 'menu.html';
  const isDepositPage = path === 'deposit.html';
  const isSendMoneyPage = path === 'sendmoney.html';
  const isRecipientPage = path === 'nuevos-destinatarios.html';
  const isTransactionsPage = path === 'transactions.html';

  function ensureBalance() {
    if (localStorage.getItem('walletBalance') === null) {
      localStorage.setItem('walletBalance', '60000');
    }
  }

  function getBalance() {
    ensureBalance();
    return parseFloat(localStorage.getItem('walletBalance')) || 60000;
  }

  function formatCurrency(value) {
    return '$' + value.toLocaleString('es-CL');
  }

  function getContacts() {
    const savedContacts = localStorage.getItem('walletContacts');
    if (savedContacts) {
      try {
        return JSON.parse(savedContacts);
      } catch (error) {
        return [];
      }
    }

    return [
      { name: 'John Doe', alias: 'john.doe', cbu: '123456789' },
      { name: 'Jane Smith', alias: 'jane.smith', cbu: '987654321' }
    ];
  }

  function saveContacts(contacts) {
    localStorage.setItem('walletContacts', JSON.stringify(contacts));
  }

  function showStatus(alertElement, type, message) {
    if (!alertElement) return;
    alertElement.className = 'alert ' + (type === 'success' ? 'alert-success' : 'alert-danger') + ' mt-3';
    alertElement.textContent = message;
    alertElement.classList.remove('d-none');
  }

  const loginForm = document.getElementById('loginForm');
  if (loginForm && isLoginPage) {
    loginForm.addEventListener('submit', handleLogin);

    const loginButton = document.getElementById('loginButton');
    if (loginButton) {
      loginButton.addEventListener('click', handleLogin);
    }
  }

  if (isMenuPage) {
    const balanceDisplay = document.getElementById('balanceDisplay');
    if (balanceDisplay) {
      balanceDisplay.textContent = formatCurrency(getBalance());
    }
  }

  if (isDepositPage) {
    const depositForm = document.getElementById('depositForm');
    const successAlert = document.getElementById('successAlert');

    if (depositForm) {
      depositForm.addEventListener('submit', function (event) {
        event.preventDefault();
        const amount = parseFloat(document.getElementById('depositAmount').value);

        if (!amount || amount <= 0) {
          return;
        }

        const newBalance = getBalance() + amount;
        localStorage.setItem('walletBalance', newBalance.toString());

        if (successAlert) {
          successAlert.classList.remove('d-none');
        }

        document.getElementById('depositAmount').value = '';

        setTimeout(function () {
          window.location.href = 'menu.html';
        }, 1500);
      });
    }
  }

  if (isTransactionsPage) {
    const transactionBalance = document.getElementById('transactionBalance');
    if (transactionBalance) {
      transactionBalance.textContent = formatCurrency(getBalance());
    }
  }

  if (isSendMoneyPage) {
    const availableBalance = document.getElementById('availableBalance');
    const contactList = document.getElementById('contactList');
    const searchContact = document.getElementById('searchContact');
    const statusAlert = document.getElementById('statusAlert');
    const transferOverlay = document.getElementById('transferOverlay');
    const transferContactName = document.getElementById('transferContactName');
    const transferAmountInput = document.getElementById('transferAmount');
    const cancelTransferBtn = document.getElementById('cancelTransferBtn');
    const confirmTransferBtn = document.getElementById('confirmTransferBtn');
    let selectedContactName = '';

    function renderContacts() {
      if (!contactList) return;
      const contacts = getContacts();
      contactList.innerHTML = '';

      if (!contacts.length) {
        contactList.innerHTML = '<li class="list-group-item">No hay contactos guardados.</li>';
        return;
      }

      contacts.forEach(function (contact) {
        const item = document.createElement('li');
        item.className = 'list-group-item d-flex justify-content-between align-items-center';

        const details = document.createElement('div');
        details.innerHTML = `
          <strong>${contact.name}</strong><br>
          <small class="text-muted">Alias: ${contact.alias} | CBU: ${contact.cbu}</small>
        `;

        const sendButton = document.createElement('button');
        sendButton.type = 'button';
        sendButton.className = 'btn btn-sm btn-primary send-btn';
        sendButton.textContent = 'Enviar';
        sendButton.addEventListener('click', function () {
          openTransferModal(contact.name);
        });

        item.appendChild(details);
        item.appendChild(sendButton);
        contactList.appendChild(item);
      });
    }

    if (availableBalance) {
      availableBalance.textContent = formatCurrency(getBalance());
    }

    renderContacts();

    if (searchContact && contactList) {
      searchContact.addEventListener('input', function () {
        const query = this.value.toLowerCase();
        const items = contactList.querySelectorAll('li');
        items.forEach(function (item) {
          const text = item.textContent.toLowerCase();
          item.style.display = text.includes(query) ? '' : 'none';
        });
      });
    }

    function hideTransferModal() {
      if (transferOverlay) {
        transferOverlay.classList.remove('show');
      }
      if (transferAmountInput) {
        transferAmountInput.value = '';
      }
    }

    function openTransferModal(contactName) {
      selectedContactName = contactName;
      if (transferContactName) {
        transferContactName.textContent = contactName;
      }
      if (transferOverlay) {
        transferOverlay.classList.add('show');
      }
      if (transferAmountInput) {
        transferAmountInput.focus();
      }
    }

    if (cancelTransferBtn) {
      cancelTransferBtn.addEventListener('click', hideTransferModal);
    }

    if (transferOverlay) {
      transferOverlay.addEventListener('click', function (event) {
        if (event.target === transferOverlay) {
          hideTransferModal();
        }
      });
    }

    if (confirmTransferBtn) {
      confirmTransferBtn.addEventListener('click', function () {
        const amount = parseFloat(transferAmountInput?.value || '');

        if (!amount || amount <= 0) {
          if (statusAlert) {
            showStatus(statusAlert, 'danger', 'Ingresa un monto válido.');
          }
          return;
        }

        if (amount > getBalance()) {
          if (statusAlert) {
            showStatus(statusAlert, 'danger', 'Fondos insuficientes.');
          }
          return;
        }

        const newBalance = getBalance() - amount;
        localStorage.setItem('walletBalance', newBalance.toString());

        if (availableBalance) {
          availableBalance.textContent = formatCurrency(newBalance);
        }

        hideTransferModal();

        if (statusAlert) {
          showStatus(statusAlert, 'success', 'Transferencia enviada con éxito a ' + selectedContactName + '.');
        }
      });
    }
  }

  if (isRecipientPage) {
    const destinatarioForm = document.getElementById('form-destinatario');
    if (destinatarioForm) {
      destinatarioForm.addEventListener('submit', function (event) {
        event.preventDefault();

        const errorDiv = document.getElementById('error-alert');
        const successDiv = document.getElementById('success-alert');
        const nombre = document.getElementById('nombre').value.trim();
        const rut = document.getElementById('rut').value.trim();
        const email = document.getElementById('email').value.trim();
        const telefono = document.getElementById('telefono').value.trim();

        if (!nombre) {
          if (errorDiv) {
            showStatus(errorDiv, 'danger', 'Debes ingresar el nombre completo.');
          }
          return;
        }

        if (!rut || rut.length < 9) {
          if (errorDiv) {
            showStatus(errorDiv, 'danger', 'El RUT debe tener al menos 9 caracteres.');
          }
          return;
        }

        if (!email || !email.includes('@') || !email.includes('.')) {
          if (errorDiv) {
            showStatus(errorDiv, 'danger', 'Ingresa un correo electrónico válido.');
          }
          return;
        }

        if (!telefono || telefono.length !== 9 || isNaN(telefono)) {
          if (errorDiv) {
            showStatus(errorDiv, 'danger', 'El número de teléfono debe tener exactamente 9 números.');
          }
          return;
        }

        const contacts = getContacts();
        contacts.push({
          name: nombre,
          alias: email.split('@')[0],
          cbu: rut
        });
        saveContacts(contacts);

        if (errorDiv) {
          errorDiv.classList.add('d-none');
        }
        if (successDiv) {
          successDiv.classList.remove('d-none');
        }

        destinatarioForm.reset();

        setTimeout(function () {
          window.location.href = 'sendmoney.html';
        }, 1000);
      });
    }
  }
});