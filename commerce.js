const STORAGE_KEY = "herbal_haven_cart_v2";

const PRODUCTS = [
    {
        id: "moringa-powder",
        name: "Moringa Powder",
        category: "Powders",
        price: 14.99,
        unit: "200g pack",
        shortDescription: "Nutrient-dense leaf powder for daily smoothies and meals.",
        description: "Moringa powder is rich in vitamins, minerals, and plant antioxidants that support everyday wellness and steady energy.",
        benefits: ["Daily nutrition support", "Smoothie-friendly texture", "Naturally rich in antioxidants"],
        image: "./images/moringa.svg"
    },
    {
        id: "tulsi-herbal-tea",
        name: "Tulsi Herbal Tea",
        category: "Teas",
        price: 9.49,
        unit: "20 tea bags",
        shortDescription: "Calming basil blend for stress support and clear focus.",
        description: "Tulsi tea helps you slow down and reset with a naturally aromatic profile that fits morning or evening routines.",
        benefits: ["Adaptogenic support", "Caffeine-free comfort", "Great for daily rituals"],
        image: "./images/tulsi.svg"
    },
    {
        id: "neem-capsules",
        name: "Neem Capsules",
        category: "Capsules",
        price: 18.2,
        unit: "60 capsules",
        shortDescription: "Traditional herbal capsules for skin and immune support.",
        description: "Neem has long been used in traditional herbal practice to support skin clarity and overall immune resilience.",
        benefits: ["Convenient capsule format", "Herbal wellness support", "Easy daily dosage"],
        image: "./images/neem.svg"
    },
    {
        id: "ashwagandha-extract",
        name: "Ashwagandha Extract",
        category: "Extracts",
        price: 21.0,
        unit: "90 ml bottle",
        shortDescription: "Concentrated extract to support calm energy and recovery.",
        description: "Ashwagandha extract supports stress balance, recovery, and consistent focus through demanding schedules.",
        benefits: ["Stress balance support", "Liquid extract absorption", "Pairs well with evening routines"],
        image: "./images/ashwagandha.svg"
    },
    {
        id: "turmeric-ginger-mix",
        name: "Turmeric Ginger Mix",
        category: "Blends",
        price: 12.75,
        unit: "150g pouch",
        shortDescription: "Warming anti-inflammatory blend for immunity and digestion.",
        description: "A balanced turmeric and ginger blend for teas, soups, and wellness shots with a bright earthy flavor.",
        benefits: ["Supports digestion", "Immune-friendly herbs", "Easy culinary use"],
        image: "./images/turmeric.svg"
    },
    {
        id: "lavender-essential-oil",
        name: "Lavender Essential Oil",
        category: "Oils",
        price: 16.4,
        unit: "30 ml bottle",
        shortDescription: "Aromatic lavender oil for relaxation and restful evenings.",
        description: "Steam-distilled lavender oil with a clean scent profile to support calm breathing, sleep wind-down, and aromatherapy.",
        benefits: ["Pure aromatic profile", "Great for diffusers", "Night routine favorite"],
        image: "./images/lavender.svg"
    }
];

const productMap = new Map(PRODUCTS.map((product) => [product.id, product]));
let cart = loadCart();

document.addEventListener("DOMContentLoaded", () => {
    wireGlobalEvents();
    updateCartBadges();
    updateFooterYear();

    const page = document.body.dataset.page;
    if (page === "home") {
        initHomePage();
    } else if (page === "shop") {
        initShopPage();
    } else if (page === "product") {
        initProductPage();
    } else if (page === "cart") {
        initCartPage();
    } else if (page === "checkout") {
        initCheckoutPage();
    } else if (page === "contact") {
        initContactPage();
    }
});

