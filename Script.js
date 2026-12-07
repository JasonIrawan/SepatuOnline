const CART_KEY = "sneakerstore_cart";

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

function updateBadge() {
    const jumlahEl = document.getElementById("jumlah");
    if (!jumlahEl) return;

    const cart = ambilKeranjang();
    const total = cart.reduce((sum, item) => sum + (Number(item.qty) || 0), 0);
    jumlahEl.textContent = total;
}

document.addEventListener("DOMContentLoaded", () => {
    updateBadge();

    const produkList = document.querySelector(".produk-list");
    if (produkList) {
        const originalContent = produkList.innerHTML;

        produkList.innerHTML = Array(3)
            .fill(
                `
                <div class="skeleton-card">
                    <div class="skeleton-box skeleton-img"></div>
                    <div class="skeleton-box skeleton-title"></div>
                    <div class="skeleton-box skeleton-price"></div>
                    <div class="skeleton-box skeleton-btn"></div>
                </div>
                `
            )
            .join("");

        setTimeout(() => {
            produkList.innerHTML = originalContent;
        }, 600);
    }

    document.addEventListener("click", (e) => {
        const btn = e.target.closest(".add-to-cart");
        if (!btn) return;

        const card = btn.closest(".produk-item");
        const name =
            btn.dataset.name?.trim() ||
            card?.querySelector("h3")?.textContent?.trim() ||
            "Produk";
        const price = Number(btn.dataset.price) || 0;
        const image = card?.querySelector("img")?.getAttribute("src") || "";

        const cart = ambilKeranjang();
        const itemIndex = cart.findIndex((item) => item.name === name);

        if (itemIndex !== -1) {
            cart[itemIndex].qty = (Number(cart[itemIndex].qty) || 0) + 1;
        } else {
            cart.push({
                name,
                price,
                image,
                qty: 1
            });
        }

        simpanKeranjang(cart);
        updateBadge();
    });
});