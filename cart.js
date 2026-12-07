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

function simpanKeranjang(cart) {
    try {
        localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch (err) {
        console.error("Gagal menyimpan keranjang:", err);
    }
}

function renderKeranjang() {
    const jumlahEl = document.getElementById("jumlah");
    const cartListEl = document.getElementById("cart-list");
    const totalQtyEl = document.getElementById("total-qty");
    const totalHargaEl = document.getElementById("total-harga");

    const cart = ambilKeranjang();
    const totalQty = cart.reduce((sum, item) => sum + (Number(item.qty) || 0), 0);
    const totalHarga = cart.reduce(
        (sum, item) => sum + (Number(item.price) || 0) * (Number(item.qty) || 0),
        0
    );

    if (jumlahEl) jumlahEl.textContent = totalQty;
    if (totalQtyEl) totalQtyEl.textContent = totalQty;
    if (totalHargaEl) totalHargaEl.textContent = formatRupiah(totalHarga);

    if (!cartListEl) return;

    if (cart.length === 0) {
        cartListEl.innerHTML =
            '<div class="cart-kosong"><p>Keranjang kamu masih kosong</p><a href="index.html#produk">Lihat produk</a></div>';
        return;
    }

    cartListEl.innerHTML = cart
        .map((item, index) => {
            const qty = Number(item.qty) || 1;
            const price = Number(item.price) || 0;
            const subtotal = price * qty;

            return `
            <div class="cart-item" data-index="${index}">
                <img src="${item.image || "Nike.jpg"}" alt="${item.name || "Produk"}">
                <div class="cart-item-info">
                    <h3>${item.name || "Produk"}</h3>
                    <p>${formatRupiah(price)}</p>
                    <small>Subtotal: ${formatRupiah(subtotal)}</small>
                </div>
                <div class="cart-item-actions">
                    <button type="button" class="qty-btn" data-action="minus">-</button>
                    <span class="item-qty">${qty}</span>
                    <button type="button" class="qty-btn" data-action="plus">+</button>
                    <button type="button" class="hapus-btn" data-action="hapus">Hapus</button>
                </div>
            </div>
            `;
        })
        .join("");
}

document.addEventListener("DOMContentLoaded", () => {
    renderKeranjang();

    document.addEventListener("click", (e) => {
        const btn = e.target.closest(".qty-btn, .hapus-btn");
        if (!btn) return;

        const cartListEl = document.getElementById("cart-list");
        if (!cartListEl || !cartListEl.contains(btn)) return;

        const itemEl = btn.closest(".cart-item");
        const index = Number(itemEl?.dataset.index);
        const action = btn.dataset.action;

        if (Number.isNaN(index) || index < 0 || !action) return;

        const cart = ambilKeranjang();
        if (!cart[index]) return;

        const currentQty = Number(cart[index].qty) || 1;

        if (action === "plus") {
            cart[index].qty = currentQty + 1;
        } else if (action === "minus") {
            const nextQty = currentQty - 1;
            if (nextQty <= 0) {
                cart.splice(index, 1);
            } else {
                cart[index].qty = nextQty;
            }
        } else if (action === "hapus") {
            cart.splice(index, 1);
        }

        simpanKeranjang(cart);
        renderKeranjang();
    });

    const checkoutBtn = document.getElementById("btn-checkout");
    if (checkoutBtn && checkoutBtn.tagName === "BUTTON") {
        checkoutBtn.addEventListener("click", () => {
            const cart = ambilKeranjang();
            if (cart.length === 0) {
                alert("Keranjang masih kosong");
                return;
            }
            window.location.href = "konfirmasi.html";
        });
    }
});
