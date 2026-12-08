/* Bài 4 - Form đăng ký tài khoản sử dụng thư viện validator.js để bắt lỗi. */

(function () {
  "use strict";

  function setFieldState(inputEl, errorEl, message) {
    const group = inputEl ? inputEl.closest(".form-group") : null;
    if (errorEl) {
      errorEl.textContent = message || "";
    }
    if (group) {
      group.classList.toggle("has-error", Boolean(message));
      group.classList.toggle("has-success", !message);
    }
    return !message;
  }

  function validateEmail(emailEl, errEl) {
    const value = emailEl.value.trim();
    if (validator.isEmpty(value)) {
      return setFieldState(emailEl, errEl, "Vui lòng nhập email.");
    }
    if (!validator.isEmail(value)) {
      return setFieldState(emailEl, errEl, "Email không hợp lệ (vd: ten@gmail.com).");
    }
    return setFieldState(emailEl, errEl, "");
  }

  function validatePassword(passEl, errEl) {
    const value = passEl.value;
    if (validator.isEmpty(value)) {
      return setFieldState(passEl, errEl, "Vui lòng nhập mật khẩu.");
    }
    const isStrong = validator.isStrongPassword(value, {
      minLength: 6,
      minLowercase: 1,
      minUppercase: 1,
      minNumbers: 1,
      minSymbols: 1
    });
    if (!isStrong) {
      return setFieldState(
        passEl,
        errEl,
        "Mật khẩu tối thiểu 6 ký tự, phải có chữ hoa, chữ thường, số và ký tự đặc biệt."
      );
    }
    return setFieldState(passEl, errEl, "");
  }

  function validatePhone(phoneEl, errEl) {
    const value = phoneEl.value.trim();
    if (validator.isEmpty(value)) {
      return setFieldState(phoneEl, errEl, "Vui lòng nhập số điện thoại.");
    }
    const isValidPhone =
      validator.isNumeric(value, { no_symbols: true }) &&
      validator.isLength(value, { min: 10, max: 10 }) &&
      validator.matches(value, /^0[0-9]{9}$/);

    if (!isValidPhone) {
      return setFieldState(
        phoneEl,
        errEl,
        "Số điện thoại hợp lệ phải gồm đúng 10 chữ số và bắt đầu bằng số 0."
      );
    }
    return setFieldState(phoneEl, errEl, "");
  }

  function validateAge(ageEl, errEl) {
    const value = ageEl.value.trim();
    if (validator.isEmpty(value)) {
      return setFieldState(ageEl, errEl, "Vui lòng nhập tuổi.");
    }
    if (!validator.isInt(value, { min: 18, max: 120 })) {
      return setFieldState(ageEl, errEl, "Tuổi phải là số nguyên và từ 18 tuổi trở lên.");
    }
    return setFieldState(ageEl, errEl, "");
  }

  function validateAgree(agreeEl, errEl) {
    if (!agreeEl.checked) {
      return setFieldState(agreeEl, errEl, "Bạn cần đồng ý với điều khoản để tiếp tục.");
    }
    return setFieldState(agreeEl, errEl, "");
  }

  function initRegisterForm() {
    const form = document.getElementById("registerForm");
    if (!form) {
      return;
    }

    const emailEl = document.getElementById("regEmail");
    const passEl = document.getElementById("regPassword");
    const phoneEl = document.getElementById("regPhone");
    const ageEl = document.getElementById("regAge");
    const agreeEl = document.getElementById("regAgree");

    const errEmail = document.getElementById("errEmail");
    const errPass = document.getElementById("errPassword");
    const errPhone = document.getElementById("errPhone");
    const errAge = document.getElementById("errAge");
    const errAgree = document.getElementById("errAgree");
    const successBox = document.getElementById("registerSuccess");
    const togglePassBtn = document.getElementById("togglePassBtn");

    if (typeof window.validator === "undefined") {
      if (successBox) {
        successBox.classList.remove("hidden");
        successBox.textContent = "Không tải được thư viện validator.js.";
      }
      return;
    }

    if (togglePassBtn && passEl) {
      togglePassBtn.addEventListener("click", function () {
        const isHidden = passEl.type === "password";
        passEl.type = isHidden ? "text" : "password";
        togglePassBtn.textContent = isHidden ? "Ẩn" : "Hiện";
      });
    }

    emailEl.addEventListener("blur", function () {
      validateEmail(emailEl, errEmail);
    });
    passEl.addEventListener("blur", function () {
      validatePassword(passEl, errPass);
    });
    phoneEl.addEventListener("blur", function () {
      validatePhone(phoneEl, errPhone);
    });
    ageEl.addEventListener("blur", function () {
      validateAge(ageEl, errAge);
    });
    agreeEl.addEventListener("change", function () {
      validateAgree(agreeEl, errAgree);
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (successBox) {
        successBox.classList.add("hidden");
      }

      const okEmail = validateEmail(emailEl, errEmail);
      const okPass = validatePassword(passEl, errPass);
      const okPhone = validatePhone(phoneEl, errPhone);
      const okAge = validateAge(ageEl, errAge);
      const okAgree = validateAgree(agreeEl, errAgree);

      if (!okEmail || !okPass || !okPhone || !okAge || !okAgree) {
        if (window.Lab08UI) {
          window.Lab08UI.showToast("Vui lòng kiểm tra lại thông tin đăng ký.", "error");
        }
        return;
      }

      if (successBox) {
        successBox.textContent =
          "Đăng ký tài khoản thành công cho email: " + emailEl.value.trim() + "!";
        successBox.classList.remove("hidden");
      }

      if (window.Lab08UI) {
        window.Lab08UI.showToast("Đăng ký tài khoản thành công!", "success");
      }

      form.reset();
      form.querySelectorAll(".form-group").forEach(function (group) {
        group.classList.remove("has-success", "has-error");
      });
    });
  }

  window.Lab08Register = {
    init: initRegisterForm,
    validators: {
      validateEmail: validateEmail,
      validatePassword: validatePassword,
      validatePhone: validatePhone,
      validateAge: validateAge,
      validateAgree: validateAgree
    }
  };
})();
