// ===== GLOBAL VARIABLES =====
let currentTheme = localStorage.getItem('theme') || 'light';
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let currentProduct = {
    package: '1',
    color: 'burgundy',
    size: '',
    underwire: false,
    insertType: 'standard'
};
let selectedOrderPackage = '1';

const PRODUCT_DETAILS = {
    'package-1': {
        name: 'Exclusive Paket',
        subtitle: '1 BH + 3 inlägg',
        price: 449,
        type: 'package'
    },
    'package-2': {
        name: 'Basic Paket',
        subtitle: '1 BH + 3 inlägg',
        price: 349,
        type: 'package'
    },
    'exclusive': {
        name: 'Exclusive',
        subtitle: 'En BH',
        price: 419,
        type: 'product'
    },
    'basic': {
        name: 'Basic',
        subtitle: 'En BH',
        price: 319,
        type: 'product'
    },
    'inserts': {
        name: '3 inlägg',
        subtitle: 'Extra inlägg',
        price: 49,
        type: 'product'
    }
};

const UNDERWIRE_COST = 50;

const PACKAGE_DESCRIPTIONS = {
    '1': 'Paket 1: 1 BH + 3 inlägg',
    '2': 'Paket 2: 1 BH',
    '3': 'Paket 3: 3 inlägg'
};

const COLOR_LABELS = {
    'burgundy': 'vinröd',
    'black': 'svart',
    'white': 'vit',
    'beige': 'beige'
};

const INSERT_LABELS = {
    'standard': 'standard',
    'padded': 'vadderad',
    'push-up': 'push-up'
};

const currencyFormatter = new Intl.NumberFormat('sv-SE');

// ===== DOM CONTENT LOADED =====
document.addEventListener('DOMContentLoaded', function () {
    initializeTheme();
    initializeNavigation();
    initializeProductPage();
    initializeProductOrderPage();
    updateThemeImages();
    initializeModals();
    initializeForms();
    initializeAnimations();
    updateCartDisplay();
    initializeScrollAnimations();
    initializeParallaxEffects();
    initializeHoverEffects();
    initializeTypingAnimation();
    initializeCounterAnimations();
});

// ===== THEME MANAGEMENT =====
function initializeTheme() {
    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', toggleTheme);
        updateThemeIcon();
    }
    applyTheme();
    updateLogo();
}

function toggleTheme() {
    currentTheme = currentTheme === 'light' ? 'dark' : 'light';
    localStorage.setItem('theme', currentTheme);
    applyTheme();
    updateThemeIcon();
    updateThemeImages();
}

function applyTheme() {
    document.documentElement.setAttribute('data-theme', currentTheme);
    updateLogo();
    updateThemeImages();
}

function updateThemeImages() {
    const heroImg = document.getElementById('hero-main-img');
    const productHeroImg = document.getElementById('product-hero-img');

    const imgSrc = currentTheme === 'dark' ? '6.png' : '5.png';

    if (heroImg) {
        heroImg.src = imgSrc;
    }
    if (productHeroImg) {
        productHeroImg.src = imgSrc;
    }
}

function updateLogo() {
    const logo = document.getElementById('logo-image');
    if (!logo) return;

    const lightSrc = logo.getAttribute('data-logo-light') || logo.src;
    const darkSrc = logo.getAttribute('data-logo-dark') || lightSrc;

    logo.src = currentTheme === 'light' ? lightSrc : darkSrc;
}

function updateThemeIcon() {
    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
        const icon = themeToggle.querySelector('i');
        if (icon) {
            icon.className = currentTheme === 'light' ? 'fas fa-moon' : 'fas fa-sun';
        }
    }
}

// ===== NAVIGATION =====
function initializeNavigation() {
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('nav-menu');

    if (hamburger && navMenu) {
        hamburger.addEventListener('click', function () {
            navMenu.classList.toggle('active');
            hamburger.classList.toggle('active');
        });
    }

    // Close mobile menu when clicking on a link
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', function () {
            if (navMenu && navMenu.classList.contains('active')) {
                navMenu.classList.remove('active');
                hamburger.classList.remove('active');
            }
        });
    });

    // Close mobile menu when clicking outside
    document.addEventListener('click', function (event) {
        if (navMenu && navMenu.classList.contains('active') &&
            !navMenu.contains(event.target) &&
            !hamburger.contains(event.target)) {
            navMenu.classList.remove('active');
            hamburger.classList.remove('active');
        }
    });
}

