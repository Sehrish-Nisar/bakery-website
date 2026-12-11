
document.addEventListener("DOMContentLoaded", function () {

    // Cart data
    let cart = JSON.parse(localStorage.getItem("cakeCart")) || [];

    // Cart HTML automatically create hoga
    document.body.insertAdjacentHTML("beforeend", `

        <div class="cart-overlay" hidden></div>

        <div class="cart-panel">

            <div class="cart-head">
                <h3>Your Cart</h3>
                <button class="cart-close">&times;</button>
            </div>

            <div class="cart-items"></div>

            <div class="cart-total">
                <span>Total:</span>
                <strong>Rs. 0</strong>
            </div>

            <button class="checkout-btn">
                Order on WhatsApp
            </button>

        </div>

        <div class="toast-message"></div>

    `);

    const cartPanel = document.querySelector(".cart-panel");
    const overlay = document.querySelector(".cart-overlay");
    const cartItems = document.querySelector(".cart-items");
    const cartCount = document.querySelector(".cart-item");
    const totalText = document.querySelector(".cart-total strong");
    const checkout = document.querySelector(".checkout-btn");
    const toast = document.querySelector(".toast-message");

    // Price format
    function formatPrice(price) {
        return "Rs. " + price.toLocaleString("en-PK");
    }

    // Save and update cart
    function updateCart() {

        localStorage.setItem("cakeCart", JSON.stringify(cart));

        let totalItems = cart.reduce(
            (sum, item) => sum + item.quantity, 0
        );

        let totalPrice = cart.reduce(
            (sum, item) => sum + item.price * item.quantity, 0
        );

        cartCount.textContent = totalItems;
        totalText.textContent = formatPrice(totalPrice);

        checkout.disabled = cart.length === 0;

        if (cart.length === 0) {
            cartItems.innerHTML = "<p>Your cart is empty.</p>";
            return;
        }

        cartItems.innerHTML = cart.map(item => `

            <div class="cart-row">

                <h4>${item.name}</h4>

                <p>${formatPrice(item.price)}</p>

                <div class="qty-controls">

                    <button data-action="minus"
                    data-name="${item.name}">-</button>

                    <span>${item.quantity}</span>

                    <button data-action="plus"
                    data-name="${item.name}">+</button>

                    <button data-action="remove"
                    data-name="${item.name}">
                    Remove
                    </button>

                </div>

            </div>

        `).join("");

    }

    // Show message
    function showToast(message) {

        toast.textContent = message;
        toast.classList.add("show");

        setTimeout(function () {
            toast.classList.remove("show");
        }, 2000);

    }

    // Open cart
    function openCart() {

        cartPanel.classList.add("open");
        overlay.hidden = false;

    }

    // Close cart
    function closeCart() {

        cartPanel.classList.remove("open");
        overlay.hidden = true;

    }

    // Add to Cart
    document.addEventListener("click", function (event) {

        const addButton = event.target.closest(
            ".card .btn, .card2 .btn"
        );

        if (addButton) {

            event.preventDefault();

            const card = addButton.closest(".card, .card2");

            const name = card.querySelector(
                ".card-title, h4, h5"
            ).textContent.trim();

            const priceText = card.querySelector(
                ".card-text"
            ).textContent;

            const price = Number(
                priceText.replace(/[^\d]/g, "")
            );

            if (!name || !price) {
                showToast("Product information missing!");
                return;
            }

            const existingProduct = cart.find(
                item => item.name === name
            );

            if (existingProduct) {

                existingProduct.quantity++;

            } else {

                cart.push({
                    name: name,
                    price: price,
                    quantity: 1
                });

            }

            updateCart();

            showToast(name + " added to cart!");

        }

        // Cart icon click
        if (event.target.closest("#cart-icon")) {
            openCart();
        }

        // Close cart
        if (event.target.closest(".cart-close")) {
            closeCart();
        }

        // Quantity and remove buttons
        const button = event.target.closest("[data-action]");

        if (button) {

            const product = cart.find(
                item => item.name === button.dataset.name
            );

            if (!product) return;

            if (button.dataset.action === "plus") {
                product.quantity++;
            }

            if (button.dataset.action === "minus") {
                product.quantity--;
            }

            if (
                button.dataset.action === "remove" ||
                product.quantity <= 0
            ) {

                cart = cart.filter(
                    item => item.name !== button.dataset.name
                );

            }

            updateCart();

        }

    });

    // Close cart by clicking outside
    overlay.addEventListener("click", closeCart);

    // Close cart with Escape
    document.addEventListener("keydown", function (event) {

        if (event.key === "Escape") {
            closeCart();
        }

    });

    // WhatsApp Order
    checkout.addEventListener("click", function () {

        if (cart.length === 0) return;

        let orderDetails = cart.map(item => {

            return item.name + " x " +
                item.quantity + " = " +
                formatPrice(item.price * item.quantity);

        });

        let total = cart.reduce(
            (sum, item) =>
                sum + item.price * item.quantity, 0
        );

        let message =
            "Hello Cake Delight! I want to place an order:\n" +
            orderDetails.join("\n") +
            "\nTotal: " + formatPrice(total);

        // Apna WhatsApp number yahan add karo
        let whatsappNumber = "923001234567";

        let whatsappURL =
            "https://wa.me/" + whatsappNumber +
            "?text=" + encodeURIComponent(message);

        window.open(whatsappURL, "_blank");

    });

    // Initial cart update
    updateCart();

});
