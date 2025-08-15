// Application State
let currentUser = null;
let cart = [];
let products = [];
let categories = [];
let currentSection = 'home';

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    loadStoredData();
    initializeDefaultData();
    setupEventListeners();
    updateUI();
    
    // Handle browser back/forward navigation
    window.addEventListener('popstate', function(event) {
        if (event.state && event.state.section) {
            currentSection = event.state.section;
            document.querySelectorAll('.section').forEach(section => {
                section.classList.remove('active');
            });
            document.getElementById(currentSection).classList.add('active');
            
            // Reload content for the section without updating history again
            loadSectionContent(currentSection);
        }
    });
    
    // Check URL parameters on initial load
    const urlParams = new URLSearchParams(window.location.search);
    const section = urlParams.get('section') || 'home';
    showSection(section);
});

// Load data from localStorage
function loadStoredData() {
    const storedUser = localStorage.getItem('currentUser');
    const storedProducts = localStorage.getItem('products');
    const storedCategories = localStorage.getItem('categories');
    
    if (storedUser) {
        currentUser = JSON.parse(storedUser);
        // Load user-specific cart when user data is loaded
        loadUserCart();
    }
    if (storedProducts) {
        products = JSON.parse(storedProducts);
    }
    if (storedCategories) {
        categories = JSON.parse(storedCategories);
    }
}

// Save user-specific cart
function saveUserCart() {
    if (currentUser) {
        const userCartKey = `cart_${currentUser.id}`;
        const cartData = {
            items: cart,
            lastUpdated: new Date().toISOString()
        };
        localStorage.setItem(userCartKey, JSON.stringify(cartData));
    }
}

// Load user-specific cart
function loadUserCart() {
    if (currentUser) {
        const userCartKey = `cart_${currentUser.id}`;
        const storedUserCart = localStorage.getItem(userCartKey);
        if (storedUserCart) {
            try {
                const cartData = JSON.parse(storedUserCart);
                // Handle both old format (array) and new format (object with metadata)
                if (Array.isArray(cartData)) {
                    cart = cartData;
                } else if (cartData.items) {
                    cart = cartData.items;
                }
            } catch (e) {
                console.error('Error parsing cart data:', e);
                cart = [];
            }
        } else {
            cart = [];
        }
    } else {
        cart = [];
    }
}

// Save data to localStorage
function saveData() {
    // Only save currentUser if someone is actually logged in
    if (currentUser) {
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
    }
    saveUserCart(); // Save user-specific cart instead of global cart
    localStorage.setItem('products', JSON.stringify(products));
    localStorage.setItem('categories', JSON.stringify(categories));
    // Note: Users array is managed separately to preserve all registered users
}

// Utility function to get all registered users
function getAllUsers() {
    return JSON.parse(localStorage.getItem('users') || '[]');
}

// Utility function to save a new user
function saveNewUser(user) {
    const users = getAllUsers();
    users.push(user);
    localStorage.setItem('users', JSON.stringify(users));
    return users;
}

// Debug function to check user persistence (can be called from browser console)
window.debugUsers = function() {
    const users = getAllUsers();
    console.log('=== USER DEBUG INFO ===');
    console.log(`Total registered users: ${users.length}`);
    users.forEach((user, index) => {
        console.log(`${index + 1}. ${user.name} (${user.email}) - Admin: ${user.isAdmin}`);
    });
    console.log('Current user:', currentUser ? currentUser.name : 'None');
    console.log('=======================');
    return users;
};

// Initialize default data if none exists
function initializeDefaultData() {
    if (categories.length === 0) {
        categories = [
            {
                id: 1,
                name: 'Keyboards',
                description: 'Mechanical and wireless keyboards',
                image: 'https://images.unsplash.com/photo-1541140532154-b024d705b90a?w=400&h=300&fit=crop'
            },
            {
                id: 2,
                name: 'Mice',
                description: 'Gaming and office mice',
                image: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400&h=300&fit=crop'
            },
            {
                id: 3,
                name: 'Monitors',
                description: 'High-resolution displays',
                image: 'https://images.unsplash.com/photo-1517059224940-d4af9eec41b7?w=400&h=300&fit=crop'
            },
            {
                id: 4,
                name: 'Headsets',
                description: 'Gaming and professional headsets',
                image: 'https://images.unsplash.com/photo-1484704849700-f032a568e944?w=400&h=300&fit=crop'
            },
            {
                id: 5,
                name: 'Webcams',
                description: 'HD webcams for streaming and meetings',
                image: 'https://images.unsplash.com/photo-1616656264687-b7cfacf85bf3?w=400&h=300&fit=crop'
            },
            {
                id: 6,
                name: 'Speakers',
                description: 'Desktop and studio speakers',
                image: 'https://images.unsplash.com/photo-1545454675-3531b543be5d?w=400&h=300&fit=crop'
            }
        ];
    }
    
    if (products.length === 0) {
        products = [
            {
                id: 1,
                name: 'RGB Mechanical Keyboard',
                description: 'Premium mechanical keyboard with RGB lighting and Cherry MX switches',
                price: 149.99,
                category: 'Keyboards',
                categoryId: 1,
                image: 'https://images.unsplash.com/photo-1541140532154-b024d705b90a?w=400&h=300&fit=crop',
                stock: 25,
                featured: true
            },
            {
                id: 2,
                name: 'Wireless Gaming Mouse',
                description: 'High-precision wireless gaming mouse with customizable buttons',
                price: 79.99,
                category: 'Mice',
                categoryId: 2,
                image: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400&h=300&fit=crop',
                stock: 30,
                featured: true
            },
            {
                id: 3,
                name: '4K Gaming Monitor',
                description: '27-inch 4K gaming monitor with 144Hz refresh rate',
                price: 399.99,
                category: 'Monitors',
                categoryId: 3,
                image: 'https://images.unsplash.com/photo-1517059224940-d4af9eec41b7?w=400&h=300&fit=crop',
                stock: 15,
                featured: true
            },
            {
                id: 4,
                name: 'Noise-Canceling Headset',
                description: 'Professional headset with active noise cancellation',
                price: 199.99,
                category: 'Headsets',
                categoryId: 4,
                image: 'https://images.unsplash.com/photo-1484704849700-f032a568e944?w=400&h=300&fit=crop',
                stock: 20,
                featured: false
            },
            {
                id: 5,
                name: 'HD Webcam',
                description: '1080p HD webcam with auto-focus and built-in microphone',
                price: 89.99,
                category: 'Webcams',
                categoryId: 5,
                image: 'https://images.unsplash.com/photo-1616656264687-b7cfacf85bf3?w=400&h=300&fit=crop',
                stock: 40,
                featured: false
            },
            {
                id: 6,
                name: 'Studio Monitor Speakers',
                description: 'Professional studio monitor speakers with accurate sound reproduction',
                price: 249.99,
                category: 'Speakers',
                categoryId: 6,
                image: 'https://images.unsplash.com/photo-1545454675-3531b543be5d?w=400&h=300&fit=crop',
                stock: 18,
                featured: true
            },
            {
                id: 7,
                name: 'Compact Wireless Keyboard',
                description: 'Slim wireless keyboard perfect for office use',
                price: 59.99,
                category: 'Keyboards',
                categoryId: 1,
                image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400&h=300&fit=crop',
                stock: 35,
                featured: false
            },
            {
                id: 8,
                name: 'Ergonomic Mouse',
                description: 'Vertical ergonomic mouse designed to reduce wrist strain',
                price: 45.99,
                category: 'Mice',
                categoryId: 2,
                image: 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=400&h=300&fit=crop',
                stock: 22,
                featured: false
            }
        ];
    }
    
    saveData();
}

