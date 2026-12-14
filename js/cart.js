
const CART_KEY = "thendralOrganicsCart";

// GET CART
function getCart() {
    try {
        const cart = JSON.parse(localStorage.getItem(CART_KEY));
        return Array.isArray(cart) ? cart : [];
    } catch {
        return [];
    }
}

// SAVE CART
function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));

    updateCartCount();
    updateHeaderCartTotal();

    document.dispatchEvent(new Event("cartUpdated"));
}

// TOAST
function showToast(message) {
    let toast = document.getElementById("toast-message");

    if (!toast) {
        toast = document.createElement("div");
        toast.id = "toast-message";
        toast.className = "toast-message";
        toast.setAttribute("role", "status");
        document.body.appendChild(toast);
    }

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(window.toastTimeout);

    window.toastTimeout = setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}

// ADD TO CART WITH WEIGHT
function addToCart(productId, weight, price) {
    const cart = getCart();

    const existing = cart.find(
        item => item.id === productId && item.weight === weight
    );

    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({
            id: productId,
            weight: weight,
            price: Number(price),
            quantity: 1
        });
    }

    saveCart(cart);
    showToast(`${weight} added to cart!`);
    displayCart();
}

// CART COUNT
function updateCartCount() {
    const countElement = document.getElementById("cart-count");

    if (!countElement) return;

    const totalItems = getCart().reduce(
        (total, item) => total + item.quantity,
        0
    );

    countElement.textContent = totalItems;
}

// CHANGE QUANTITY BY PRODUCT AND WEIGHT
function changeQuantity(productId, change, weight = null) {
    const cart = getCart();

    const item = cart.find(item =>
        item.id === productId &&
        (weight === null || item.weight === weight)
    );

    if (!item) return;

    item.quantity += change;

    const updatedCart = cart.filter(
        item => item.quantity > 0
    );

    saveCart(updatedCart);
    displayCart();
}

// REMOVE PRODUCT BY WEIGHT
function removeFromCart(productId, weight = null) {
    const updatedCart = getCart().filter(item =>
        !(item.id === productId &&
          (weight === null || item.weight === weight))
    );

    saveCart(updatedCart);
    displayCart();

    showToast("Product removed from cart!");
}

// CLEAR ALL
function clearCart() {
    if (getCart().length === 0) {
        showToast("Your cart is already empty!");
        return;
    }

    if (!confirm("Are you sure you want to clear your cart?")) {
        return;
    }

    saveCart([]);
    displayCart();

    showToast("All products removed!");
}

// DISPLAY CART
async function displayCart() {
    const cartItemsElement = document.getElementById("cartItems");
    const cartTotalElement = document.getElementById("cartTotal");
    const grandTotalElement = document.getElementById("cartGrandTotal");

    if (!cartItemsElement || !cartTotalElement) return;

    try {
        const response = await fetch("data/products.json");

        if (!response.ok) {
            throw new Error("Products could not be loaded");
        }

        const products = await response.json();
        const cart = getCart();

        cartItemsElement.innerHTML = "";

        let total = 0;

        if (cart.length === 0) {
            cartItemsElement.innerHTML = `
                <div class="empty-cart">
                    <h2>Your cart is empty 🛒</h2>
                    <p>Explore our products and add your favourites.</p>
                    <a href="index.html#products" class="primary-btn">
                        Shop Now
                    </a>
                </div>
            `;

            cartTotalElement.textContent = "₹0.00";

            if (grandTotalElement) {
                grandTotalElement.textContent = "₹0.00";
            }

            return;
        }

        cart.forEach(item => {
            const product = products.find(
                p => p.id === item.id
            );

            if (!product) return;

            const itemPrice = Number(item.price ?? product.price);
            const subtotal = itemPrice * item.quantity;

            total += subtotal;

            const row = document.createElement("div");
            row.className = "cart-item";

            // IMAGE
            const image = document.createElement("img");
            image.src = product.image;
            image.alt = product.name;

            // DETAILS
            const details = document.createElement("div");

            const name = document.createElement("h3");
            name.textContent = product.name;

            const weight = document.createElement("p");
            weight.textContent = `Weight: ${item.weight || "Standard"}`;

            const price = document.createElement("p");
            price.textContent = `Price: ₹${itemPrice.toFixed(2)}`;

            const subtotalText = document.createElement("p");
            subtotalText.textContent = `Subtotal: ₹${subtotal.toFixed(2)}`;

            details.append(name, weight, price, subtotalText);

            // QUANTITY
            const controls = document.createElement("div");
            controls.className = "quantity-controls";

            const minus = document.createElement("button");
            minus.type = "button";
            minus.textContent = "−";

            minus.addEventListener("click", () => {
                changeQuantity(item.id, -1, item.weight);
            });

            const count = document.createElement("span");
            count.className = "quantity-number";
            count.textContent = item.quantity;

            const plus = document.createElement("button");
            plus.type = "button";
            plus.textContent = "+";

            plus.addEventListener("click", () => {
                changeQuantity(item.id, 1, item.weight);
            });

            controls.append(minus, count, plus);

            // REMOVE
            const remove = document.createElement("button");
            remove.type = "button";
            remove.className = "remove-btn";
            remove.textContent = "Remove";

            remove.addEventListener("click", () => {
                removeFromCart(item.id, item.weight);
            });

            row.append(image, details, controls, remove);
            cartItemsElement.appendChild(row);
        });

        cartTotalElement.textContent = `₹${total.toFixed(2)}`;

        if (grandTotalElement) {
            grandTotalElement.textContent = `₹${total.toFixed(2)}`;
        }

    } catch (error) {
        cartItemsElement.textContent =
            "Unable to load your cart. Please try again.";

        console.error("Cart display error:", error);
    }
}

// HEADER TOTAL
async function updateHeaderCartTotal() {
    const totalElement = document.getElementById("cart-total");

    if (!totalElement) return;

    try {
        const response = await fetch("data/products.json");

        if (!response.ok) {
            throw new Error("Products could not be loaded");
        }

        const products = await response.json();
        const cart = getCart();

        const total = cart.reduce((sum, item) => {
            const product = products.find(p => p.id === item.id);

            const price = Number(item.price ?? product?.price ?? 0);

            return sum + price * item.quantity;
        }, 0);

        totalElement.textContent = total.toFixed(2);

    } catch (error) {
        console.error("Header cart total error:", error);
    }
}

// PAGE LOAD
document.addEventListener("DOMContentLoaded", () => {
    updateCartCount();
    updateHeaderCartTotal();
    displayCart();
});
