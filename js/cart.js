
const cart = [];

function addToCart(product) {
    const existing = cart.find(item => item.id === product.id);

    if (existing) {
        existing.qty = existing.qty + 1;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            qty: 1
        });
    }

    renderCart();
}

function removeFromCart(id) {
    const index = cart.findIndex(item => item.id === id);

    if (index !== -1) {
        cart.splice(index, 1);
        renderCart();
    }
}

function getCartTotal() {
    let total = 0;

    for (let i = 0; i < cart.length; i++) {
        total += cart[i].price * cart[i].qty;
    }

    return total;
}

function renderCart() {
    const count = cart.reduce((total, item) => total + item.qty, 0);

    document.getElementById("cart-count").textContent = count;

    document.getElementById("cart-total").textContent =
        "₹" + getCartTotal().toFixed(2);
}