// Setup event listeners
function setupEventListeners() {
    // Authentication forms
    document.getElementById('loginForm').addEventListener('submit', handleLogin);
    document.getElementById('registerForm').addEventListener('submit', handleRegister);
    
    // Admin forms
    document.getElementById('productForm').addEventListener('submit', handleAddProduct);
    document.getElementById('categoryForm').addEventListener('submit', handleAddCategory);
    document.getElementById('editProductFormElement').addEventListener('submit', handleEditProduct);
    document.getElementById('editCategoryFormElement').addEventListener('submit', handleEditCategory);
    
    // Checkout form
    document.getElementById('checkoutForm').addEventListener('submit', handleCheckout);
    
    // Modal click-outside-to-close functionality
    window.addEventListener('click', function(event) {
        // Close modals when clicking outside
        const modals = ['addProductModal', 'editProductModal', 'addCategoryModal', 'editCategoryModal'];
        modals.forEach(modalId => {
            const modal = document.getElementById(modalId);
            if (event.target === modal) {
                modal.style.display = 'none';
                document.body.style.overflow = 'auto';
                
                // Reset forms and clean up
                if (modalId.includes('Product')) {
                    if (modalId.includes('add')) {
                        document.getElementById('productForm').reset();
                    } else {
                        document.getElementById('editProductFormElement').reset();
                    }
                    // Remove image previews
                    const previews = ['productImagePreview', 'editProductImagePreview'];
                    previews.forEach(previewId => {
                        const preview = document.getElementById(previewId);
                        if (preview) preview.style.display = 'none';
                    });
                } else if (modalId.includes('Category')) {
                    if (modalId.includes('add')) {
                        document.getElementById('categoryForm').reset();
                    } else {
                        document.getElementById('editCategoryFormElement').reset();
                    }
                    // Remove image previews
                    const previews = ['categoryImagePreview', 'editCategoryImagePreview'];
                    previews.forEach(previewId => {
                        const preview = document.getElementById(previewId);
                        if (preview) preview.style.display = 'none';
                    });
                }
            }
        });
    });
    
    // ESC key to close modals
    document.addEventListener('keydown', function(event) {
        if (event.key === 'Escape') {
            const openModal = document.querySelector('.modal[style*="display: block"]');
            if (openModal) {
                openModal.style.display = 'none';
                document.body.style.overflow = 'auto';
                
                // Reset forms based on modal type
                if (openModal.id.includes('Product')) {
                    if (openModal.id.includes('add')) {
                        document.getElementById('productForm').reset();
                    } else {
                        document.getElementById('editProductFormElement').reset();
                    }
                } else if (openModal.id.includes('Category')) {
                    if (openModal.id.includes('add')) {
                        document.getElementById('categoryForm').reset();
                    } else {
                        document.getElementById('editCategoryFormElement').reset();
                    }
                }
            }
        }
    });
}

// Helper function to load content without updating history
function loadSectionContent(sectionId) {
    switch(sectionId) {
        case 'home':
            loadFeaturedProducts();
            break;
        case 'products':
            loadProducts();
            loadCategoryFilter();
            break;
        case 'categories':
            loadCategories();
            break;
        case 'cart':
            loadCart();
            break;
        case 'checkout':
            loadCheckoutSummary();
            break;
        case 'profile':
            loadProfile();
            break;
        case 'admin':
            if (currentUser && currentUser.isAdmin) {
                loadAdminDashboard(); // Load dashboard by default
                loadAdminProducts();
                loadAdminCategories();
            } else {
                showMessage('Access denied. Admin privileges required.', 'error');
                showSection('home');
            }
            break;
    }
}

// Navigation functions
function showSection(sectionId) {
    // Hide all sections
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });
    
    // Show selected section
    document.getElementById(sectionId).classList.add('active');
    currentSection = sectionId;
    
    // Update browser history
    if (history.pushState) {
        const newUrl = window.location.pathname + '?section=' + sectionId;
        history.pushState({ section: sectionId }, '', newUrl);
    }
    
    // Load section content
    loadSectionContent(sectionId);
}

// Authentication functions
function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    // Check stored users
    const users = getAllUsers();
    console.log(`Login attempt. Available users: ${users.length}`);
    
    const user = users.find(u => u.email === email && u.password === password);
    
    if (user) {
        currentUser = user;
        loadUserCart(); // Load user's persistent cart
        saveData();
        updateUI();
        showMessage('Login successful!', 'success');
        showSection('home');
    } else {
        showMessage('Invalid email or password.', 'error');
    }
}