// ===== PRODUCT PAGE FUNCTIONALITY =====
function initializeProductPage() {
    if (document.getElementById('product-preview-img')) {
        initializeProductSelection();
        initializeProductPreview();
        initializeAddToCart();
    }
}

function initializeProductSelection() {
    // Package selection
    const packageOptions = document.querySelectorAll('input[name="package"]');
    packageOptions.forEach(option => {
        option.addEventListener('change', function () {
            currentProduct.package = this.value;
            updateProductPreview();
            updatePrice();
        });
    });

    // Color selection
    const colorOptions = document.querySelectorAll('input[name="color"]');
    colorOptions.forEach(option => {
        option.addEventListener('change', function () {
            currentProduct.color = this.value;
            updateProductPreview();
        });
    });

    // Size selection
    const sizeSelect = document.getElementById('size-select');
    if (sizeSelect) {
        sizeSelect.addEventListener('change', function () {
            currentProduct.size = this.value;
        });
    }

    // Underwire option
    const underwireCheckbox = document.getElementById('underwire');
    if (underwireCheckbox) {
        underwireCheckbox.addEventListener('change', function () {
            currentProduct.underwire = this.checked;
            updatePrice();
        });
    }

    // Insert type selection
    const insertTypeSelect = document.getElementById('insert-type');
    if (insertTypeSelect) {
        insertTypeSelect.addEventListener('change', function () {
            currentProduct.insertType = this.value;
        });
    }
}

function initializeProductPreview() {
    updateProductPreview();
}

function updateProductPreview() {
    const previewImg = document.getElementById('product-preview-img');
    const previewTitle = document.getElementById('preview-title');
    const previewDescription = document.getElementById('preview-description');

    if (previewImg) {
        // Update image based on color selection
        const colorMap = {
            'burgundy': '#a01e1e',
            'black': '#000000',
            'white': '#FFFFFF',
            'beige': '#F5F5DC'
        };

        const selectedColor = colorMap[currentProduct.color] || '#800020';
        previewImg.src = `https://via.placeholder.com/500x600/${selectedColor.replace('#', '')}/FFFFFF?text=Skraddarsydd+BH`;
    }

    if (previewTitle) {
        previewTitle.textContent = PACKAGE_DESCRIPTIONS[currentProduct.package] || 'Måttbeställd BH';
    }

    if (previewDescription) {
        let description = 'Sys efter dina mått';
        if (currentProduct.underwire) {
            description += ' • med bygel';
        }
        if (currentProduct.insertType !== 'standard') {
            const insertLabel = INSERT_LABELS[currentProduct.insertType] || currentProduct.insertType;
            description += ` • ${insertLabel} inlägg`;
        }
        previewDescription.textContent = description;
    }
}

function updatePrice() {
    const totalPriceElement = document.querySelector('.total-price');
    if (!totalPriceElement) return;

    let totalPrice = BASE_PRICES[currentProduct.package] || 0;

    if (currentProduct.underwire) {
        totalPrice += UNDERWIRE_COST;
    }

    totalPriceElement.textContent = formatCurrency(totalPrice);
}

function initializeAddToCart() {
    const addToCartBtn = document.getElementById('add-to-cart');
    if (addToCartBtn) {
        addToCartBtn.addEventListener('click', function () {
            if (!currentProduct.size) {
                alert('Välj en storlek innan du lägger till i kundvagnen.');
                return;
            }

            addToCart();
        });
    }
}

function addToCart() {
    const product = {
        id: Date.now(),
        package: currentProduct.package,
        color: currentProduct.color,
        size: currentProduct.size,
        underwire: currentProduct.underwire,
        insertType: currentProduct.insertType,
        price: calculatePrice()
    };

    cart.push(product);
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartDisplay();

    // Show success message
    showNotification('Produkten lades i kundvagnen!', 'success');
}

