
// AI-assisted (ChatGPT), checked by me

let allProducts = [];
let selectedCategory = "All";

const productGrid = document.getElementById("product-grid");
const searchInput = document.getElementById("search-input");
const resultCount = document.getElementById("result-count");
const filterButtons = document.getElementById("filter-buttons");
const statusMessage = document.getElementById("status");

// Format price in Indian currency
function formatPrice(amount) {
    return Number(amount).toLocaleString("en-IN", {
        style: "currency",
        currency: "INR"
    });
}

// Load products from JSON
async function loadProducts() {
    try {
        statusMessage.textContent = "Loading products...";

        const response = await fetch("data/products.json");

        if (!response.ok) {
            throw new Error("Products could not be loaded");
        }

        const products = await response.json();

        if (!Array.isArray(products)) {
            throw new Error("Invalid product data");
        }

        allProducts = products;

        createCategoryButtons();
        displayProducts();

        statusMessage.textContent = "";

    } catch (error) {
        statusMessage.textContent =
            "Sorry, products could not be loaded. Please refresh.";

        productGrid.innerHTML = "";
        resultCount.textContent = "";

        console.error("Product loading error:", error);
    }
}

// Create category buttons
function createCategoryButtons() {
    const categories = [
        "All",
        "Millets",
        "Oils",
        "Spices",
        "Snacks"
    ];

    filterButtons.innerHTML = "";

    categories.forEach(category => {
        const button = document.createElement("button");

        button.type = "button";
        button.textContent = category;
        button.className = "category-btn";

        button.setAttribute(
            "aria-pressed",
            String(category === selectedCategory)
        );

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

// Display filtered products
function displayProducts() {
    const searchText = searchInput.value.trim().toLowerCase();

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
        `Showing ${filteredProducts.length} of ${allProducts.length} products`;

    if (filteredProducts.length === 0) {
        productGrid.textContent =
            "No products match your search.";
        return;
    }

    filteredProducts.forEach(product => {
        const card = document.createElement("article");
        card.className = "product-card";

        const image = document.createElement("img");
        image.className = "product-image";
        image.src =
            `https://placehold.co/300x200?text=${product.id}`;
        image.alt = product.name;

        const details = document.createElement("div");
        details.className = "product-info";

        const name = document.createElement("h3");
        name.textContent = product.name;

        const category = document.createElement("p");
        category.className = "product-category";
        category.textContent = product.category;

        const price = document.createElement("p");
        price.className = "product-price";
        price.textContent = formatPrice(product.price);

        const actions = document.createElement("div");
        actions.className = "product-actions";

        if (product.inStock === false) {
            const stockMessage = document.createElement("p");
            stockMessage.className = "stock-status out";
            stockMessage.textContent = "Out of stock";

            const button = document.createElement("button");
            button.type = "button";
            button.className = "add-btn";
            button.textContent = "Add to cart";
            button.disabled = true;

            actions.append(stockMessage, button);

        } else {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "add-btn";
            button.textContent = "Add to cart";

            button.addEventListener("click", () => {
                addToCart(product);
            });

            actions.appendChild(button);
        }

        details.append(name, category, price, actions);
        card.append(image, details);

        productGrid.appendChild(card);
    });
}

// Search products while typing
searchInput.addEventListener("input", displayProducts);

// Start application
loadProducts();