function handleRegister(e) {
    e.preventDefault();
    const name = document.getElementById('registerName').value;
    const email = document.getElementById('registerEmail').value;
    const password = document.getElementById('registerPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    
    if (password !== confirmPassword) {
        showMessage('Passwords do not match.', 'error');
        return;
    }
    
    // Check if user already exists
    const users = getAllUsers();
    if (users.find(u => u.email === email)) {
        showMessage('Email already registered.', 'error');
        return;
    }
    
    // Create new user
    const newUser = {
        id: Date.now(),
        name,
        email,
        password,
        isAdmin: email === 'admin@shopx.com' // Make admin@shopx.com an admin
    };
    
    // Save the new user using utility function
    const updatedUsers = saveNewUser(newUser);
    
    // Verify the save was successful
    console.log(`User registered successfully. Total users: ${updatedUsers.length}`);
    
    showMessage('Registration successful! Please login.', 'success');
    
    // Clear the registration form
    document.getElementById('registerForm').reset();
    
    showSection('login');
}

function logout() {
    // Save current cart before logout
    saveUserCart();
    
    currentUser = null;
    cart = []; // Clear local cart variable but don't delete from storage
    
    // Remove user session from localStorage to prevent auto-login on refresh
    localStorage.removeItem('currentUser');
    
    updateUI();
    showMessage('Logged out successfully!', 'success');
    showSection('home');
}

// UI Update functions
function updateUI() {
    const authButtons = document.getElementById('authButtons');
    const userMenu = document.getElementById('userMenu');
    const adminBtn = document.getElementById('adminBtn');
    
    if (currentUser) {
        authButtons.style.display = 'none';
        userMenu.style.display = 'flex';
        document.getElementById('userName').textContent = currentUser.name;
        
        if (currentUser.isAdmin) {
            adminBtn.style.display = 'block';
        } else {
            adminBtn.style.display = 'none';
        }
    } else {
        authButtons.style.display = 'flex';
        userMenu.style.display = 'none';
    }
    
    updateCartCount();
}

function updateCartCount() {
    const cartCount = document.getElementById('cartCount');
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;
}

// Product functions
function loadFeaturedProducts() {
    const featuredProducts = products.filter(p => p.featured);
    const grid = document.getElementById('featuredProductsGrid');
    grid.innerHTML = featuredProducts.map(product => createProductCard(product)).join('');
}

function loadProducts(filteredProducts = null) {
    const productsToShow = filteredProducts || products;
    const grid = document.getElementById('productsGrid');
    
    if (productsToShow.length === 0) {
        grid.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-box-open"></i>
                <h3>No products found</h3>
                <p>Try adjusting your search or filter criteria.</p>
            </div>
        `;
        return;
    }
    
    grid.innerHTML = productsToShow.map(product => createProductCard(product)).join('');
}

function createProductCard(product) {
    const isInStock = product.stock > 0;
    return `
        <div class="product-card fade-in">
            <img src="${product.image}" alt="${product.name}" class="product-image">
            <div class="product-info">
                <h3 class="product-name">${product.name}</h3>
                <p class="product-description">${product.description}</p>
                <div class="product-price">$${product.price.toFixed(2)}</div>
                <div class="stock-info" style="margin-bottom: 1rem; color: ${isInStock ? '#28a745' : '#dc3545'};">
                    ${isInStock ? `In Stock (${product.stock})` : 'Out of Stock'}
                </div>
                <button class="add-to-cart-btn" 
                        onclick="addToCart(${product.id})" 
                        ${!isInStock ? 'disabled style="opacity: 0.5; cursor: not-allowed;"' : ''}>
                    ${isInStock ? 'Add to Cart' : 'Out of Stock'}
                </button>
            </div>
        </div>
    `;
}

function filterProducts() {
    const categoryFilter = document.getElementById('categoryFilter').value;
    const searchQuery = document.getElementById('searchInput').value.toLowerCase();
    
    let filtered = products;
    
    if (categoryFilter) {
        filtered = filtered.filter(p => p.category === categoryFilter);
    }
    
    if (searchQuery) {
        filtered = filtered.filter(p => 
            p.name.toLowerCase().includes(searchQuery) ||
            p.description.toLowerCase().includes(searchQuery)
        );
    }
    
    loadProducts(filtered);
}

function searchProducts() {
    filterProducts();
}

function loadCategoryFilter() {
    const select = document.getElementById('categoryFilter');
    const uniqueCategories = [...new Set(products.map(p => p.category))];
    
    select.innerHTML = '<option value="">All Categories</option>' +
        uniqueCategories.map(cat => `<option value="${cat}">${cat}</option>`).join('');
}

// Category functions
function loadCategories() {
    const grid = document.getElementById('categoriesGrid');
    grid.innerHTML = categories.map(category => createCategoryCard(category)).join('');
}

function createCategoryCard(category) {
    const productCount = products.filter(p => p.categoryId === category.id).length;
    return `
        <div class="category-card fade-in" onclick="filterByCategory('${category.name}')">
            <img src="${category.image}" alt="${category.name}" class="category-image">
            <div class="category-info">
                <h3 class="category-name">${category.name}</h3>
                <p class="category-description">${category.description}</p>
                <p style="color: #666; font-size: 0.9rem;">${productCount} products</p>
            </div>
        </div>
    `;
}

function filterByCategory(categoryName) {
    // Switch to products section first
    showSection('products');
    
    // Set the category filter and trigger filtering
    document.getElementById('categoryFilter').value = categoryName;
    
    // Filter products by the selected category
    const filteredProducts = products.filter(p => p.category === categoryName);
    loadProducts(filteredProducts);
}

// Cart functions
function addToCart(productId) {
    if (!currentUser) {
        showMessage('Please login to add items to cart.', 'error');
        showSection('login');
        return;
    }
    
    const product = products.find(p => p.id === productId);
    if (!product || product.stock === 0) {
        showMessage('Product is out of stock.', 'error');
        return;
    }
    
    const existingItem = cart.find(item => item.productId === productId);
    
    if (existingItem) {
        if (existingItem.quantity < product.stock) {
            existingItem.quantity++;
        } else {
            showMessage('Cannot add more items. Stock limit reached.', 'error');
            return;
        }
    } else {
        cart.push({
            productId,
            quantity: 1,
            product
        });
    }
    
    saveUserCart(); // Save user-specific cart
    updateCartCount();
    showMessage('Product added to cart!', 'success');
}

function loadCart() {
    const cartItems = document.getElementById('cartItems');
    
    if (cart.length === 0) {
        cartItems.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-shopping-cart"></i>
                <h3>Your cart is empty</h3>
                <p>Add some products to get started!</p>
                <button class="btn-primary" onclick="showSection('products')">Shop Now</button>
            </div>
        `;
    } else {
        cartItems.innerHTML = cart.map(item => createCartItem(item)).join('');
    }
    
    updateCartSummary();
}

function createCartItem(item) {
    const product = products.find(p => p.id === item.productId) || item.product;
    return `
        <div class="cart-item">
            <img src="${product.image}" alt="${product.name}" class="cart-item-image">
            <div class="cart-item-details">
                <div class="cart-item-name">${product.name}</div>
                <div class="cart-item-price">$${product.price.toFixed(2)} each</div>
                <div class="quantity-controls">
                    <button class="quantity-btn" onclick="updateQuantity(${item.productId}, -1)">-</button>
                    <span class="quantity">${item.quantity}</span>
                    <button class="quantity-btn" onclick="updateQuantity(${item.productId}, 1)">+</button>
                </div>
            </div>
            <div class="cart-item-total">
                <div style="font-weight: bold; margin-bottom: 0.5rem;">$${(product.price * item.quantity).toFixed(2)}</div>
                <button class="remove-btn" onclick="removeFromCart(${item.productId})">Remove</button>
            </div>
        </div>
    `;
}

function updateQuantity(productId, change) {
    const item = cart.find(item => item.productId === productId);
    const product = products.find(p => p.id === productId);
    
    if (item) {
        const newQuantity = item.quantity + change;
        
        if (newQuantity <= 0) {
            removeFromCart(productId);
        } else if (newQuantity <= product.stock) {
            item.quantity = newQuantity;
            saveUserCart(); // Save user-specific cart
            loadCart();
            updateCartCount();
        } else {
            showMessage('Cannot add more items. Stock limit reached.', 'error');
        }
    }
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.productId !== productId);
    saveUserCart(); // Save user-specific cart
    loadCart();
    updateCartCount();
    showMessage('Item removed from cart.', 'info');
}