function calculatePrice() {
    let price = BASE_PRICES[currentProduct.package] || 0;

    if (currentProduct.underwire) {
        price += UNDERWIRE_COST;
    }

    return price;
}

function formatCurrency(value) {
    return `${currencyFormatter.format(Math.round(value))} kr`;
}

// ===== PRODUCT ORDER PAGE =====
// Basket state
let basket = JSON.parse(localStorage.getItem('basket')) || [];

function initializeProductOrderPage() {
    // Initialize basket functionality
    const addToBasketBtns = document.querySelectorAll('.add-to-basket-btn');
    addToBasketBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const productId = btn.getAttribute('data-product');
            if (productId === 'inserts') {
                addToBasket(productId, { color: '-', cupSize: '-' });
            } else {
                const productSelect = document.getElementById('product-select');
                if (productSelect) {
                    productSelect.value = productId;
                }
                scrollToElement('#bestallning');
            }
        });
    });

    // Update basket display on load
    updateBasketDisplay();

    // Form submission handler
    const orderForm = document.getElementById('product-order-form');
    if (orderForm) {
        orderForm.addEventListener('submit', handleOrderSubmit);
    }
}

function addToBasket(productId, options = null) {
    const product = PRODUCT_DETAILS[productId];
    if (!product) {
        showNotification('Produkten kunde inte hittas', 'error');
        return;
    }

    // Get color and cup size from form if available, otherwise use defaults
    let color = 'burgundy';
    let cupSize = 'C';

    if (options) {
        color = options.color || color;
        cupSize = options.cupSize || cupSize;
    } else {
        const orderForm = document.getElementById('product-order-form');
        if (orderForm) {
            const formData = new FormData(orderForm);
            color = formData.get('color') || 'burgundy';
            cupSize = formData.get('cupSize') || 'C';
        }
    }

    // Check if identical item already exists in basket
    const existingItemIndex = basket.findIndex(item =>
        item.productId === productId &&
        item.color === color &&
        item.cupSize === cupSize &&
        item.underwire === (product.underwire || false) && // Assuming product object has these or we need to pass them
        item.insertType === (product.insertType || 'standard')
    );

    // Note: The previous addToBasket implementation didn't fully capture underwire/insertType from options for the check.
    // Let's refine the check to be safer, or just check the properties we know are variable.
    // For simplicity and robustness given the current code structure:

    let existingItem = null;

    // We need to make sure we are comparing the same things. 
    // The current basketItem creation below uses 'color' and 'cupSize' from options/form.
    // It grabs price from product.price.

    // Let's look for an exact match on the visible attributes
    existingItem = basket.find(item =>
        item.productId === productId &&
        item.color === color &&
        item.cupSize === cupSize
    );

    if (existingItem) {
        existingItem.quantity = (existingItem.quantity || 1) + 1;
        showNotification(`${product.name} (x${existingItem.quantity}) uppdaterades i kundvagnen!`, 'success');
    } else {
        const basketItem = {
            id: Date.now() + Math.random(),
            productId: productId,
            productName: product.name,
            productSubtitle: product.subtitle,
            price: product.price,
            color: color,
            cupSize: cupSize,
            type: product.type || 'product',
            quantity: 1
        };
        basket.push(basketItem);
        showNotification(`${product.name} lades till i kundvagnen!`, 'success');
    }

    localStorage.setItem('basket', JSON.stringify(basket));
    updateBasketDisplay();
}

