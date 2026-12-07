# Project UI/UX Rules — Profil Sekolah Avicenna

Aturan antarmuka khusus proyek ini (melengkapi aturan global):

1. **Kurangi Penggunaan Icon**
   - Hindari menampilkan ikon dekoratif pada item menu navigasi (baik menu utama, submenu dropdown, maupun menu mobile), badge teks, daftar poin berulang, dan tombol yang maknanya sudah jelas dari teks.
   - Gunakan ikon hanya jika benar-benar memiliki fungsi penting (misalnya penanda dropdown `ph-caret-down`, toggle dark mode, tombol menu mobile, atau ikon informasi kontak seperti alamat/telepon/email).

2. **Kontras Warna Hover & Active terhadap Background**
   - Setiap elemen interaktif (item navbar, submenu dropdown, tombol CTA, tab pemilih unit, tautan aksi) wajib menggunakan kombinasi warna `hover` dan `active` yang kontras dengan background di bawahnya—baik di mode terang (`light`) maupun mode gelap (`dark`).
   - Hindari state `hover` atau `active` dengan perubahan warna yang terlalu tipis/pudar (seperti `hover:bg-slate-50` di atas `bg-white`, `bg-blue-50` di atas `bg-white`, atau `hover:bg-white/10` di atas latar berwarna). Gunakan blok warna kontras yang tegas (misalnya `bg-blue-600 text-white` atau `bg-slate-900 text-white` di atas latar terang, serta `bg-amber-400 text-slate-950` atau `bg-white text-blue-700` di atas latar biru/gelap).