function updateCartSummary() {
    const subtotal = cart.reduce((sum, item) => {
        const product = products.find(p => p.id === item.productId) || item.product;
        return sum + (product.price * item.quantity);
    }, 0);
    
    const tax = subtotal * 0.1;
    const total = subtotal + tax;
    
    document.getElementById('subtotal').textContent = `$${subtotal.toFixed(2)}`;
    document.getElementById('tax').textContent = `$${tax.toFixed(2)}`;
    document.getElementById('total').textContent = `$${total.toFixed(2)}`;
}

// Checkout functions
function loadCheckoutSummary() {
    if (!currentUser) {
        showMessage('Please login to checkout.', 'error');
        showSection('login');
        return;
    }
    
    if (cart.length === 0) {
        showMessage('Your cart is empty.', 'error');
        showSection('cart');
        return;
    }
    
    const checkoutItems = document.getElementById('checkoutItems');
    const checkoutTotal = document.getElementById('checkoutTotal');
    
    const itemsHtml = cart.map(item => {
        const product = products.find(p => p.id === item.productId) || item.product;
        return `
            <div class="checkout-item">
                <span>${product.name} x ${item.quantity}</span>
                <span>$${(product.price * item.quantity).toFixed(2)}</span>
            </div>
        `;
    }).join('');
    
    checkoutItems.innerHTML = itemsHtml;
    
    const subtotal = cart.reduce((sum, item) => {
        const product = products.find(p => p.id === item.productId) || item.product;
        return sum + (product.price * item.quantity);
    }, 0);
    
    const tax = subtotal * 0.1;
    const total = subtotal + tax;
    
    checkoutTotal.textContent = `$${total.toFixed(2)}`;
}

function handleCheckout(e) {
    e.preventDefault();
    
    // Validate form
    const form = e.target;
    if (!form.checkValidity()) {
        showMessage('Please fill in all required fields.', 'error');
        return;
    }
    
    // Update product stock
    cart.forEach(item => {
        const product = products.find(p => p.id === item.productId);
        if (product) {
            product.stock -= item.quantity;
        }
    });
    
    // Create order
    const order = {
        id: Date.now(),
        userId: currentUser.id,
        items: cart,
        total: cart.reduce((sum, item) => {
            const product = products.find(p => p.id === item.productId) || item.product;
            return sum + (product.price * item.quantity);
        }, 0) * 1.1, // including tax
        date: new Date().toISOString(),
        status: 'confirmed'
    };
    
    // Save order
    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
    orders.push(order);
    localStorage.setItem('orders', JSON.stringify(orders));
    
    // Clear cart after successful checkout
    cart = [];
    saveUserCart(); // Clear the user-specific cart in localStorage
    updateCartCount();
    
    showMessage('Order placed successfully! Thank you for your purchase.', 'success');
    showSection('home');
    
    // Reset form
    form.reset();
}