function wireGlobalEvents() {
    document.addEventListener("click", (event) => {
        const addButton = event.target.closest("[data-add-to-cart]");
        if (!addButton) {
            return;
        }

        const productId = addButton.dataset.addToCart;
        if (!productMap.has(productId)) {
            return;
        }

        let quantity = 1;
        const qtySource = addButton.dataset.qtySource;
        if (qtySource) {
            const qtyInput = document.querySelector(qtySource);
            if (qtyInput) {
                quantity = Number(qtyInput.value);
            }
        }

        if (!Number.isFinite(quantity) || quantity < 1) {
            quantity = 1;
        }

        addToCart(productId, Math.floor(quantity));
        showToast(`${productMap.get(productId).name} added to cart.`, "success");

        if (document.body.dataset.page === "cart") {
            renderCartPage();
        }
        if (document.body.dataset.page === "checkout") {
            renderCheckoutSummary();
        }
    });
}

function loadCart() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (!saved) {
            return {};
        }

        const parsed = JSON.parse(saved);
        if (!parsed || typeof parsed !== "object") {
            return {};
        }

        const normalized = {};
        Object.entries(parsed).forEach(([productId, qty]) => {
            if (!productMap.has(productId)) {
                return;
            }
            const quantity = Number(qty);
            if (Number.isFinite(quantity) && quantity > 0) {
                normalized[productId] = Math.floor(quantity);
            }
        });
        return normalized;
    } catch (error) {
        return {};
    }
}

function saveCart() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } catch (error) {
        // Ignore storage write issues and continue with in-memory cart.
    }
}

function getCartEntries() {
    return Object.entries(cart)
        .map(([productId, quantity]) => ({
            product: productMap.get(productId),
            quantity
        }))
        .filter((entry) => entry.product);
}

function getCartCount() {
    return Object.values(cart).reduce((total, qty) => total + qty, 0);
}

function getCartSubtotal() {
    return getCartEntries().reduce((total, entry) => total + entry.product.price * entry.quantity, 0);
}

function setCartQuantity(productId, nextQty) {
    if (!productMap.has(productId)) {
        return;
    }

    if (!Number.isFinite(nextQty) || nextQty <= 0) {
        delete cart[productId];
    } else {
        cart[productId] = Math.floor(nextQty);
    }

    saveCart();
    updateCartBadges();
}

function addToCart(productId, quantity) {
    const currentQty = cart[productId] || 0;
    setCartQuantity(productId, currentQty + quantity);
}

function clearCart() {
    cart = {};
    saveCart();
    updateCartBadges();
}

function updateCartBadges() {
    const count = getCartCount();
    document.querySelectorAll("[data-cart-count]").forEach((badge) => {
        badge.textContent = String(count);
    });
}

function updateFooterYear() {
    const year = new Date().getFullYear();
    document.querySelectorAll("[data-year]").forEach((node) => {
        node.textContent = String(year);
    });
}

function formatCurrency(value) {
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD"
    }).format(value);
}

function showToast(message, tone = "success") {
    const container = document.getElementById("app-toast-container");
    if (!container) {
        return;
    }

    const toast = document.createElement("div");
    toast.className = `toast-notice ${tone}`;
    toast.setAttribute("role", "status");
    toast.textContent = message;
    container.appendChild(toast);

    requestAnimationFrame(() => {
        toast.classList.add("is-visible");
    });

    window.setTimeout(() => {
        toast.classList.remove("is-visible");
        window.setTimeout(() => {
            toast.remove();
        }, 220);
    }, 2600);
}

function createProductCard(product) {
    return `
        <article class="product-card">
            <img
                src="${product.image}"
                alt="${product.name}"
                class="product-image"
                loading="lazy"
                decoding="async"
                width="600"
                height="360"
            >
            <div class="product-body">
                <p class="product-chip">${product.category}</p>
                <h3 class="product-title">${product.name}</h3>
                <p class="product-copy">${product.shortDescription}</p>
                <div class="product-meta">
                    <span class="price">${formatCurrency(product.price)}</span>
                    <span class="unit">${product.unit}</span>
                </div>
                <div class="product-actions">
                    <a class="btn btn-outline-success btn-sm" href="./product.html?id=${product.id}">Details</a>
                    <button class="btn btn-success btn-sm" type="button" data-add-to-cart="${product.id}">Add to Cart</button>
                </div>
            </div>
        </article>
    `;
}

function renderProductGrid(containerId, products) {
    const container = document.getElementById(containerId);
    if (!container) {
        return;
    }

    if (!products.length) {
        container.innerHTML = `
            <div class="empty-state compact">
                <p class="mb-0">No products match this filter yet.</p>
            </div>
        `;
        return;
    }

    container.innerHTML = products.map((product) => createProductCard(product)).join("");
}

