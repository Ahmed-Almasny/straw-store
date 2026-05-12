const CART_STORAGE_KEY = 'gameStoreCart';

function getCart() {
    try {
        return JSON.parse(localStorage.getItem(CART_STORAGE_KEY)) || [];
    } catch (error) {
        return [];
    }
}

function saveCart(cart) {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
}

function formatPrice(value) {
    return `$${value.toFixed(2)}`;
}

function slug(text) {
    return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

function updateCartBadge() {
    const badge = document.querySelector('.cart-badge');
    if (!badge) return;

    const itemCount = getCart().length;
    badge.textContent = itemCount;
    badge.style.display = itemCount > 0 ? 'inline-flex' : 'none';
}

function addToCart(item) {
    const cart = getCart();
    const existing = cart.find(entry => entry.id === item.id);
    if (existing) {
        return;
    }

    cart.push(item);
    saveCart(cart);
    updateCartBadge();
}

function attachAddToCartEvents() {
    document.querySelectorAll('[data-add-to-cart]').forEach(button => {
        button.addEventListener('click', () => {
            const item = {
                id: slug(button.dataset.itemName),
                name: button.dataset.itemName,
                price: parseFloat(button.dataset.itemPrice) || 0,
                image: button.dataset.itemImage || '',
                quantity: 1,
            };
            addToCart(item);
            button.textContent = 'Added';
            button.disabled = true;
            setTimeout(() => {
                button.textContent = 'Add to Cart';
                button.disabled = false;
            }, 900);
        });
    });
}

function updateCartTotal() {
    const totalField = document.querySelector('.total');
    if (!totalField) return;

    const total = getCart().reduce((sum, item) => sum + item.price * item.quantity, 0);
    totalField.textContent = `Total: ${formatPrice(total)}`;
}

function renderCartItems() {
    const cartItemsContainer = document.querySelector('#cart-items');
    if (!cartItemsContainer) return;

    const cart = getCart();
    if (!cart.length) {
        cartItemsContainer.innerHTML = '<p class="empty-cart">Your cart is empty.</p>';
        document.querySelector('.cart-summary .btn')?.setAttribute('disabled', 'true');
        updateCartTotal();
        return;
    }

    cartItemsContainer.innerHTML = cart.map(item => `
        <article class="cart-item" data-id="${item.id}">
            <img src="${item.image}" alt="${item.name}" class="cart-item-image">
            <div class="cart-item-details">
                <h3>${item.name}</h3>
                <p class="cart-item-price">${formatPrice(item.price)}</p>
            </div>
            <button class="btn btn-danger btn-sm remove-btn">Remove</button>
        </article>
    `).join('');

    document.querySelector('.cart-summary .btn')?.removeAttribute('disabled');
    attachCartItemEvents();
    updateCartTotal();
}

function attachCartItemEvents() {
    document.querySelectorAll('.remove-btn').forEach(button => {
        button.addEventListener('click', () => {
            const cartItem = button.closest('.cart-item');
            removeCartItem(cartItem.dataset.id);
        });
    });
}

function removeCartItem(itemId) {
    const cart = getCart().filter(entry => entry.id !== itemId);
    saveCart(cart);
    renderCartItems();
    updateCartBadge();
}

function initializeCartFromStaticHtml() {
    const cartItemsContainer = document.querySelector('#cart-items');
    if (!cartItemsContainer) return;

    const currentCart = getCart();
    if (currentCart.length) return;

    const staticItems = Array.from(cartItemsContainer.querySelectorAll('.cart-item')).map(article => {
        const name = article.querySelector('h3')?.textContent.trim() || '';
        const priceText = article.querySelector('.cart-item-price')?.textContent.replace('$', '').trim() || '0';
        const image = article.querySelector('img')?.getAttribute('src') || '';
        return {
            id: slug(name),
            name,
            price: parseFloat(priceText) || 0,
            image,
            quantity: 1,
        };
    }).filter(item => item.name);

    if (staticItems.length) {
        saveCart(staticItems);
    }
}

function handleCheckoutClick() {
    const checkoutButton = document.querySelector('.cart-summary .btn');
    if (!checkoutButton) return;
    checkoutButton.addEventListener('click', () => {
        alert('Checkout functionality will be added soon.');
    });
}

function initCartPage() {
    initializeCartFromStaticHtml();
    renderCartItems();
    handleCheckoutClick();
}

function initPage() {
    updateCartBadge();
    attachAddToCartEvents();
    if (document.querySelector('#cart-items')) {
        initCartPage();
    }
}

document.addEventListener('DOMContentLoaded', initPage);