// Admin functions
function showAdminTab(tabName) {
    document.querySelectorAll('.admin-tab').forEach(tab => tab.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    
    // Handle different tab names
    let tabId;
    if (tabName === 'dashboard') {
        tabId = 'adminDashboard';
    } else if (tabName === 'orders') {
        tabId = 'adminOrders';
    } else if (tabName === 'users') {
        tabId = 'adminUsers';
    } else {
        tabId = `admin${tabName.charAt(0).toUpperCase() + tabName.slice(1)}`;
    }
    
    document.getElementById(tabId).classList.add('active');
    event.target.classList.add('active');
    
    // Load tab-specific content
    switch(tabName) {
        case 'dashboard':
            loadAdminDashboard();
            break;
        case 'products':
            loadAdminProducts();
            break;
        case 'categories':
            loadAdminCategories();
            break;
        case 'orders':
            loadAdminOrders();
            break;
        case 'users':
            loadAdminUsers();
            break;
    }
}

function loadAdminProducts() {
    const container = document.getElementById('adminProductsList');
    container.innerHTML = products.map(product => createAdminProductItem(product)).join('');
}

function createAdminProductItem(product) {
    return `
        <div class="admin-item">
            <div class="admin-item-info">
                <h4>${product.name}</h4>
                <p>Price: $${product.price.toFixed(2)} | Stock: ${product.stock} | Category: ${product.category}</p>
            </div>
            <div class="admin-item-actions">
                <button class="btn-edit" onclick="editProduct(${product.id})">Edit</button>
                <button class="btn-delete" onclick="deleteProduct(${product.id})">Delete</button>
            </div>
        </div>
    `;
}

function loadAdminCategories() {
    const container = document.getElementById('adminCategoriesList');
    container.innerHTML = categories.map(category => createAdminCategoryItem(category)).join('');
}

function createAdminCategoryItem(category) {
    const productCount = products.filter(p => p.categoryId === category.id).length;
    return `
        <div class="admin-item">
            <div class="admin-item-info">
                <h4>${category.name}</h4>
                <p>${category.description} | ${productCount} products</p>
            </div>
            <div class="admin-item-actions">
                <button class="btn-edit" onclick="editCategory(${category.id})">Edit</button>
                <button class="btn-delete" onclick="deleteCategory(${category.id})">Delete</button>
            </div>
        </div>
    `;
}

function showAddProductForm() {
    // Load categories for product form
    const categorySelect = document.getElementById('productCategory');
    categorySelect.innerHTML = '<option value="">Select Category</option>' +
        categories.map(cat => `<option value="${cat.name}">${cat.name}</option>`).join('');
    
    document.getElementById('addProductModal').style.display = 'block';
    document.body.style.overflow = 'hidden'; // Prevent background scrolling
}

function hideAddProductForm() {
    document.getElementById('addProductModal').style.display = 'none';
    document.getElementById('productForm').reset();
    document.body.style.overflow = 'auto'; // Restore scrolling
    
    // Remove image preview if it exists
    const preview = document.getElementById('productImagePreview');
    if (preview) {
        preview.style.display = 'none';
    }
}

function showAddCategoryForm() {
    document.getElementById('addCategoryModal').style.display = 'block';
    document.body.style.overflow = 'hidden'; // Prevent background scrolling
}

function hideAddCategoryForm() {
    document.getElementById('addCategoryModal').style.display = 'none';
    document.getElementById('categoryForm').reset();
    document.body.style.overflow = 'auto'; // Restore scrolling
    
    // Remove image preview if it exists
    const preview = document.getElementById('categoryImagePreview');
    if (preview) {
        preview.style.display = 'none';
    }
}

function showEditProductForm(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    // Populate form with current product data
    document.getElementById('editProductId').value = product.id;
    document.getElementById('editProductName').value = product.name;
    document.getElementById('editProductDescription').value = product.description;
    document.getElementById('editProductPrice').value = product.price;
    document.getElementById('editProductImage').value = product.image;
    document.getElementById('editProductStock').value = product.stock;
    document.getElementById('editProductFeatured').checked = product.featured;
    
    // Load categories for edit form
    const editCategorySelect = document.getElementById('editProductCategory');
    editCategorySelect.innerHTML = '<option value="">Select Category</option>' +
        categories.map(cat => `<option value="${cat.name}" ${cat.name === product.category ? 'selected' : ''}>${cat.name}</option>`).join('');
    
    // Show image preview if image exists
    if (product.image) {
        showImagePreview('editProductImagePreview', product.image);
    }
    
    // Show modal
    document.getElementById('editProductModal').style.display = 'block';
    document.body.style.overflow = 'hidden'; // Prevent background scrolling
}

function hideEditProductForm() {
    document.getElementById('editProductModal').style.display = 'none';
    document.getElementById('editProductFormElement').reset();
    document.body.style.overflow = 'auto'; // Restore scrolling
    
    // Remove image preview if it exists
    const preview = document.getElementById('editProductImagePreview');
    if (preview) {
        preview.style.display = 'none';
    }
}

function showEditCategoryForm(categoryId) {
    const category = categories.find(c => c.id === categoryId);
    if (!category) return;
    
    // Populate form with current category data
    document.getElementById('editCategoryId').value = category.id;
    document.getElementById('editCategoryName').value = category.name;
    document.getElementById('editCategoryDescription').value = category.description;
    document.getElementById('editCategoryImage').value = category.image;
    
    // Show image preview if image exists
    if (category.image) {
        showImagePreview('editCategoryImagePreview', category.image);
    }
    
    // Show modal
    document.getElementById('editCategoryModal').style.display = 'block';
    document.body.style.overflow = 'hidden'; // Prevent background scrolling
}

function hideEditCategoryForm() {
    document.getElementById('editCategoryModal').style.display = 'none';
    document.getElementById('editCategoryFormElement').reset();
    document.body.style.overflow = 'auto'; // Restore scrolling
    
    // Remove image preview if it exists
    const preview = document.getElementById('editCategoryImagePreview');
    if (preview) {
        preview.style.display = 'none';
    }
}

function handleAddProduct(e) {
    e.preventDefault();
    
    const form = e.target;
    const categoryName = document.getElementById('productCategory').value;
    const category = categories.find(c => c.name === categoryName);
    
    if (!category) {
        showMessage('Please select a valid category.', 'error');
        return;
    }
    
    const newProduct = {
        id: Date.now(),
        name: document.getElementById('productName').value,
        description: document.getElementById('productDescription').value,
        price: parseFloat(document.getElementById('productPrice').value),
        category: categoryName,
        categoryId: category.id,
        image: document.getElementById('productImage').value,
        stock: parseInt(document.getElementById('productStock').value),
        featured: false
    };
    
    products.push(newProduct);
    saveData();
    loadAdminProducts();
    
    // Reload categories to update product counts
    loadAdminCategories();
    loadCategories();
    
    // Update the category filter dropdown if we're on the products page
    if (currentSection === 'products') {
        loadCategoryFilter();
    }
    
    hideAddProductForm();
    showMessage('Product added successfully!', 'success');
}

function handleAddCategory(e) {
    e.preventDefault();
    
    const newCategory = {
        id: Date.now(),
        name: document.getElementById('categoryName').value,
        description: document.getElementById('categoryDescription').value,
        image: document.getElementById('categoryImage').value
    };
    
    categories.push(newCategory);
    saveData();
    loadAdminCategories();
    loadAdminProducts(); // Reload to update category dropdown
    
    // Update the category filter dropdown if we're on the products page
    if (currentSection === 'products') {
        loadCategoryFilter();
    }
    
    hideAddCategoryForm();
    showMessage('Category added successfully!', 'success');
}

function handleEditProduct(e) {
    e.preventDefault();
    
    const productId = parseInt(document.getElementById('editProductId').value);
    const categoryName = document.getElementById('editProductCategory').value;
    const category = categories.find(c => c.name === categoryName);
    
    if (!category) {
        showMessage('Please select a valid category.', 'error');
        return;
    }
    
    const productIndex = products.findIndex(p => p.id === productId);
    if (productIndex === -1) {
        showMessage('Product not found.', 'error');
        return;
    }
    
    // Update product
    products[productIndex] = {
        ...products[productIndex],
        name: document.getElementById('editProductName').value,
        description: document.getElementById('editProductDescription').value,
        price: parseFloat(document.getElementById('editProductPrice').value),
        category: categoryName,
        categoryId: category.id,
        image: document.getElementById('editProductImage').value,
        stock: parseInt(document.getElementById('editProductStock').value),
        featured: document.getElementById('editProductFeatured').checked
    };
    
    saveData();
    loadAdminProducts();
    
    // Reload categories to update product counts
    loadAdminCategories();
    loadCategories();
    
    // Update the category filter dropdown if we're on the products page
    if (currentSection === 'products') {
        loadCategoryFilter();
    }
    
    hideEditProductForm();
    showMessage('Product updated successfully!', 'success');
}

function handleEditCategory(e) {
    e.preventDefault();
    
    const categoryId = parseInt(document.getElementById('editCategoryId').value);
    const categoryIndex = categories.findIndex(c => c.id === categoryId);
    
    if (categoryIndex === -1) {
        showMessage('Category not found.', 'error');
        return;
    }
    
    const oldName = categories[categoryIndex].name;
    const newName = document.getElementById('editCategoryName').value;
    
    // Update category
    categories[categoryIndex] = {
        ...categories[categoryIndex],
        name: newName,
        description: document.getElementById('editCategoryDescription').value,
        image: document.getElementById('editCategoryImage').value
    };
    
    // Update products with this category if name changed
    if (oldName !== newName) {
        products.forEach(p => {
            if (p.categoryId === categoryId) {
                p.category = newName;
            }
        });
    }
    
    saveData();
    loadAdminCategories();
    loadAdminProducts(); // Reload to update category dropdown
    
    // Update the category filter dropdown if we're on the products page
    if (currentSection === 'products') {
        loadCategoryFilter();
    }
    
    hideEditCategoryForm();
    showMessage('Category updated successfully!', 'success');
}

function deleteProduct(productId) {
    if (confirm('Are you sure you want to delete this product?')) {
        products = products.filter(p => p.id !== productId);
        saveData();
        loadAdminProducts();
        
        // Reload categories to update product counts
        loadAdminCategories();
        loadCategories();
        
        // Update the category filter dropdown if we're on the products page
        if (currentSection === 'products') {
            loadCategoryFilter();
        }
        
        showMessage('Product deleted successfully!', 'success');
    }
}

function deleteCategory(categoryId) {
    const hasProducts = products.some(p => p.categoryId === categoryId);
    if (hasProducts) {
        showMessage('Cannot delete category with existing products.', 'error');
        return;
    }
    
    if (confirm('Are you sure you want to delete this category?')) {
        categories = categories.filter(c => c.id !== categoryId);
        saveData();
        loadAdminCategories();
        
        // Update the category filter dropdown if we're on the products page
        if (currentSection === 'products') {
            loadCategoryFilter();
        }
        
        showMessage('Category deleted successfully!', 'success');
    }
}

function editProduct(productId) {
    showEditProductForm(productId);
}

function editCategory(categoryId) {
    showEditCategoryForm(categoryId);
}

// Utility functions
function showMessage(message, type = 'info') {
    // Create toast container if it doesn't exist
    let toastContainer = document.getElementById('toastContainer');
    if (!toastContainer) {
        toastContainer = document.createElement('div');
        toastContainer.className = 'toast-container';
        toastContainer.id = 'toastContainer';
        document.body.appendChild(toastContainer);
    }
    
    // Create toast element
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    // Get appropriate icon for toast type
    let icon = '';
    switch(type) {
        case 'success':
            icon = 'fas fa-check-circle';
            break;
        case 'error':
            icon = 'fas fa-exclamation-circle';
            break;
        case 'warning':
            icon = 'fas fa-exclamation-triangle';
            break;
        case 'info':
        default:
            icon = 'fas fa-info-circle';
            break;
    }
    
    // Create toast HTML
    toast.innerHTML = `
        <div class="toast-icon">
            <i class="${icon}"></i>
        </div>
        <div class="toast-content">
            <p class="toast-message">${message}</p>
        </div>
        <button class="toast-close" onclick="closeToast(this)">
            <i class="fas fa-times"></i>
        </button>
        <div class="toast-progress"></div>
    `;
    
    // Add toast to container
    toastContainer.appendChild(toast);
    
    // Trigger animation
    setTimeout(() => {
        toast.classList.add('show');
    }, 10);
    
    // Start progress bar animation
    const progressBar = toast.querySelector('.toast-progress');
    setTimeout(() => {
        progressBar.style.width = '100%';
        progressBar.style.transitionDuration = '5s';
    }, 100);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        closeToast(toast.querySelector('.toast-close'));
    }, 5000);
}

