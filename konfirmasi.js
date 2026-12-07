const CART_KEY = "sneakerstore_cart";

function formatRupiah(angka) {
    return "Rp " + Number(angka || 0).toLocaleString("id-ID");
}

function ambilKeranjang() {
    try {
        const data = localStorage.getItem(CART_KEY);
        const parsed = data ? JSON.parse(data) : [];
        return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
        console.error("Gagal membaca keranjang:", err);
        return [];
    }
}

function renderRingkasan() {
    const jumlahEl = document.getElementById("jumlah");
    const checkoutListEl = document.getElementById("checkout-list");
    const checkoutQtyEl = document.getElementById("checkout-qty");
    const checkoutHargaEl = document.getElementById("checkout-harga");
    const btnPesan = document.getElementById("btn-pesan");

    const cart = ambilKeranjang();
    const totalQty = cart.reduce((sum, item) => sum + (Number(item.qty) || 0), 0);
    const totalHarga = cart.reduce(
        (sum, item) => sum + (Number(item.price) || 0) * (Number(item.qty) || 0),
        0
    );

    if (jumlahEl) jumlahEl.textContent = totalQty;
    if (checkoutQtyEl) checkoutQtyEl.textContent = totalQty;
    if (checkoutHargaEl) checkoutHargaEl.textContent = formatRupiah(totalHarga);

    if (!checkoutListEl) return;

    if (cart.length === 0) {
        checkoutListEl.innerHTML =
            '<div class="cart-kosong"><p>Keranjang kamu masih kosong.</p><a href="index.html#produk">Lihat produk</a></div>';
        if (btnPesan) btnPesan.disabled = true;
        return;
    }

    if (btnPesan) btnPesan.disabled = false;

    checkoutListEl.innerHTML = cart
        .map((item) => {
            const qty = Number(item.qty) || 1;
            const price = Number(item.price) || 0;
            const subtotal = price * qty;

            return `
            <div class="cart-item">
                <img src="${item.image || "Nike.jpg"}" alt="${item.name || "Produk"}">
                <div class="cart-item-info">
                    <h3>${item.name || "Produk"}</h3>
                    <p>${formatRupiah(price)} x ${qty}</p>
                    <small>Subtotal: ${formatRupiah(subtotal)}</small>
                </div>
            </div>
            `;
        })
        .join("");
}

document.addEventListener("DOMContentLoaded", () => {
    renderRingkasan();

    const formKonfirmasi = document.getElementById("form-konfirmasi");
    if (!formKonfirmasi) return;

    formKonfirmasi.addEventListener("submit", (e) => {
        e.preventDefault();

        const cart = ambilKeranjang();
        if (cart.length === 0) {
            alert("Keranjang masih kosong. Silakan pilih produk terlebih dahulu.");
            window.location.href = "index.html#produk";
            return;
        }

        const nama = document.getElementById("nama")?.value.trim();
        const nohp = document.getElementById("nohp")?.value.trim();
        const alamat = document.getElementById("alamat")?.value.trim();
        const metode = document.getElementById("metode")?.value;

        if (!nama || !nohp || !alamat || !metode) {
            alert("Harap lengkapi semua data pengiriman.");
            return;
        }

        const totalHarga = cart.reduce(
            (sum, item) => sum + (Number(item.price) || 0) * (Number(item.qty) || 0),
            0
        );

        alert(
            `Terima kasih, ${nama}!\nPesanan sebesar ${formatRupiah(totalHarga)} (${metode.toUpperCase()}) berhasil dibuat.`
        );

        localStorage.removeItem(CART_KEY);
        window.location.href = "index.html";
    });
});
