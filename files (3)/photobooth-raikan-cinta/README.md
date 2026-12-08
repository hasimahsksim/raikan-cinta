# Photobooth Majlis Raikan Cinta – Alif & Izzahtul

## Langkah 1 – Sediakan Google Apps Script (simpan gambar ke Drive anda)
1. Buka https://script.google.com dan log masuk dengan akaun Google yang memiliki folder Drive tersebut.
2. Tekan **Projek baharu** (New project).
3. Padam semua kod yang ada, kemudian salin dan tampal seluruh isi fail `apps-script/Code.gs`.
4. Tekan ikon disket (Simpan).
5. Tekan **Deploy** (kanan atas) → **New deployment**.
6. Tekan ikon gear → pilih **Web app**.
7. **Execute as:** Me. **Who has access:** Anyone. Tekan **Deploy**.
8. Tekan **Authorize access**, pilih akaun anda. Jika muncul amaran "Google hasn't verified this app", tekan **Advanced** → **Go to (nama projek)** → **Allow**.
9. Salin **Web app URL** (berakhir dengan `/exec`).
10. Buka fail `config.js`, tampal pautan di antara tanda petikan: `UPLOAD_URL: "https://script.google.com/macros/s/.../exec"`.
11. Pastikan folder Drive anda ialah "Anyone with the link". Jika anda ubah skrip kemudian, buat **New deployment** semula dan guna pautan /exec baharu.

## Langkah 2 – Letak di GitHub Pages (percuma)
1. Buat akaun di https://github.com, tekan **New repository**, namakan contohnya `raikan-cinta`, pilih **Public**.
2. Tekan **uploading an existing file**, seret SEMUA fail dan folder dalam zip ini (index.html, app.js, style.css, config.js, manifest.json, sw.js, folder frames, folder icons), tekan **Commit changes**.
3. Pergi ke **Settings** → **Pages**. Di bawah *Branch* pilih `main` dan `/ (root)`, tekan **Save**.
4. Tunggu 1–2 minit. Pautan anda: `https://NAMA-ANDA.github.io/raikan-cinta/`. Kongsi pautan ini kepada tetamu (boleh buat kod QR).
5. Buka pautan sekali dengan internet supaya app tersimpan untuk guna luar talian.

## Langkah 3 – Pasang di telefon
- **Android / Windows (Chrome/Edge):** tekan butang **Pasang app** di skrin utama.
- **iPhone (Safari):** tekan butang Kongsi → **Tambah ke Skrin Utama**.

## Nota
- Gambar disimpan di Drive dengan nama `Raikan Cinta_<tarikh>_<masa>.jpg`.
- Tiada internet? Gambar disimpan dalam peranti dan dimuat naik automatik bila internet kembali.
- iPhone: butang "Simpan ke Foto" membuka menu Kongsi → pilih **Simpan Imej**.
- Jika anda tukar fail app selepas ia siap digunakan, tukar `V='rc-v1'` dalam `sw.js` kepada `rc-v2` supaya telefon ambil versi baharu.