function closeToast(closeButton) {
    const toast = closeButton.closest('.toast');
    if (toast) {
        toast.classList.remove('show');
        toast.classList.add('hide');
        
        // Remove toast after animation
        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 300);
    }
}

// Image handling functions
function browseProductImage() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = function(event) {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(e) {
                document.getElementById('productImage').value = e.target.result;
                // Show preview
                showImagePreview('productImagePreview', e.target.result);
            };
            reader.readAsDataURL(file);
        }
    };
    input.click();
}

function browseCategoryImage() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = function(event) {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(e) {
                document.getElementById('categoryImage').value = e.target.result;
                // Show preview
                showImagePreview('categoryImagePreview', e.target.result);
            };
            reader.readAsDataURL(file);
        }
    };
    input.click();
}

function browseEditProductImage() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = function(event) {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(e) {
                document.getElementById('editProductImage').value = e.target.result;
                // Show preview
                showImagePreview('editProductImagePreview', e.target.result);
            };
            reader.readAsDataURL(file);
        }
    };
    input.click();
}

function browseEditCategoryImage() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = function(event) {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(e) {
                document.getElementById('editCategoryImage').value = e.target.result;
                // Show preview
                showImagePreview('editCategoryImagePreview', e.target.result);
            };
            reader.readAsDataURL(file);
        }
    };
    input.click();
}

function showImagePreview(previewId, src) {
    let preview = document.getElementById(previewId);
    if (!preview) {
        preview = document.createElement('img');
        preview.id = previewId;
        preview.style.cssText = 'max-width: 200px; max-height: 150px; margin-top: 10px; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);';
        
        // Insert preview after the image input field
        const imageInput = previewId.includes('product') ? 
            document.getElementById('productImage') : 
            document.getElementById('categoryImage');
        imageInput.parentNode.insertBefore(preview, imageInput.nextSibling);
    }
    preview.src = src;
    preview.style.display = 'block';
}

// Profile Functions
function loadProfile() {
    if (!currentUser) {
        showSection('login');
        return;
    }
    
    // Load user information
    document.getElementById('profileName').textContent = currentUser.name;
    document.getElementById('profileEmail').textContent = currentUser.email;
    document.getElementById('profileType').textContent = currentUser.isAdmin ? 'Administrator' : 'Customer';
    
    // Calculate member since date
    const memberSince = new Date(currentUser.id).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    document.getElementById('profileMemberSince').textContent = memberSince;
    
    // Load order statistics and history
    loadOrderHistory();
}

function loadOrderHistory() {
    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
    const userOrders = orders.filter(order => order.userId === currentUser.id);
    
    // Calculate statistics
    const totalOrders = userOrders.length;
    const totalSpent = userOrders.reduce((sum, order) => sum + order.total, 0);
    const lastOrder = userOrders.length > 0 ? 
        Math.max(...userOrders.map(order => new Date(order.date).getTime())) : null;
    
    // Update statistics display
    document.getElementById('totalOrders').textContent = totalOrders;
    document.getElementById('totalSpent').textContent = `$${totalSpent.toFixed(2)}`;
    document.getElementById('lastOrderDate').textContent = lastOrder ? 
        new Date(lastOrder).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 
        'Never';
    
    // Display orders
    displayOrders(userOrders);
}

function displayOrders(orders) {
    const container = document.getElementById('ordersContainer');
    
    if (!orders || orders.length === 0) {
        container.innerHTML = `
            <div class="no-orders">
                <i class="fas fa-shopping-bag"></i>
                <h4>No Orders Yet</h4>
                <p>Start shopping to see your order history here!</p>
            </div>
        `;
        return;
    }
    
    // Sort orders by date (newest first)
    const sortedOrders = orders.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    container.innerHTML = sortedOrders.map(order => {
        const orderDate = new Date(order.date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
        
        const orderItems = order.items.map(item => {
            const product = item.product || products.find(p => p.id === item.productId) || {};
            return `
                <div class="order-item">
                    <div class="item-info">
                        <img src="${product.image || 'https://via.placeholder.com/40'}" alt="${product.name || 'Product'}" class="item-image">
                        <div class="item-details">
                            <div class="item-name">${product.name || 'Unknown Product'}</div>
                            <div class="item-quantity">Qty: ${item.quantity}</div>
                        </div>
                    </div>
                    <div class="item-price">$${((product.price || 0) * item.quantity).toFixed(2)}</div>
                </div>
            `;
        }).join('');
        
        return `
            <div class="order-card">
                <div class="order-header">
                    <div>
                        <div class="order-id">Order #${order.id}</div>
                        <div class="order-date">${orderDate}</div>
                    </div>
                    <div class="order-status ${order.status}">${order.status}</div>
                </div>
                <div class="order-items">
                    ${orderItems}
                </div>
                <div class="order-total">
                    <span class="total-label">Total Amount:</span>
                    <span class="total-amount">$${order.total.toFixed(2)}</span>
                </div>
            </div>
        `;
    }).join('');
}

function filterOrders() {
    const filterValue = document.getElementById('orderStatusFilter').value;
    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
    const userOrders = orders.filter(order => order.userId === currentUser.id);
    
    let filteredOrders = userOrders;
    if (filterValue !== 'all') {
        filteredOrders = userOrders.filter(order => order.status === filterValue);
    }
    
    displayOrders(filteredOrders);
}

// Admin Dashboard Functions
function loadAdminDashboard() {
    if (!currentUser || !currentUser.isAdmin) {
        showMessage('Access denied. Admin privileges required.', 'error');
        showSection('home');
        return;
    }
    
    // Set current date
    const currentDate = new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    document.getElementById('dashboardDate').textContent = currentDate;
    
    // Load dashboard metrics
    loadDashboardMetrics();
    loadRecentActivity();
    loadTopProducts();
    loadLowStockItems();
    drawSalesChart();
}

function loadDashboardMetrics() {
    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
    const users = getAllUsers();
    
    // Calculate total revenue
    const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0);
    document.getElementById('totalRevenue').textContent = `$${totalRevenue.toFixed(2)}`;
    
    // Total orders
    document.getElementById('totalOrders').textContent = orders.length;
    
    // Total users
    document.getElementById('totalUsers').textContent = users.length;
    
    // Total products
    document.getElementById('totalProducts').textContent = products.length;
    
    // Calculate percentage changes (mock data for demonstration)
    updateMetricChange('revenueChange', 12.5);
    updateMetricChange('ordersChange', 8.3);
    updateMetricChange('usersChange', 15.7);
    updateMetricChange('productsChange', 5.2);
}

