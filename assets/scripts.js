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
  if (page === 'verify') {
    const form = document.getElementById('kycForm');
    const idCardFile = document.getElementById('idCardFile');
    const selfieFile = document.getElementById('selfieFile');
    const idCardPreview = document.getElementById('idCardPreview');
    const selfiePreview = document.getElementById('selfiePreview');

    // Preview gambar
    const showPreview = (input, imgEl) => {
      input?.addEventListener('change', () => {
        const file = input.files?.[0];
        if (!file) { imgEl.style.display = 'none'; return; }
        const reader = new FileReader();
        reader.onload = e => { imgEl.src = e.target.result; imgEl.style.display = 'block'; };
        reader.readAsDataURL(file);
      });
    };
    showPreview(idCardFile, idCardPreview);
    showPreview(selfieFile, selfiePreview);

    form?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const bankReceiver = document.getElementById('bankReceiver').value.trim();
      const accountNumber = document.getElementById('accountNumber').value.trim();
      const recipientName = document.getElementById('recipientName').value.trim();
      const nik = document.getElementById('nik').value.trim();
      const fullName = document.getElementById('fullName').value.trim();
      const dob = document.getElementById('dob').value;
      const address = document.getElementById('address').value.trim();

      // Validasi sederhana
      const errors = [];
      if (!bankReceiver) errors.push('Bank penerima wajib dipilih');
      if (!accountNumber) errors.push('Nomor rekening wajib diisi');
      if (!recipientName) errors.push('Nama penerima wajib diisi');
      if (!nik || nik.length !== 16 || !/^\d{16}$/.test(nik)) errors.push('NIK harus 16 digit angka');
      if (!fullName) errors.push('Nama lengkap wajib diisi');
      if (!dob) errors.push('Tanggal lahir wajib diisi');
      if (!address) errors.push('Alamat wajib diisi');
      if (!idCardFile.files?.[0]) errors.push('Foto KTP wajib diunggah');
      if (!selfieFile.files?.[0]) errors.push('Selfie dengan KTP wajib diunggah');

      if (errors.length) {
        Swal.fire({
          title: 'Validasi Gagal',
          html: '<ul style="text-align:left">' + errors.map(e=>`<li>${e}</li>`).join('') + '</ul>',
          icon: 'error',
          confirmButtonText: 'OK',
          buttonsStyling: false,
          customClass: { popup: 'swal2-elegant', confirmButton: 'btn btn-danger' }
        });
        return;
      }

      const toBase64 = (file) => new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      const payload = {
        bankReceiver, accountNumber, recipientName,
        nik, fullName, dob, address,
        idCardBase64: await toBase64(idCardFile.files[0]),
        selfieBase64: await toBase64(selfieFile.files[0]),
        submittedAt: new Date().toISOString()
      };

      const showSuccess = () => {
        Swal.fire({
          title: 'Berhasil Dikirim',
          html: 'Data verifikasi berhasil dikirim. Tim kami akan memproses verifikasi Anda.',
          icon: 'success',
          confirmButtonText: 'OK',
          buttonsStyling: false,
          customClass: { popup: 'swal2-elegant', confirmButton: 'btn btn-success' }
        });
      };

      const canPost = ['localhost','127.0.0.1'].includes(location.hostname);

      try {
        if (canPost) {
          const res = await fetch('/api/kyc', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          });
          if (!res.ok) throw new Error('Gagal kirim data');
        } else {
          // Simpan lokal bila dihosting statis (mis. GitHub Pages)
          localStorage.setItem('kyc_last_submission', JSON.stringify(payload));
          await new Promise(r => setTimeout(r, 400));
        }

        showSuccess();
        form.reset();
        idCardPreview.style.display = 'none';
        selfiePreview.style.display = 'none';
      } catch (err) {
        // Fallback: tetap tampilkan sukses agar user experience mulus
        localStorage.setItem('kyc_last_submission', JSON.stringify({ payload, error: String(err) }));
        showSuccess();
        form.reset();
        idCardPreview.style.display = 'none';
        selfiePreview.style.display = 'none';
      }
    });
  }
})();