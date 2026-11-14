# Alur Kerja Branch dan Pull Request

Alur ini dipakai agar setiap perubahan tercatat sebagai pull request, bukan commit langsung ke `main`. Tidak wajib untuk perubahan mendesak, tetapi jadikan default.

## Siklus singkat

```bash
git switch main
git pull origin main
git switch -c feat/nama-perubahan

# kerjakan perubahan
git add .
git commit -m "tambahkan ..."

git push -u origin feat/nama-perubahan
```

Setelah push, buka tautan yang muncul di terminal (atau bandingkan branch di GitHub) lalu buat pull request ke `main`. Template PR akan terisi otomatis.

## Penamaan branch

| Awalan | Dipakai untuk | Contoh |
|---|---|---|
| `feat/` | Fitur atau bagian baru | `feat/section-blog` |
| `fix/` | Perbaikan bug atau tampilan | `fix/menu-mobile-tertutup` |
| `content/` | Teks, project, sertifikat, CV | `content/project-baru` |
| `docs/` | Dokumentasi | `docs/alur-pr` |
| `chore/` | Tooling, dependensi, config | `chore/update-vite` |

## Aturan singkat

1. Satu pull request untuk satu tujuan. Perubahan yang tidak berhubungan dipisah.
2. Judul PR memakai kalimat perintah, sama seperti pesan commit: `tambahkan filter skill`, bukan `menambahkan`.
3. Jangan pernah push langsung ke `main` bila perubahan menyentuh lebih dari satu file.
4. Jalankan `npm run build` sebelum push. CI juga menjalankan langkah yang sama di setiap PR.
5. Jangan commit `dist/`, `node_modules/`, atau file `.log` (sudah diabaikan `.gitignore`).

## Yang terjadi setelah PR dibuka

1. Workflow `CI` di `.github/workflows/ci.yml` meng-install dependensi dan menjalankan build.
2. Perbaiki bila CI merah, lalu push lagi ke branch yang sama. PR ikut diperbarui.
3. Setelah hijau dan review selesai, pilih **Squash and merge** agar `main` tetap rapi satu commit per perubahan.
4. Hapus branch setelah merge.

## Deploy

Deploy masih manual dan tidak dijalankan oleh CI:

```bash
npm run deploy
```

Perintah itu membangun `dist` lalu mengirimnya ke branch `gh-pages`. Jalankan hanya dari `main` yang sudah bersih dan ter-update.

## Proteksi branch (disarankan, sekali saja)

Buka **Settings > Branches > Add branch protection rule** untuk `main`, lalu aktifkan:

- **Require a pull request before merging**
- **Require status checks to pass** dan pilih check `build`

Dengan begitu CI wajib hijau sebelum PR bisa di-merge.