function initHomePage() {
    renderProductGrid("featured-products", PRODUCTS.slice(0, 3));
    initNewsletterForm();
}

function initNewsletterForm() {
    const form = document.getElementById("newsletter-form");
    if (!form) {
        return;
    }

    form.addEventListener("submit", (event) => {
        event.preventDefault();

        const emailInput = document.getElementById("newsletterEmail");
        if (!emailInput) {
            return;
        }

        const email = emailInput.value.trim();
        let error = "";
        if (!email) {
            error = "Email is required.";
        } else if (!isValidEmail(email)) {
            error = "Enter a valid email address.";
        }

        setFieldError("newsletterEmail", error);
        if (error) {
            return;
        }

        form.reset();
        showToast("You are subscribed to wellness updates.", "success");
    });
}

function initShopPage() {
    const searchInput = document.getElementById("shop-search");
    const categorySelect = document.getElementById("shop-category");
    const resultCount = document.getElementById("shop-result-count");

    function applyFilters() {
        const query = searchInput ? searchInput.value.trim().toLowerCase() : "";
        const category = categorySelect ? categorySelect.value : "all";

        const filtered = PRODUCTS.filter((product) => {
            const inCategory = category === "all" || product.category === category;
            const inSearch =
                product.name.toLowerCase().includes(query) ||
                product.shortDescription.toLowerCase().includes(query);
            return inCategory && inSearch;
        });

        renderProductGrid("shop-products", filtered);
        if (resultCount) {
            resultCount.textContent = `${filtered.length} products found`;
        }
    }

    if (searchInput) {
        searchInput.addEventListener("input", applyFilters);
    }
    if (categorySelect) {
        categorySelect.addEventListener("change", applyFilters);
    }

    applyFilters();
}

function initProductPage() {
    const detailRoot = document.getElementById("product-detail-root");
    if (!detailRoot) {
        return;
    }

    const productId = new URLSearchParams(window.location.search).get("id");
    const product = productMap.get(productId) || PRODUCTS[0];
    const relatedProducts = PRODUCTS.filter((item) => item.id !== product.id).slice(0, 3);

    detailRoot.innerHTML = `
        <div class="product-detail-layout">
            <img
                src="${product.image}"
                alt="${product.name}"
                class="detail-image"
                width="900"
                height="640"
                loading="eager"
                decoding="async"
            >
            <div class="detail-copy">
                <p class="product-chip">${product.category}</p>
                <h1>${product.name}</h1>
                <p class="detail-description">${product.description}</p>
                <ul class="detail-benefits">
                    ${product.benefits.map((benefit) => `<li>${benefit}</li>`).join("")}
                </ul>
                <p class="detail-price">${formatCurrency(product.price)} <span>${product.unit}</span></p>
                <div class="detail-actions">
                    <label for="detail-qty" class="form-label mb-0">Qty</label>
                    <input id="detail-qty" class="form-control detail-qty" type="number" min="1" value="1">
                    <button class="btn btn-success" type="button" data-add-to-cart="${product.id}" data-qty-source="#detail-qty">
                        Add to Cart
                    </button>
                    <a class="btn btn-outline-success" href="./checkout.html">Buy Now</a>
                </div>
            </div>
        </div>
    `;

    renderProductGrid("related-products", relatedProducts);
}

function initCartPage() {
    const itemsContainer = document.getElementById("cart-items-container");
    const clearButton = document.getElementById("clear-cart-btn");

    if (itemsContainer) {
        itemsContainer.addEventListener("click", (event) => {
            const actionButton = event.target.closest("[data-cart-action]");
            if (!actionButton) {
                return;
            }

            const productId = actionButton.dataset.productId;
            const action = actionButton.dataset.cartAction;
            const currentQty = cart[productId] || 0;

            if (action === "increase") {
                setCartQuantity(productId, currentQty + 1);
            } else if (action === "decrease") {
                setCartQuantity(productId, currentQty - 1);
            } else if (action === "remove") {
                setCartQuantity(productId, 0);
                showToast("Item removed from cart.", "info");
            }

            renderCartPage();
        });
    }

    if (clearButton) {
        clearButton.addEventListener("click", () => {
            clearCart();
            renderCartPage();
            showToast("Cart cleared.", "info");
        });
    }

    renderCartPage();
}