function updateBasketDisplay() {
    const basketItems = document.getElementById('basket-items');
    const basketCount = document.getElementById('basket-count');
    const basketTotal = document.getElementById('basket-total');
    const checkoutForm = document.getElementById('checkout-form');

    // Calculate total quantity
    const totalQuantity = basket.reduce((sum, item) => sum + (item.quantity || 1), 0);

    if (basketCount) {
        basketCount.textContent = totalQuantity;
    }

    if (basketItems) {
        if (basket.length === 0) {
            basketItems.innerHTML = '<p class="basket-empty">Din kundvagn är tom.</p>';
        } else {
            basketItems.innerHTML = basket.map((item, index) => {
                const colorLabel = COLOR_LABELS[item.color] || item.color;
                const quantityLabel = item.quantity > 1 ? `<span class="item-quantity">${item.quantity} st</span>` : '';

                // Hide color/size details for inserts
                let detailsText = '';
                if (item.productId !== 'inserts') {
                    detailsText = `${item.productSubtitle || ''} • ${colorLabel} • Kupp ${item.cupSize}`;
                } else {
                    detailsText = item.productSubtitle || '';
                }

                return `
                    <div class="basket-item">
                        <div class="basket-item-info">
                            <h4>${item.productName} ${quantityLabel}</h4>
                            <p>${detailsText}</p>
                        </div>
                        <div class="basket-item-price">
                            <span>${formatCurrency(item.price * (item.quantity || 1))}</span>
                            <button type="button" class="remove-basket-item" data-index="${index}">
                                <i class="fas fa-times"></i>
                            </button>
                        </div>
                    </div>
                `;
            }).join('');

            // Add event listeners for remove buttons
            basketItems.querySelectorAll('.remove-basket-item').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const index = parseInt(btn.getAttribute('data-index'));
                    removeFromBasket(index);
                });
            });
        }
    }

    if (basketTotal) {
        const total = basket.reduce((sum, item) => sum + (item.price * (item.quantity || 1)), 0);
        basketTotal.innerHTML = `<span>Totalt: <strong>${formatCurrency(total)}</strong></span>`;
    }

    // Update hidden input with basket data
    const basketDataInput = document.getElementById('basket-data-input');
    if (basketDataInput) {
        basketDataInput.value = JSON.stringify(basket);
    }
}

function removeFromBasket(index) {
    basket.splice(index, 1);
    localStorage.setItem('basket', JSON.stringify(basket));
    updateBasketDisplay();
    showNotification('Produkten togs bort från kundvagnen', 'info');
}

function setSelectedOrderPackage(packageId) {
    selectedOrderPackage = packageId;
    const packageInput = document.getElementById('order-package');
    if (packageInput) {
        packageInput.value = packageId;
    }
    highlightPackageCard(packageId);
    updateOrderSummary();
}

function highlightPackageCard(packageId) {
    const cards = document.querySelectorAll('[data-package-card]');
    cards.forEach(card => {
        const isSelected = card.getAttribute('data-package-card') === packageId;
        card.classList.toggle('selected', isSelected);
    });
}

function updateOrderSummary() {
    const orderForm = document.getElementById('product-order-form');
    const summaryContent = document.getElementById('order-summary-content');
    if (!orderForm || !summaryContent) return;

    const formData = getOrderFormData(orderForm, false);
    if (!formData) return;

    const pricing = getOrderPricing(formData);
    const colorLabel = COLOR_LABELS[formData.color] || formData.color || '-';
    const insertLabel = INSERT_LABELS[formData.insertType] || formData.insertType || '-';
    const sizeLabel = formData.size || '-';

    summaryContent.innerHTML = `
        <div class="summary-line">
            <span>Paket</span>
            <span>${pricing.packageInfo.name}</span>
        </div>
        <div class="summary-line">
            <span>Innehåll</span>
            <span>${pricing.packageInfo.subtitle}</span>
        </div>
        <div class="summary-line">
            <span>Färg</span>
            <span>${colorLabel}</span>
        </div>
        <div class="summary-line">
            <span>Storlek</span>
            <span>${sizeLabel}</span>
        </div>
        <div class="summary-line">
            <span>Inlägg</span>
            <span>${insertLabel}</span>
        </div>
        <div class="summary-line">
            <span>Bygel</span>
            <span>${formData.underwire ? 'Ja' : 'Nej'}</span>
        </div>
        <div class="summary-line">
            <span>Antal</span>
            <span>${pricing.quantity}</span>
        </div>
        <div class="summary-total">
            <span>Totalt</span>
            <span>${formatCurrency(pricing.total)}</span>
        </div>
    `;
}

