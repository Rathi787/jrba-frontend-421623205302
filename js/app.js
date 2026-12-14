
let allProducts = [];
let selectedCategory = "All";

const productGrid = document.getElementById("product-grid");
const searchInput = document.getElementById("search-input");
const resultCount = document.getElementById("result-count");
const filterButtons = document.getElementById("filter-buttons");
const statusMessage = document.getElementById("status");

// Weight options based on product category
function getWeightOptions(product) {
    const category = product.category.toLowerCase();

    if (category === "millets" || category === "pulses") {
        return ["250 g", "500 g", "1 kg", "2 kg"];
    }

    if (category === "rice") {
        return ["500 g", "1 kg", "2 kg", "5 kg"];
    }

    if (category === "oils") {
        return ["100 ml", "250 ml", "500 ml", "1 L"];
    }

    if (category === "spices") {
        return ["50 g", "100 g", "250 g", "500 g"];
    }

    if (category === "snacks" || category === "nuts" || category === "seeds") {
        return ["100 g", "250 g", "500 g"];
    }

    if (category === "flours") {
        return ["250 g", "500 g", "1 kg"];
    }

    return ["250 g", "500 g", "1 kg"];
}

// Calculate price based on selected weight
function getPriceMultiplier(weight) {
    const value = parseFloat(weight);

    if (weight.includes("ml")) return value / 1000;
    if (weight.includes(" L")) return value;
    if (weight.includes("kg")) return value;

    return value / 1000;
}

// Load products
async function loadProducts() {
    try {
        const response = await fetch("data/products.json");

        if (!response.ok) {
            throw new Error("Products could not be loaded");
        }

        allProducts = await response.json();

        createCategoryButtons();
        displayProducts();

    } catch (error) {
        productGrid.innerHTML = "<p>Unable to load products.</p>";
        console.error(error);
    }
}

// Create category buttons
function createCategoryButtons() {
    const categories = [
        "All",
        ...new Set(allProducts.map(product => product.category))
    ];

    filterButtons.innerHTML = "";

    categories.forEach(category => {
        const button = document.createElement("button");

        button.textContent = category;

        // Important: CSS styling class
        button.className = "category-btn";

        if (category === selectedCategory) {
            button.classList.add("active");
        }

        button.addEventListener("click", () => {
            selectedCategory = category;
            createCategoryButtons();
            displayProducts();
        });

        filterButtons.appendChild(button);
    });
}

// Display products
function displayProducts() {
    if (!productGrid) return;

    const searchText = searchInput.value.toLowerCase();

    const filteredProducts = allProducts.filter(product => {
        const matchesSearch =
            product.name.toLowerCase().includes(searchText);

        const matchesCategory =
            selectedCategory === "All" ||
            product.category === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    productGrid.innerHTML = "";

    resultCount.textContent =
        `${filteredProducts.length} products found`;

    filteredProducts.forEach(product => {
        const cart = getCart();
        const weights = getWeightOptions(product);

        const card = document.createElement("article");
        card.className = "product-card";

        // Product image
        const image = document.createElement("img");
        image.className = "product-image";
        image.src = product.image;
        image.alt = product.name;

        // Product details
        const details = document.createElement("div");
        details.className = "product-info";

        const name = document.createElement("h3");
        name.textContent = product.name;

        const category = document.createElement("p");
        category.className = "product-category";
        category.textContent = product.category;

        // Weight selection
        const weightLabel = document.createElement("label");
        weightLabel.textContent = "Select Weight / Size";

        const weightSelect = document.createElement("select");
        weightSelect.className = "weight-select";

        weights.forEach(weight => {
            const option = document.createElement("option");
            option.value = weight;
            option.textContent = weight;
            weightSelect.appendChild(option);
        });

        // Price
        const price = document.createElement("h3");
        price.className = "product-price";

        function updatePrice() {
            const multiplier = getPriceMultiplier(weightSelect.value);
            const selectedPrice = product.price * multiplier;

            price.textContent = `₹${selectedPrice.toFixed(2)}`;
        }

        weightSelect.addEventListener("change", updatePrice);
        updatePrice();

        // Cart actions
        const actions = document.createElement("div");
        actions.className = "product-actions";

        const selectedWeight = weightSelect.value;

        const cartItem = cart.find(item =>
            item.id === product.id &&
            item.weight === selectedWeight
        );

        const quantity = cartItem ? cartItem.quantity : 0;

        if (product.stock === false) {
            const outOfStock = document.createElement("p");
            outOfStock.textContent = "Out of Stock";
            actions.appendChild(outOfStock);

        } else if (quantity > 0) {
            const added = document.createElement("span");
            added.className = "added-label";
            added.textContent = "✓ Added to Cart";

            const controls = document.createElement("div");
            controls.className = "quantity-controls";

            const minus = document.createElement("button");
            minus.textContent = "−";

            const count = document.createElement("span");
            count.className = "quantity-number";
            count.textContent = quantity;

            const plus = document.createElement("button");
            plus.textContent = "+";

            minus.addEventListener("click", () => {
                changeQuantity(product.id, -1, selectedWeight);
                displayProducts();
            });

            plus.addEventListener("click", () => {
                changeQuantity(product.id, 1, selectedWeight);
                displayProducts();
            });

            controls.append(minus, count, plus);
            actions.append(added, controls);

        } else {
            const addButton = document.createElement("button");
            addButton.className = "add-btn";
            addButton.textContent = "Add to Cart";

            addButton.addEventListener("click", () => {
                const multiplier =
                    getPriceMultiplier(weightSelect.value);

                addToCart(
                    product.id,
                    weightSelect.value,
                    product.price * multiplier
                );

                displayProducts();
            });

            actions.appendChild(addButton);
        }

        details.append(
            name,
            category,
            weightLabel,
            weightSelect,
            price,
            actions
        );

        card.append(image, details);
        productGrid.appendChild(card);
    });
}

// Search products
if (searchInput) {
    searchInput.addEventListener("input", displayProducts);
}

// Refresh products when cart changes
document.addEventListener("cartUpdated", displayProducts);

// Start application
loadProducts();