function renderCartPage() {
    const emptyState = document.getElementById("cart-page-empty");
    const content = document.getElementById("cart-page-content");
    const itemsContainer = document.getElementById("cart-items-container");
    const totalItems = document.getElementById("cart-total-items-page");
    const subtotal = document.getElementById("cart-subtotal-page");
    const checkoutLink = document.getElementById("cart-checkout-link");

    if (!emptyState || !content || !itemsContainer || !totalItems || !subtotal || !checkoutLink) {
        return;
    }

    const entries = getCartEntries();
    if (!entries.length) {
        emptyState.classList.remove("d-none");
        content.classList.add("d-none");
        totalItems.textContent = "0";
        subtotal.textContent = formatCurrency(0);
        checkoutLink.classList.add("disabled");
        checkoutLink.setAttribute("aria-disabled", "true");
        return;
    }

    emptyState.classList.add("d-none");
    content.classList.remove("d-none");
    checkoutLink.classList.remove("disabled");
    checkoutLink.removeAttribute("aria-disabled");

    itemsContainer.innerHTML = entries
        .map((entry) => {
            const lineTotal = entry.product.price * entry.quantity;
            return `
                <article class="cart-item">
                    <div class="cart-item-main">
                        <img
                            src="${entry.product.image}"
                            alt="${entry.product.name}"
                            class="cart-item-image"
                            loading="lazy"
                            decoding="async"
                            width="240"
                            height="160"
                        >
                        <div>
                            <h3>${entry.product.name}</h3>
                            <p class="muted-text mb-1">${entry.product.unit}</p>
                            <p class="mb-0">${formatCurrency(entry.product.price)}</p>
                        </div>
                    </div>
                    <div class="cart-item-controls">
                        <div class="qty-control" role="group" aria-label="Quantity controls for ${entry.product.name}">
                            <button type="button" data-cart-action="decrease" data-product-id="${entry.product.id}" aria-label="Decrease quantity">-</button>
                            <span>${entry.quantity}</span>
                            <button type="button" data-cart-action="increase" data-product-id="${entry.product.id}" aria-label="Increase quantity">+</button>
                        </div>
                        <strong>${formatCurrency(lineTotal)}</strong>
                        <button class="remove-btn" type="button" data-cart-action="remove" data-product-id="${entry.product.id}">
                            Remove
                        </button>
                    </div>
                </article>
            `;
        })
        .join("");

    totalItems.textContent = String(getCartCount());
    subtotal.textContent = formatCurrency(getCartSubtotal());
}

function initCheckoutPage() {
    const form = document.getElementById("checkout-form");
    if (!form) {
        return;
    }

    renderCheckoutSummary();

    form.querySelectorAll("input, select, textarea").forEach((field) => {
        field.addEventListener("input", () => setFieldError(field.id, ""));
    });

    form.addEventListener("submit", (event) => {
        event.preventDefault();

        if (getCartCount() === 0) {
            showToast("Your cart is empty. Add items before checkout.", "error");
            return;
        }

        const isValid = validateCheckoutForm();
        if (!isValid) {
            showToast("Please correct the highlighted fields.", "error");
            return;
        }

        form.reset();
        clearCheckoutErrors();
        clearCart();
        renderCheckoutSummary();
        showToast("Order placed successfully. We will email your receipt.", "success");
    });
}

