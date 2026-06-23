// ============================================================
// SYSTEM AUTHENTICATION
// ============================================================
function checkLogin(credentials) {
  try {
    const sheet = getOrCreateSheet('Config');
    const data = sheet.getDataRange().getValues();
    
    for (let i = 1; i < data.length; i++) {
      if (data[i][0] === credentials.email && 
          data[i][1] === credentials.password && 
          data[i][2] === 'Aktif') {
        
        writeAuditLog('LOGIN', credentials.email, 'Login berhasil');
        return response(true, 'Login Berhasil', { email: data[i][0], role: data[i][3] });
      }
    }
    
    writeAuditLog('FAILED_LOGIN', credentials.email, 'Upaya login gagal');
    return response(false, 'Email atau password salah', null);
  } catch(e) {
    return response(false, 'Gagal: ' + e.message, null);
  }
}

function registerUser(payload) {
  try {
    const email = String(payload && payload.email ? payload.email : '').trim().toLowerCase();
    const password = String(payload && payload.password ? payload.password : '');

    if (!email || !password) {
      return response(false, 'Email dan password wajib diisi', null);
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return response(false, 'Format email tidak valid', null);
    }

    if (password.length < 6) {
      return response(false, 'Password minimal 6 karakter', null);
    }

    const sheet = getOrCreateSheet('Config');
    const data = sheet.getDataRange().getValues();
    const emailCol = data[0].indexOf('Email');

    for (let i = 1; i < data.length; i++) {
      if (String(data[i][emailCol] || '').trim().toLowerCase() === email) {
        return response(false, 'Email sudah terdaftar. Silakan login.', null);
      }
    }

    sheet.appendRow([email, password, 'Aktif', 'User']);
    writeAuditLog('REGISTER_USER', email, 'Akun pemain baru dibuat');
    return response(true, 'Registrasi berhasil. Silakan login.', { email: email, role: 'User' });
  } catch(e) {
    return response(false, 'Gagal: ' + e.message, null);
  }
}
