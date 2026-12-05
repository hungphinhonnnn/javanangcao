/* Kiểm tra dữ liệu form và xử lý đăng ký/đăng nhập/đặt hàng. */
(function () {
  'use strict';

  var USERS_KEY = 'techzone_users';
  var SESSION_KEY = 'techzone_session';
  var ORDERS_KEY = 'techzone_orders';
  var EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function readStorage(key, fallback) {
    try {
      var value = JSON.parse(localStorage.getItem(key) || 'null');
      return value === null ? fallback : value;
    } catch (error) {
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (error) { /* bỏ qua */ }
  }

  function getUsers() {
    var users = readStorage(USERS_KEY, []);
    return Array.isArray(users) ? users : [];
  }

  function getSession() {
    return readStorage(SESSION_KEY, null);
  }

  function logout() {
    try { localStorage.removeItem(SESSION_KEY); } catch (error) { /* bỏ qua */ }
    if (window.AppUI) AppUI.updateAuthUI();
    if (window.AppUI) AppUI.showToast('Đã đăng xuất tài khoản');
  }

  function register(user) {
    var users = getUsers();
    var duplicate = users.filter(function (item) {
      return item.username.toLowerCase() === user.username.toLowerCase() ||
        item.email.toLowerCase() === user.email.toLowerCase();
    })[0];
    if (duplicate) return { ok: false, message: 'Tên đăng nhập hoặc email này đã được sử dụng.' };
    users.push(user);
    writeStorage(USERS_KEY, users);
    return { ok: true, message: 'Đăng ký thành công! Bạn có thể đăng nhập ngay bây giờ.' };
  }

  function login(username, password) {
    var user = getUsers().filter(function (item) {
      return item.username.toLowerCase() === username.trim().toLowerCase() && item.password === password;
    })[0];
    if (!user) return { ok: false, message: 'Tên đăng nhập hoặc mật khẩu không đúng.' };
    writeStorage(SESSION_KEY, { name: user.name, username: user.username, email: user.email });
    if (window.AppUI) AppUI.updateAuthUI();
    return { ok: true, message: 'Chào mừng ' + user.name + ' quay lại TechZone!' };
  }

  function valueOf(form, name) {
    var field = form.elements[name];
    return field ? String(field.value).trim() : '';
  }

  function setError(form, input, message) {
    var label = input.getAttribute('data-label') || 'thông tin này';
    var target = form.querySelector('[data-error-for="' + input.name + '"]');
    if (target) target.textContent = message ? message.replace('{label}', label) : '';
    input.classList.toggle('is-invalid', Boolean(message));
    input.setAttribute('aria-invalid', message ? 'true' : 'false');
  }

  function validateField(form, input) {
    var rules = (input.getAttribute('data-validate') || '').split(/\s+/).filter(Boolean);
    if (!rules.length) return true;

    var value = input.value.trim();
    var label = input.getAttribute('data-label') || 'thông tin này';
    var valid = true;

    for (var i = 0; i < rules.length; i++) {
      var rule = rules[i];

      if (rule === 'required' && !value) {
        setError(form, input, 'Vui lòng nhập {label}.');
        valid = false;
        break;
      }

      if (rule === 'email' && value && !EMAIL_REGEX.test(value)) {
        setError(form, input, '{label} không đúng định dạng. Ví dụ: ban@email.com');
        valid = false;
        break;
      }

      if (rule === 'phone' && value) {
        var phone = value.replace(/[\s.-]/g, '');
        if (!/^(0|\+84)[3-9]\d{8}$/.test(phone)) {
          setError(form, input, '{label} không hợp lệ. Ví dụ: 0912345678');
          valid = false;
          break;
        }
      }

      if (rule.indexOf('minlen:') === 0) {
        var min = Number(rule.split(':')[1]);
        if (value && value.length < min) {
          setError(form, input, '{label} phải có ít nhất ' + min + ' ký tự.');
          valid = false;
          break;
        }
      }

      if (rule.indexOf('match:') === 0) {
        var otherName = rule.split(':')[1];
        var other = form.querySelector('[name="' + otherName + '"]');
        if (other && value !== other.value.trim()) {
          setError(form, input, '{label} chưa khớp với mật khẩu đã nhập.');
          valid = false;
          break;
        }
      }
    }

    if (valid) setError(form, input, '');
    return valid;
  }

  function showMessage(form, message, type) {
    var box = form.querySelector('[data-form-message]');
    if (!box) return;
    box.textContent = message;
    box.classList.remove('hidden', 'success', 'error');
    box.classList.add(type);
  }

  function handleSubmit(form, values) {
    var type = form.getAttribute('data-validate-form');

    if (type === 'contact') {
      showMessage(form, 'Gửi thành công! Cảm ơn ' + values.name + ', chúng tôi sẽ phản hồi qua email ' + values.email + ' trong vòng 24 giờ.', 'success');
      form.reset();
      return;
    }

    if (type === 'register-page' || type === 'register-modal') {
      var result = register({
        name: values.name,
        email: values.email,
        phone: values.phone,
        username: values.username,
        password: values.password
      });
      showMessage(form, result.message, result.ok ? 'success' : 'error');
      if (result.ok) {
        form.reset();
        if (window.AppUI) AppUI.showToast('Đăng ký tài khoản thành công', 'success');
        if (type === 'register-modal' && window.AppUI) AppUI.switchAuthTab('login');
      }
      return;
    }

    if (type === 'login') {
      var loginResult = login(values.username, values.password);
      showMessage(form, loginResult.message, loginResult.ok ? 'success' : 'error');
      if (loginResult.ok) {
        form.reset();
        if (window.AppUI) AppUI.showToast(loginResult.message, 'success');
        if (window.AppUI) AppUI.closeModal();
      }
      return;
    }

    if (type === 'checkout') {
      if (!Cart.getItemCount()) {
        showMessage(form, 'Giỏ hàng của bạn đang trống. Vui lòng thêm sản phẩm trước khi đặt hàng.', 'error');
        return;
      }
      var code = 'TZ' + Date.now().toString().slice(-8);
      var orders = readStorage(ORDERS_KEY, []);
      if (!Array.isArray(orders)) orders = [];
      orders.push({
        code: code,
        customer: values.name,
        phone: values.phone,
        email: values.email,
        address: values.address,
        note: values.note,
        total: Cart.getTotal(),
        items: Cart.getDetailedItems().map(function (item) {
          return { id: item.id, name: item.product.name, qty: item.qty, price: item.product.price };
        }),
        createdAt: new Date().toISOString()
      });
      writeStorage(ORDERS_KEY, orders);
      Cart.clear();
      form.reset();
      showMessage(form, 'Đặt hàng thành công! Mã đơn hàng của bạn là ' + code + '. Chúng tôi sẽ liên hệ qua ' + values.phone + ' để xác nhận.', 'success');
      if (window.AppUI) AppUI.showToast('Đặt hàng thành công - ' + code, 'success');
    }
  }

  function initValidation() {
    document.querySelectorAll('form[data-validate-form]').forEach(function (form) {
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        var fields = form.querySelectorAll('[data-validate]');
        var valid = true;

        fields.forEach(function (input) {
          if (!validateField(form, input)) valid = false;
        });

        if (!valid) {
          showMessage(form, 'Vui lòng kiểm tra lại các thông tin được đánh dấu màu đỏ.', 'error');
          var firstInvalid = form.querySelector('.is-invalid');
          if (firstInvalid) firstInvalid.focus();
          return;
        }

        var values = {};
        fields.forEach(function (input) { values[input.name] = input.value.trim(); });
        var note = form.elements.note;
        if (note) values.note = note.value.trim();
        handleSubmit(form, values);
      });

      form.querySelectorAll('[data-validate]').forEach(function (input) {
        input.addEventListener('blur', function () { validateField(form, input); });
        input.addEventListener('input', function () {
          if (input.classList.contains('is-invalid')) validateField(form, input);
        });
        input.addEventListener('change', function () { validateField(form, input); });
      });
    });
  }

  window.Account = {
    getUsers: getUsers,
    getSession: getSession,
    login: login,
    register: register,
    logout: logout
  };

  window.AppValidation = { init: initValidation, validateField: validateField };
})();