function updateMetricChange(elementId, percentage) {
    const element = document.getElementById(elementId);
    const isPositive = percentage >= 0;
    element.textContent = `${isPositive ? '+' : ''}${percentage.toFixed(1)}%`;
    element.className = `metric-change ${isPositive ? 'positive' : 'negative'}`;
}

function loadRecentActivity() {
    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
    const users = getAllUsers();
    
    const activities = [];
    
    // Add recent orders
    orders.slice(-5).forEach(order => {
        const user = users.find(u => u.id === order.userId);
        activities.push({
            type: 'order',
            text: `New order #${order.id} from ${user ? user.name : 'Unknown User'}`,
            time: new Date(order.date),
            icon: 'fas fa-shopping-cart'
        });
    });
    
    // Add recent user registrations
    users.slice(-3).forEach(user => {
        activities.push({
            type: 'user',
            text: `New user registered: ${user.name}`,
            time: new Date(user.id),
            icon: 'fas fa-user-plus'
        });
    });
    
    // Add recent product additions (mock)
    products.slice(-2).forEach(product => {
        activities.push({
            type: 'product',
            text: `New product added: ${product.name}`,
            time: new Date(),
            icon: 'fas fa-box'
        });
    });
    
    // Sort by time and take latest 10
    activities.sort((a, b) => b.time - a.time);
    activities.splice(10);
    
    const container = document.getElementById('recentActivity');
    container.innerHTML = activities.map(activity => {
        const timeAgo = getTimeAgo(activity.time);
        return `
            <div class="activity-item">
                <div class="activity-icon ${activity.type}">
                    <i class="${activity.icon}"></i>
                </div>
                <div class="activity-content">
                    <div class="activity-text">${activity.text}</div>
                    <div class="activity-time">${timeAgo}</div>
                </div>
            </div>
        `;
    }).join('');
}

function getTimeAgo(date) {
    const now = new Date();
    const diffInMinutes = Math.floor((now - date) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes} minute${diffInMinutes > 1 ? 's' : ''} ago`;
    
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays} day${diffInDays > 1 ? 's' : ''} ago`;
}

function loadTopProducts() {
    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
    const productSales = {};
    
    // Calculate sales for each product
    orders.forEach(order => {
        order.items.forEach(item => {
            const product = item.product || products.find(p => p.id === item.productId);
            if (product) {
                if (!productSales[product.id]) {
                    productSales[product.id] = {
                        product: product,
                        quantity: 0,
                        revenue: 0
                    };
                }
                productSales[product.id].quantity += item.quantity;
                productSales[product.id].revenue += product.price * item.quantity;
            }
        });
    });
    
    // Sort by quantity sold
    const topProducts = Object.values(productSales)
        .sort((a, b) => b.quantity - a.quantity)
        .slice(0, 5);
    
    const container = document.getElementById('topProducts');
    if (topProducts.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #6c757d;">No sales data available</p>';
        return;
    }
    
    container.innerHTML = topProducts.map((item, index) => `
        <div class="top-item">
            <div class="top-item-rank">${index + 1}</div>
            <img src="${item.product.image || 'https://via.placeholder.com/40'}" alt="${item.product.name}" class="top-item-image">
            <div class="top-item-info">
                <div class="top-item-name">${item.product.name}</div>
                <div class="top-item-sales">${item.quantity} sold • $${item.revenue.toFixed(2)}</div>
            </div>
        </div>
    `).join('');
}

function loadLowStockItems() {
    const lowStockThreshold = 5;
    const lowStockProducts = products.filter(product => product.stock <= lowStockThreshold);
    
    const container = document.getElementById('lowStockItems');
    if (lowStockProducts.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #28a745;">All products are well stocked!</p>';
        return;
    }
    
    container.innerHTML = lowStockProducts.map(product => `
        <div class="alert-item">
            <img src="${product.image || 'https://via.placeholder.com/40'}" alt="${product.name}" class="alert-item-image">
            <div class="alert-item-info">
                <div class="alert-item-name">${product.name}</div>
                <div class="alert-item-stock">Only ${product.stock} left in stock</div>
            </div>
        </div>
    `).join('');
}

function drawSalesChart() {
    const canvas = document.getElementById('salesChartCanvas');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
    
    // Simple chart drawing (basic implementation)
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Chart setup
    const chartArea = {
        x: 50,
        y: 20,
        width: canvas.width - 80,
        height: canvas.height - 60
    };
    
    // Get last 7 days of sales
    const salesData = getSalesDataForChart(orders);
    const maxSales = Math.max(...salesData.map(d => d.amount), 100);
    
    // Draw axes
    ctx.strokeStyle = '#e9ecef';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(chartArea.x, chartArea.y);
    ctx.lineTo(chartArea.x, chartArea.y + chartArea.height);
    ctx.lineTo(chartArea.x + chartArea.width, chartArea.y + chartArea.height);
    ctx.stroke();
    
    // Draw bars
    const barWidth = chartArea.width / salesData.length - 10;
    salesData.forEach((data, index) => {
        const barHeight = (data.amount / maxSales) * chartArea.height * 0.8;
        const x = chartArea.x + index * (barWidth + 10) + 5;
        const y = chartArea.y + chartArea.height - barHeight;
        
        // Create gradient
        const gradient = ctx.createLinearGradient(0, y, 0, y + barHeight);
        gradient.addColorStop(0, '#667eea');
        gradient.addColorStop(1, '#764ba2');
        
        ctx.fillStyle = gradient;
        ctx.fillRect(x, y, barWidth, barHeight);
        
        // Add labels
        ctx.fillStyle = '#6c757d';
        ctx.font = '10px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(data.label, x + barWidth/2, chartArea.y + chartArea.height + 15);
        ctx.fillText(`$${data.amount}`, x + barWidth/2, y - 5);
    });
}