function renderCheckoutSummary() {
    const list = document.getElementById("checkout-summary-list");
    const subtotal = document.getElementById("checkout-subtotal");
    const totalItems = document.getElementById("checkout-total-items");
    const emptyMessage = document.getElementById("checkout-empty-message");
    const submitButton = document.getElementById("checkout-submit");

    if (!list || !subtotal || !totalItems || !emptyMessage || !submitButton) {
        return;
    }

    const entries = getCartEntries();

    if (!entries.length) {
        list.innerHTML = "";
        subtotal.textContent = formatCurrency(0);
        totalItems.textContent = "0";
        emptyMessage.classList.remove("d-none");
        submitButton.setAttribute("disabled", "disabled");
        return;
    }

    emptyMessage.classList.add("d-none");
    submitButton.removeAttribute("disabled");

    list.innerHTML = entries
        .map(
            (entry) => `
                <li class="summary-item">
                    <span>${entry.product.name} x${entry.quantity}</span>
                    <span>${formatCurrency(entry.product.price * entry.quantity)}</span>
                </li>
            `
        )
        .join("");

    subtotal.textContent = formatCurrency(getCartSubtotal());
    totalItems.textContent = String(getCartCount());
}

function validateCheckoutForm() {
    const rules = [
        { id: "customerName", test: (value) => value.length >= 2, message: "Enter at least 2 characters." },
        { id: "customerEmail", test: (value) => isValidEmail(value), message: "Enter a valid email address." },
        { id: "customerPhone", test: (value) => /^[0-9+\-\s()]{7,}$/.test(value), message: "Enter a valid phone number." },
        { id: "streetAddress", test: (value) => value.length >= 6, message: "Enter your full address." },
        { id: "city", test: (value) => value.length >= 2, message: "Enter a valid city." },
        { id: "state", test: (value) => value.length >= 2, message: "Enter a valid state." },
        { id: "zipCode", test: (value) => /^\d{5}(-\d{4})?$/.test(value), message: "Enter a valid ZIP code." },
        { id: "paymentMethod", test: (value) => value !== "", message: "Select a payment method." }
    ];

    let isValid = true;

    rules.forEach((rule) => {
        const input = document.getElementById(rule.id);
        if (!input) {
            return;
        }

        const value = input.value.trim();
        let error = "";

        if (!value) {
            error = "This field is required.";
        } else if (!rule.test(value)) {
            error = rule.message;
        }

        setFieldError(rule.id, error);
        if (error) {
            isValid = false;
        }
    });

    return isValid;
}

function clearCheckoutErrors() {
    [
        "customerName",
        "customerEmail",
        "customerPhone",
        "streetAddress",
        "city",
        "state",
        "zipCode",
        "paymentMethod"
    ].forEach((fieldId) => setFieldError(fieldId, ""));
}

function initContactPage() {
    const form = document.getElementById("contact-form");
    if (!form) {
        return;
    }

    form.querySelectorAll("input, textarea").forEach((field) => {
        field.addEventListener("input", () => setFieldError(field.id, ""));
    });

    form.addEventListener("submit", (event) => {
        event.preventDefault();

        const rules = [
            { id: "contactName", test: (value) => value.length >= 2, message: "Enter at least 2 characters." },
            { id: "contactEmail", test: (value) => isValidEmail(value), message: "Enter a valid email address." },
            { id: "contactSubject", test: (value) => value.length >= 3, message: "Subject should be at least 3 characters." },
            { id: "contactMessage", test: (value) => value.length >= 10, message: "Message should be at least 10 characters." }
        ];

        let valid = true;
        rules.forEach((rule) => {
            const input = document.getElementById(rule.id);
            if (!input) {
                return;
            }

            const value = input.value.trim();
            let error = "";

            if (!value) {
                error = "This field is required.";
            } else if (!rule.test(value)) {
                error = rule.message;
            }

            setFieldError(rule.id, error);
            if (error) {
                valid = false;
            }
        });

        if (!valid) {
            showToast("Please correct the contact form errors.", "error");
            return;
        }

        form.reset();
        ["contactName", "contactEmail", "contactSubject", "contactMessage"].forEach((fieldId) => setFieldError(fieldId, ""));
        showToast("Message sent. Our support team will reply soon.", "success");
    });
}

function setFieldError(fieldId, message) {
    const input = document.getElementById(fieldId);
    const errorNode = document.querySelector(`[data-error-for="${fieldId}"]`);

    if (input) {
        if (message) {
            input.setAttribute("aria-invalid", "true");
        } else {
            input.removeAttribute("aria-invalid");
        }
    }

    if (errorNode) {
        errorNode.textContent = message || "";
    }
}

function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}