function getOrderFormData(orderForm, enforceValidation = false) {
    if (!orderForm) return null;
    const formData = new FormData(orderForm);
    const sanitize = (value) => (value ? value.toString().trim() : '');

    const data = {
        package: sanitize(formData.get('package')) || selectedOrderPackage || '1',
        customerName: sanitize(formData.get('customerName')),
        customerEmail: sanitize(formData.get('customerEmail')),
        customerPhone: sanitize(formData.get('customerPhone')),
        size: sanitize(formData.get('size')),
        color: sanitize(formData.get('color')) || 'burgundy',
        insertType: sanitize(formData.get('insertType')) || 'standard',
        quantity: Math.max(1, parseInt(formData.get('quantity'), 10) || 1),
        underwire: !!formData.get('underwire'),
        message: sanitize(formData.get('message')),
        terms: !!formData.get('terms')
    };

    const quantityInput = orderForm.querySelector('#order-quantity');
    if (quantityInput) {
        quantityInput.value = data.quantity;
    }

    if (enforceValidation) {
        const requiredFields = {
            customerName: 'Namn',
            customerEmail: 'E-post',
            customerPhone: 'Telefon',
            size: 'Storlek',
            color: 'Färg'
        };
        const missingField = Object.keys(requiredFields).find(field => !data[field]);
        if (missingField) {
            showNotification(`Fyll i fältet "${requiredFields[missingField]}" innan du fortsätter.`, 'error');
            return null;
        }

        if (!data.terms) {
            showNotification('Du behöver godkänna villkoren för att fortsätta.', 'error');
            return null;
        }
    }

    return data;
}

function getOrderPricing(data) {
    // For basket-based orders, calculate from basket
    const total = basket.reduce((sum, item) => sum + item.price, 0);
    return { total };
}

function handleOrderSubmit(event) {
    event.preventDefault();

    const form = event.target;
    const formData = new FormData(form);
    const productId = formData.get('product');

    if (!productId) {
        showNotification('Vänligen välj en produkt.', 'error');
        return;
    }

    addToBasket(productId);
}

