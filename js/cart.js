
// Cart data: load saved items when the page opens
const cart = JSON.parse(localStorage.getItem("thendralCart")) || [];

// Add product to cart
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

    saveCart();
    renderCart();
}

// Remove product from cart
function removeFromCart(id) {
    const index = cart.findIndex(item => item.id === id);

    if (index !== -1) {
        cart.splice(index, 1);
        saveCart();
        renderCart();
    }
}

// Clear all cart items
function clearCart() {
    cart.length = 0;
    saveCart();
    renderCart();
}

// Save cart between pages
function saveCart() {
    localStorage.setItem("thendralCart", JSON.stringify(cart));
}

// Calculate total price
function getCartTotal() {
    let total = 0;

    for (let i = 0; i < cart.length; i++) {
        total += cart[i].price * cart[i].qty;
    }

    return total;
}

// Display cart information
function renderCart() {
    const count = cart.reduce((total, item) => total + item.qty, 0);
    const total = getCartTotal();

    const countElement = document.getElementById("cart-count");
    const headerTotal = document.getElementById("cart-total");
    const cartTotal = document.getElementById("cartTotal");
    const grandTotal = document.getElementById("cartGrandTotal");

    if (countElement) {
        countElement.textContent = count;
    }

    const formattedTotal = "₹" + total.toFixed(2);

    if (headerTotal) {
        headerTotal.textContent = formattedTotal;
    }

    if (cartTotal) {
        cartTotal.textContent = formattedTotal;
    }

    if (grandTotal) {
        grandTotal.textContent = formattedTotal;
    }

    // Display cart items on cart.html
    const cartItems = document.getElementById("cartItems");

    if (!cartItems) return;

    cartItems.innerHTML = "";

    if (cart.length === 0) {
        const message = document.createElement("p");
        message.textContent = "Your cart is empty.";
        cartItems.appendChild(message);
        return;
    }

    cart.forEach(item => {
        const row = document.createElement("div");
        row.className = "cart-item";

        const details = document.createElement("div");
        details.className = "cart-item-details";

        const name = document.createElement("h3");
        name.textContent = item.name;

        const price = document.createElement("p");
        price.textContent = "₹" + item.price + " × " + item.qty;

        const subtotal = document.createElement("p");
        subtotal.textContent =
            "Subtotal: ₹" + (item.price * item.qty).toFixed(2);

        const removeButton = document.createElement("button");
        removeButton.type = "button";
        removeButton.className = "remove-btn";
        removeButton.textContent = "Remove";

        removeButton.addEventListener("click", () => {
            removeFromCart(item.id);
        });

        details.append(name, price, subtotal);
        row.append(details, removeButton);
        cartItems.appendChild(row);
    });
}

// Update cart when the page loads
document.addEventListener("DOMContentLoaded", renderCart);
