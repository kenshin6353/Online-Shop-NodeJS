let cart = [];
let products = [];

// Load products on page load
document.addEventListener('DOMContentLoaded', () => {
  loadProducts();
  updateCartCount();
  
  // Modal handlers
  const cartModal = document.getElementById('cart-modal');
  const checkoutModal = document.getElementById('checkout-modal');
  const cartBtn = document.getElementById('cart-btn');
  const closeBtn = document.querySelector('.close');
  const closeCheckoutBtn = document.querySelector('.close-checkout');
  const checkoutBtn = document.getElementById('checkout-btn');
  const checkoutForm = document.getElementById('checkout-form');
  
  cartBtn.addEventListener('click', () => {
    displayCart();
    cartModal.style.display = 'block';
  });
  
  closeBtn.addEventListener('click', () => {
    cartModal.style.display = 'none';
  });
  
  closeCheckoutBtn.addEventListener('click', () => {
    checkoutModal.style.display = 'none';
  });
  
  checkoutBtn.addEventListener('click', () => {
    if (cart.length === 0) {
      alert('Your cart is empty!');
      return;
    }
    cartModal.style.display = 'none';
    checkoutModal.style.display = 'block';
    document.getElementById('checkout-total').textContent = calculateTotal().toFixed(2);
  });
  
  checkoutForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(checkoutForm);
    const orderData = {
      customerName: formData.get('customerName'),
      email: formData.get('email'),
      address: formData.get('address'),
      items: cart
    };
    
    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData)
      });
      
      if (response.ok) {
        const order = await response.json();
        alert(`Order placed successfully! Order ID: ${order.id}`);
        cart = [];
        updateCartCount();
        checkoutModal.style.display = 'none';
        checkoutForm.reset();
        loadProducts(); // Reload to update stock
      } else {
        const error = await response.json();
        alert(`Error: ${error.error}`);
      }
    } catch (error) {
      alert('Error placing order. Please try again.');
    }
  });
  
  window.addEventListener('click', (e) => {
    if (e.target === cartModal) {
      cartModal.style.display = 'none';
    }
    if (e.target === checkoutModal) {
      checkoutModal.style.display = 'none';
    }
  });
});

async function loadProducts() {
  try {
    const response = await fetch('/api/products');
    products = await response.json();
    displayProducts();
  } catch (error) {
    console.error('Error loading products:', error);
  }
}

function displayProducts() {
  const grid = document.getElementById('products-grid');
  grid.innerHTML = products.map(product => `
    <div class="product-card">
      <img src="${product.image}" alt="${product.name}">
      <div class="product-info">
        <h4>${product.name}</h4>
        <p>${product.description}</p>
        <div class="product-price">$${product.price.toFixed(2)}</div>
        <div class="product-stock">Stock: ${product.stock} units</div>
        <button class="btn btn-primary" onclick="addToCart(${product.id})" ${product.stock === 0 ? 'disabled' : ''}>
          ${product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
        </button>
      </div>
    </div>
  `).join('');
}

function addToCart(productId) {
  const product = products.find(p => p.id === productId);
  if (!product) return;
  
  const cartItem = cart.find(item => item.id === productId);
  
  if (cartItem) {
    if (cartItem.quantity < product.stock) {
      cartItem.quantity++;
    } else {
      alert('Cannot add more items. Stock limit reached.');
      return;
    }
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      quantity: 1
    });
  }
  
  updateCartCount();
  showNotification('Product added to cart!');
}

function updateCartCount() {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  document.getElementById('cart-count').textContent = count;
}

function displayCart() {
  const cartItemsDiv = document.getElementById('cart-items');
  
  if (cart.length === 0) {
    cartItemsDiv.innerHTML = '<p>Your cart is empty</p>';
    document.getElementById('cart-total').textContent = '0.00';
    return;
  }
  
  cartItemsDiv.innerHTML = cart.map(item => `
    <div class="cart-item">
      <div class="cart-item-info">
        <h4>${item.name}</h4>
        <p>$${item.price.toFixed(2)} × ${item.quantity}</p>
      </div>
      <div class="cart-item-actions">
        <button class="quantity-btn" onclick="updateQuantity(${item.id}, -1)">-</button>
        <span>${item.quantity}</span>
        <button class="quantity-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
        <button class="btn btn-danger btn-sm" onclick="removeFromCart(${item.id})">Remove</button>
      </div>
    </div>
  `).join('');
  
  document.getElementById('cart-total').textContent = calculateTotal().toFixed(2);
}

function updateQuantity(productId, change) {
  const cartItem = cart.find(item => item.id === productId);
  const product = products.find(p => p.id === productId);
  
  if (!cartItem) return;
  
  cartItem.quantity += change;
  
  if (cartItem.quantity <= 0) {
    removeFromCart(productId);
  } else if (cartItem.quantity > product.stock) {
    cartItem.quantity = product.stock;
    alert('Stock limit reached');
  }
  
  updateCartCount();
  displayCart();
}

function removeFromCart(productId) {
  cart = cart.filter(item => item.id !== productId);
  updateCartCount();
  displayCart();
}

function calculateTotal() {
  return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
}

function showNotification(message) {
  const notification = document.createElement('div');
  notification.className = 'success-message';
  notification.textContent = message;
  notification.style.display = 'block';
  notification.style.position = 'fixed';
  notification.style.top = '20px';
  notification.style.right = '20px';
  notification.style.zIndex = '9999';
  
  document.body.appendChild(notification);
  
  setTimeout(() => {
    notification.remove();
  }, 2000);
}