function scrollToElement(selector) {
    const element = document.querySelector(selector);
    if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

// ===== CART FUNCTIONALITY =====
function updateCartDisplay() {
    const cartItems = document.getElementById('cart-items');
    const cartTotal = document.getElementById('cart-total');

    if (cartItems) {
        cartItems.innerHTML = '';

        if (cart.length === 0) {
            cartItems.innerHTML = '<p>Din kundvagn är tom</p>';
        } else {
            cart.forEach((item, index) => {
                const cartItem = createCartItem(item, index);
                cartItems.appendChild(cartItem);
            });
        }
    }

    if (cartTotal) {
        const total = cart.reduce((sum, item) => sum + item.price, 0);
        cartTotal.textContent = formatCurrency(total);
    }
}

function createCartItem(item, index) {
    const cartItem = document.createElement('div');
    cartItem.className = 'cart-item';
    const packageTitle = `Paket ${item.package}`;
    const colorName = COLOR_LABELS[item.color] || item.color;
    const insertLabel = INSERT_LABELS[item.insertType] || item.insertType;
    const underwireLabel = item.underwire ? 'Med bygel' : 'Utan bygel';

    cartItem.innerHTML = `
        <div class="cart-item-info">
            <h4>${packageTitle} – ${colorName} – ${item.size}</h4>
            <p>${underwireLabel} • ${insertLabel} inlägg</p>
        </div>
        <div class="cart-item-price">
            <span>${formatCurrency(item.price)}</span>
            <button onclick="removeFromCart(${index})" class="remove-item">×</button>
        </div>
    `;
    return cartItem;
}

function removeFromCart(index) {
    cart.splice(index, 1);
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartDisplay();
    showNotification('Produkten togs bort från kundvagnen', 'info');
}

// ===== MODAL FUNCTIONALITY =====
function initializeModals() {
    initializeCartModal();
    initializeChatModal();
}

function initializeCartModal() {
    const addToCartBtn = document.getElementById('add-to-cart');
    const cartModal = document.getElementById('cart-modal');
    const closeCart = document.getElementById('close-cart');

    if (addToCartBtn && cartModal) {
        addToCartBtn.addEventListener('click', function () {
            if (currentProduct.size) {
                cartModal.style.display = 'block';
            }
        });
    }

    if (closeCart && cartModal) {
        closeCart.addEventListener('click', function () {
            cartModal.style.display = 'none';
        });
    }

    // Close modal when clicking outside
    if (cartModal) {
        cartModal.addEventListener('click', function (event) {
            if (event.target === cartModal) {
                cartModal.style.display = 'none';
            }
        });
    }
}

function initializeChatModal() {
    const chatBtn = document.getElementById('chat-btn');
    const chatModal = document.getElementById('chat-modal');
    const closeChat = document.getElementById('close-chat');
    const sendMessageBtn = document.getElementById('send-message');
    const chatInput = document.getElementById('chat-input-field');

    if (chatBtn && chatModal) {
        chatBtn.addEventListener('click', function () {
            chatModal.style.display = 'block';
            if (chatInput) {
                chatInput.focus();
            }
        });
    }

    if (closeChat && chatModal) {
        closeChat.addEventListener('click', function () {
            chatModal.style.display = 'none';
        });
    }

    if (sendMessageBtn && chatInput) {
        sendMessageBtn.addEventListener('click', function () {
            sendChatMessage();
        });

        chatInput.addEventListener('keypress', function (event) {
            if (event.key === 'Enter') {
                sendChatMessage();
            }
        });
    }

    // Close modal when clicking outside
    if (chatModal) {
        chatModal.addEventListener('click', function (event) {
            if (event.target === chatModal) {
                chatModal.style.display = 'none';
            }
        });
    }
}

function sendChatMessage() {
    const chatInput = document.getElementById('chat-input-field');
    const chatMessages = document.getElementById('chat-messages');

    if (!chatInput || !chatMessages) return;

    const message = chatInput.value.trim();
    if (!message) return;

    // Add user message
    addChatMessage(message, 'user');
    chatInput.value = '';

    // Simulate bot response
    setTimeout(() => {
        const responses = [
            "Tack för ditt meddelande! Vi hör av oss inom kort.",
            "Vilken bra fråga! Jag hjälper dig med det direkt.",
            "Jag förstår din fundering. Teamet tittar på detta och återkommer snarast.",
            "Tack för att du hörde av dig! Vi uppskattar ditt intresse för våra produkter."
        ];
        const randomResponse = responses[Math.floor(Math.random() * responses.length)];
        addChatMessage(randomResponse, 'bot');
    }, 1000);
}

function addChatMessage(message, sender) {
    const chatMessages = document.getElementById('chat-messages');
    if (!chatMessages) return;

    const messageDiv = document.createElement('div');
    messageDiv.className = `chat-message ${sender}-message`;
    messageDiv.innerHTML = `<p>${message}</p>`;

    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// ===== FORM FUNCTIONALITY =====
function initializeForms() {
    const contactForm = document.getElementById('contact-form');
    const mainContactForm = document.getElementById('main-contact-form');
    const notifyForm = document.querySelector('.notify-form');

    if (contactForm) {
        contactForm.addEventListener('submit', handleContactFormSubmit);
    }

    if (mainContactForm) {
        mainContactForm.addEventListener('submit', handleMainContactFormSubmit);
    }

    if (notifyForm) {
        const notifyButton = notifyForm.querySelector('.notify-button');
        if (notifyButton) {
            notifyButton.addEventListener('click', handleNotifySubmit);
        }
    }
}

function handleContactFormSubmit(event) {
    event.preventDefault();
    const form = event.target;
    const formData = new FormData(form);

    fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        body: formData
    })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                showNotification('Tack för ditt meddelande! Vi återkommer snart.', 'success');
                form.reset();
            } else {
                showNotification('Något gick fel. Försök igen senare.', 'error');
            }
        })
        .catch(error => {
            console.error('Error:', error);
            showNotification('Ett fel uppstod. Kontrollera din anslutning.', 'error');
        });
}

