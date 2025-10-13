// Utility
(function() {
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  const page = document.body.getAttribute('data-page');

  if (page === 'login') {
    const form = document.getElementById('loginForm');
    const alertEl = document.getElementById('loginAlert');
    if (form) {
      form.addEventListener('submit', function(e) {
        e.preventDefault();
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value.trim();
        if (username === 'beni1234' && password === 'beniaja1234') {
          sessionStorage.setItem('isAuthenticated', 'true');
          window.location.href = 'deposit.html';
        } else {
          alertEl.classList.remove('d-none');
        }
      });
    }
  }

  if (page === 'deposit') {
    const authed = sessionStorage.getItem('isAuthenticated') === 'true';
    if (!authed) {
      window.location.href = 'index.html';
      return;
    }

    const depositBtn = document.getElementById('depositBtn');
    const statusBadge = document.getElementById('statusBadge');
    if (depositBtn) {
      depositBtn.addEventListener('click', function() {
        // SweetAlert2 dengan tanda centang yang berkelas
        if (window.Swal) {
          Swal.fire({
            title: 'Deposit Berhasil',
            html: 'Deposite receive 2000$',
            icon: 'success',
            confirmButtonText: 'OK',
            buttonsStyling: false,
            customClass: {
              popup: 'swal2-elegant',
              confirmButton: 'btn btn-success'
            },
            allowOutsideClick: true,
            allowEscapeKey: true
          });
        }

        // Update badge status menjadi "Received"
        if (statusBadge) {
          statusBadge.classList.remove('bg-warning', 'text-dark');
          statusBadge.classList.add('bg-success');
          statusBadge.textContent = 'Received';
        }
      });
    }
  }
})();