function getSalesDataForChart(orders) {
    const data = [];
    const today = new Date();
    
    for (let i = 6; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        
        const dayOrders = orders.filter(order => {
            const orderDate = new Date(order.date);
            return orderDate.toDateString() === date.toDateString();
        });
        
        const amount = dayOrders.reduce((sum, order) => sum + order.total, 0);
        data.push({
            label: date.toLocaleDateString('en-US', { weekday: 'short' }),
            amount: amount
        });
    }
    
    return data;
}

// Admin Orders Management
function loadAdminOrders() {
    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
    displayAdminOrders(orders);
}

function displayAdminOrders(orders) {
    const container = document.getElementById('adminOrdersList');
    
    if (!orders || orders.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #6c757d; padding: 2rem;">No orders found</p>';
        return;
    }
    
    const users = getAllUsers();
    const sortedOrders = orders.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    container.innerHTML = sortedOrders.map(order => {
        const user = users.find(u => u.id === order.userId);
        const orderDate = new Date(order.date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
        
        return `
            <div class="admin-order-card">
                <div class="admin-order-header">
                    <div>
                        <div class="order-id">Order #${order.id}</div>
                        <div class="order-date">${orderDate}</div>
                        <div style="margin-top: 0.5rem; color: #6c757d;">Customer: ${user ? user.name : 'Unknown'}</div>
                    </div>
                    <div style="text-align: right;">
                        <div class="order-status ${order.status}">${order.status}</div>
                        <div style="margin-top: 0.5rem; font-weight: bold; color: #667eea;">$${order.total.toFixed(2)}</div>
                        <div class="admin-order-actions" style="margin-top: 0.5rem;">
                            ${order.status === 'confirmed' ? `<button class="status-btn ship" onclick="updateOrderStatus(${order.id}, 'shipped')">Ship</button>` : ''}
                            ${order.status === 'shipped' ? `<button class="status-btn deliver" onclick="updateOrderStatus(${order.id}, 'delivered')">Deliver</button>` : ''}
                        </div>
                    </div>
                </div>
                <div class="order-items">
                    ${order.items.map(item => {
                        const product = item.product || products.find(p => p.id === item.productId) || {};
                        return `
                            <div class="order-item">
                                <div class="item-info">
                                    <img src="${product.image || 'https://via.placeholder.com/40'}" alt="${product.name || 'Product'}" class="item-image">
                                    <div class="item-details">
                                        <div class="item-name">${product.name || 'Unknown Product'}</div>
                                        <div class="item-quantity">Qty: ${item.quantity}</div>
                                    </div>
                                </div>
                                <div class="item-price">$${((product.price || 0) * item.quantity).toFixed(2)}</div>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;
    }).join('');
}

function filterAdminOrders() {
    const filterValue = document.getElementById('adminOrderStatusFilter').value;
    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
    
    let filteredOrders = orders;
    if (filterValue !== 'all') {
        filteredOrders = orders.filter(order => order.status === filterValue);
    }
    
    displayAdminOrders(filteredOrders);
}

function updateOrderStatus(orderId, newStatus) {
    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
    const orderIndex = orders.findIndex(order => order.id === orderId);
    
    if (orderIndex !== -1) {
        orders[orderIndex].status = newStatus;
        localStorage.setItem('orders', JSON.stringify(orders));
        showMessage(`Order #${orderId} status updated to ${newStatus}`, 'success');
        loadAdminOrders();
    }
}

// Admin Users Management
function loadAdminUsers() {
    const users = getAllUsers();
    
    // Update user statistics
    const totalUsers = users.length;
    const totalAdmins = users.filter(user => user.isAdmin).length;
    const totalRegular = totalUsers - totalAdmins;
    
    document.getElementById('adminTotalUsers').textContent = totalUsers;
    document.getElementById('adminTotalAdmins').textContent = totalAdmins;
    document.getElementById('adminTotalRegular').textContent = totalRegular;
    
    // Display users list
    const container = document.getElementById('adminUsersList');
    container.innerHTML = users.map(user => {
        const memberSince = new Date(user.id).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short'
        });
        
        const initials = user.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
        
        return `
            <div class="admin-user-card">
                <div class="admin-user-info">
                    <div class="user-avatar">${initials}</div>
                    <div class="user-details">
                        <h5>${user.name}</h5>
                        <p>${user.email}</p>
                        <p style="font-size: 0.8rem;">Member since ${memberSince}</p>
                    </div>
                </div>
                <div>
                    <span class="user-badge ${user.isAdmin ? 'admin' : 'user'}">
                        ${user.isAdmin ? 'Admin' : 'User'}
                    </span>
                </div>
            </div>
        `;
    }).join('');
}

// Quick Actions
function showAddProductModal() {
    showAddProductForm();
}

function showAddCategoryModal() {
    showAddCategoryForm();
}

function exportData() {
    const data = {
        products: products,
        categories: categories,
        orders: JSON.parse(localStorage.getItem('orders') || '[]'),
        users: getAllUsers()
    };
    
    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], {type: 'application/json'});
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `shopx_data_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    
    showMessage('Data exported successfully!', 'success');
}

function generateReport() {
    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
    const users = getAllUsers();
    
    const report = {
        generatedDate: new Date().toISOString(),
        summary: {
            totalRevenue: orders.reduce((sum, order) => sum + order.total, 0),
            totalOrders: orders.length,
            totalUsers: users.length,
            totalProducts: products.length
        },
        ordersByStatus: {
            confirmed: orders.filter(o => o.status === 'confirmed').length,
            shipped: orders.filter(o => o.status === 'shipped').length,
            delivered: orders.filter(o => o.status === 'delivered').length
        },
        topCategories: getTopCategories(orders),
        recentOrders: orders.slice(-10)
    };
    
    const reportStr = JSON.stringify(report, null, 2);
    const reportBlob = new Blob([reportStr], {type: 'application/json'});
    const url = URL.createObjectURL(reportBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `shopx_report_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    
    showMessage('Report generated successfully!', 'success');
}

function getTopCategories(orders) {
    const categoryStats = {};
    
    orders.forEach(order => {
        order.items.forEach(item => {
            const product = item.product || products.find(p => p.id === item.productId);
            if (product && product.category) {
                if (!categoryStats[product.category]) {
                    categoryStats[product.category] = { sales: 0, revenue: 0 };
                }
                categoryStats[product.category].sales += item.quantity;
                categoryStats[product.category].revenue += product.price * item.quantity;
            }
        });
    });
    
    return Object.entries(categoryStats)
        .map(([category, stats]) => ({ category, ...stats }))
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, 5);
}