function handleMainContactFormSubmit(event) {
    event.preventDefault();
    const form = event.target;
    const formData = new FormData(form);

    fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        body: formData
    })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                showNotification('Tack för att du kontaktade oss! Vi svarar inom 24 timmar.', 'success');
                form.reset();
            } else {
                showNotification('Något gick fel. Försök igen senare.', 'error');
            }
        })
        .catch(error => {
            console.error('Error:', error);
            showNotification('Ett fel uppstod. Kontrollera din anslutning.', 'error');
        });
}

function handleNotifySubmit(event) {
    event.preventDefault();
    const notifyInput = document.querySelector('.notify-input');
    if (notifyInput && notifyInput.value.trim()) {
        showNotification('Tack! Vi hör av oss så snart produkten lanseras.', 'success');
        notifyInput.value = '';
    }
}

// ===== NOTIFICATIONS =====
// ===== NOTIFICATIONS =====
function showNotification(message, type = 'info') {
    // Remove existing notifications
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(notification => notification.remove());

    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <span class="notification-message">${message}</span>
            <button class="notification-close">&times;</button>
        </div>
    `;

    document.body.appendChild(notification);

    // Auto remove after 5 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.style.animation = 'slideOutRight 0.3s ease-out';
            setTimeout(() => notification.remove(), 300);
        }
    }, 5000);

    // Close button functionality
    const closeBtn = notification.querySelector('.notification-close');
    closeBtn.addEventListener('click', () => {
        notification.style.animation = 'slideOutRight 0.3s ease-out';
        setTimeout(() => notification.remove(), 300);
    });
}

// ===== ANIMATIONS =====
function initializeAnimations() {
    // Simple, reliable animation system
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !entry.target.hasAttribute('data-animated')) {
                // Mark as animated immediately to prevent re-triggering
                entry.target.setAttribute('data-animated', 'true');

                // Animate the section's children
                const children = entry.target.querySelectorAll('.feature-card, .testimonial-card, .stat-card, .team-card, .contact-card, .info-card');

                children.forEach((child, index) => {
                    if (!child.hasAttribute('data-animated')) {
                        child.setAttribute('data-animated', 'true');
                        setTimeout(() => {
                            child.classList.add('animate-in');
                        }, index * 100);
                    }
                });

                // Stop observing this section
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Only observe sections
    const sections = document.querySelectorAll('section');
    sections.forEach(section => {
        if (!section.hasAttribute('data-animated')) {
            observer.observe(section);
        }
    });
}

// ===== SCROLL ANIMATIONS =====
function initializeScrollAnimations() {
    // This function is now handled by initializeAnimations()
    return;
}

// ===== PARALLAX EFFECTS =====
function initializeParallaxEffects() {
    // Parallax effect for hero section
    window.addEventListener('scroll', throttle(() => {
        const scrolled = window.pageYOffset;
        const hero = document.querySelector('.hero');
        const heroImage = document.querySelector('.hero-image');

        if (hero && heroImage) {
            const rate = scrolled * -0.5;
            heroImage.style.transform = `translateY(${rate}px)`;
        }
    }, 10));
}

// ===== ENHANCED HOVER EFFECTS =====
function initializeHoverEffects() {
    // Add ripple effect to buttons
    const buttons = document.querySelectorAll('.cta-button, .submit-button, .add-to-cart-btn');

    buttons.forEach(button => {
        button.addEventListener('click', function (e) {
            const ripple = document.createElement('span');
            const rect = this.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            const x = e.clientX - rect.left - size / 2;
            const y = e.clientY - rect.top - size / 2;

            ripple.style.width = ripple.style.height = size + 'px';
            ripple.style.left = x + 'px';
            ripple.style.top = y + 'px';
            ripple.classList.add('ripple');

            this.appendChild(ripple);

            setTimeout(() => {
                ripple.remove();
            }, 600);
        });
    });
}

// ===== TYPING ANIMATION =====
function initializeTypingAnimation() {
    const typingElements = document.querySelectorAll('[data-typing]');

    typingElements.forEach(element => {
        const text = element.textContent;
        element.textContent = '';
        element.style.borderRight = '2px solid var(--accent-color)';

        let i = 0;
        const typeWriter = () => {
            if (i < text.length) {
                element.textContent += text.charAt(i);
                i++;
                setTimeout(typeWriter, 100);
            } else {
                element.style.borderRight = 'none';
            }
        };

        // Start typing animation when element is in view
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    typeWriter();
                    observer.unobserve(entry.target);
                }
            });
        });

        observer.observe(element);
    });
}

// ===== COUNTER ANIMATIONS =====
function initializeCounterAnimations() {
    const counters = document.querySelectorAll('.stat-number[data-target]');

    const animateCounter = (counter) => {
        const target = parseInt(counter.getAttribute('data-target'));
        const duration = 2000; // 2 seconds
        const increment = target / (duration / 16); // 60fps
        let current = 0;

        const updateCounter = () => {
            current += increment;
            if (current < target) {
                counter.textContent = Math.floor(current);
                requestAnimationFrame(updateCounter);
            } else {
                counter.textContent = target;
            }
        };

        updateCounter();
    };

    // Intersection Observer for counter animations
    const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateCounter(entry.target);
                counterObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });

    counters.forEach(counter => {
        counterObserver.observe(counter);
    });
}

// ===== UTILITY FUNCTIONS =====
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

function throttle(func, limit) {
    let inThrottle;
    return function () {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// ===== SCROLL TO TOP FUNCTIONALITY =====
function scrollToTop() {
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}

// Add scroll to top button
function addScrollToTopButton() {
    const scrollBtn = document.createElement('button');
    scrollBtn.innerHTML = '<i class="fas fa-arrow-up"></i>';
    scrollBtn.className = 'scroll-to-top';
    scrollBtn.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        width: 50px;
        height: 50px;
        background: var(--accent-color);
        color: white;
        border: none;
        border-radius: 50%;
        cursor: pointer;
        font-size: 18px;
        z-index: 1000;
        opacity: 0;
        visibility: hidden;
        transition: all 0.3s ease;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    `;

    scrollBtn.addEventListener('click', scrollToTop);
    document.body.appendChild(scrollBtn);

    // Show/hide button based on scroll position
    window.addEventListener('scroll', throttle(() => {
        if (window.pageYOffset > 300) {
            scrollBtn.style.opacity = '1';
            scrollBtn.style.visibility = 'visible';
        } else {
            scrollBtn.style.opacity = '0';
            scrollBtn.style.visibility = 'hidden';
        }
    }, 100));
}

