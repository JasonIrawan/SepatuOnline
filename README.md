# 🏀 SneakerStore — E-commerce dengan AI Chatbot

Landing page toko sepatu dengan chatbot AI yang terintegrasi dengan Langflow.

## ✨ Fitur

- 🛒 Shopping cart (localStorage)
- 💬 Chatbot AI untuk customer service
- 📱 Fully responsive
- ⚡ Deploy-ready ke Vercel

---

## 🚀 Deploy ke Vercel

### Prasyarat

Karena chatbot memanggil Langflow, kamu harus **expose Langflow ke internet** dulu.

#### Opsi 1: Gunakan ngrok (tercepat untuk testing)

1. Install [ngrok](https://ngrok.com/download)
2. Jalankan Langflow di komputer kamu (port 7860)
3. Buka terminal baru, jalankan:
   ```bash
   ngrok http 7860
   ```
4. Salin URL yang muncul (contoh: `https://xxxx-yyyy.ngrok-free.app`)

#### Opsi 2: Deploy Langflow ke cloud

- [Langflow Cloud](https://www.langflow.org/) (paling mudah)
- Deploy sendiri ke Railway, Render, atau Heroku

---

### Langkah Deploy

1. **Push project ke GitHub**

   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/USERNAME/REPO.git
   git push -u origin main
   ```

2. **Import ke Vercel**

   - Buka [vercel.com/new](https://vercel.com/new)
   - Pilih repository kamu
   - Klik **Deploy**

3. **Set Environment Variables di Vercel**

   Setelah deploy, buka:
   - **Settings** → **Environment Variables**
   - Tambahkan 2 variabel ini:

   | Key                | Value                                                |
   |--------------------|------------------------------------------------------|
   | `LANGFLOW_URL`     | `https://xxxx.ngrok-free.app/api/v1/run/c07eff61...` |
   | `LANGFLOW_API_KEY` | `sk-SLArmlv_JDYYEaOxAGTXNtrtPogRaYaoscdF9BdcgI0`      |

   > ⚠️ Ganti URL dengan ngrok/cloud URL kamu!

4. **Redeploy**

   Klik **Deployments** → titik 3 di deployment terakhir → **Redeploy**

5. **✅ Selesai!**

   Chatbot sekarang bisa online 24/7 (selama Langflow juga online).

---

## 🧪 Testing Lokal

Jika ingin test dengan Vercel Dev Server:

1. Install Vercel CLI:
   ```bash
   npm i -g vercel
   ```

2. Buat file `.env.local`:
   ```bash
   LANGFLOW_URL=http://localhost:7860/api/v1/run/c07eff61-b87b-4d3e-9482-274be5964695
   LANGFLOW_API_KEY=sk-SLArmlv_JDYYEaOxAGTXNtrtPogRaYaoscdF9BdcgI0
   ```

3. Jalankan:
   ```bash
   vercel dev
   ```

4. Buka http://localhost:3000

---

## 📂 Struktur Project

```
UAS WEB/
├── api/
│   └── chat.js          # Serverless function (proxy ke Langflow)
├── Index.html           # Homepage
├── Keranjang.html       # Cart page
├── konfirmasi.html      # Checkout page
├── Script.js            # Cart logic
├── chatbot.js           # Chatbot widget
├── Style.css            # Main styles
├── vercel.json          # Vercel config
├── package.json         # Node.js config
└── .env.example         # Template env variables
```

---

## 🔒 Keamanan

- API key Langflow **TIDAK** disimpan di frontend
- Semua request ke Langflow melalui `/api/chat` (server-side)
- File `.env` sudah ada di `.gitignore`

---

## 📝 Notes

- Jika pakai ngrok free, URL akan berubah setiap restart. Update env variable di Vercel kalau itu terjadi.
- Untuk production, gunakan Langflow Cloud atau deploy sendiri ke server dengan domain tetap.

---

**Made with 💙 by Jason**