// Initialize scroll to top button
document.addEventListener('DOMContentLoaded', addScrollToTopButton);

// ===== KEYBOARD NAVIGATION =====
document.addEventListener('keydown', function (event) {
    // Close modals with Escape key
    if (event.key === 'Escape') {
        const cartModal = document.getElementById('cart-modal');
        const chatModal = document.getElementById('chat-modal');

        if (cartModal && cartModal.style.display === 'block') {
            cartModal.style.display = 'none';
        }
        if (chatModal && chatModal.style.display === 'block') {
            chatModal.style.display = 'none';
        }
    }
});

// ===== PERFORMANCE OPTIMIZATIONS =====
// Lazy loading for images
function initializeLazyLoading() {
    const images = document.querySelectorAll('img[data-src]');
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.classList.remove('lazy');
                imageObserver.unobserve(img);
            }
        });
    });

    images.forEach(img => imageObserver.observe(img));
}

// Initialize lazy loading
document.addEventListener('DOMContentLoaded', initializeLazyLoading);

// ===== ERROR HANDLING =====
window.addEventListener('error', function (event) {
    console.error('JavaScript error:', event.error);
    // In production, you might want to send this to an error tracking service
});

// ===== CONSOLE WELCOME MESSAGE =====
console.log('%cPerfectlyFit UF Website', 'color: #C6270C; font-size: 20px; font-weight: bold;');
console.log('%cWelcome to our custom bra website!', 'color: #961E09; font-size: 14px;');
console.log('%cFor support, contact us at perfectlyfit@gmail.com', 'color: #666; font-size: 12px;');
