// Categorías predefinidas
const categories = [
    { id: 'frutas', name: 'Indispensables Frutas', icon: '🍎' },
    { id: 'desayuno', name: 'Indispensables Desayuno', icon: '🥐' },
    { id: 'indispensables', name: 'Indispensables', icon: '⭐' },
    { id: 'lacteos', name: 'Lácteos y Huevos', icon: '🥛' },
    { id: 'carnes', name: 'Carnes y Pescados', icon: '🥩' },
    { id: 'despensa', name: 'Despensa', icon: '🥫' },
    { id: 'limpieza', name: 'Limpieza', icon: '🧹' },
    { id: 'snacks', name: 'Snacks y Bebidas', icon: '🍿' }
];

let products = JSON.parse(localStorage.getItem('despensaProducts')) || [];
let currentCategory = null;
let editingProductId = null;
let currentView = 'categories';

// Inicializar cuando carga la página
document.addEventListener('DOMContentLoaded', function() {
    init();
});

function init() {
    renderCategories();
    populateCategorySelect();
    setupImageUpload();
}

function showView(view) {
    currentView = view;
    
    // Actualizar botones activos
    document.querySelectorAll('.view-toggle button').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');

    // Ocultar todas las vistas
    document.getElementById('categoriesView').classList.remove('active');
    document.getElementById('productsView').classList.remove('active');
    document.getElementById('allProductsView').classList.remove('active');

    // Mostrar vista seleccionada
    if (view === 'categories') {
        document.getElementById('categoriesView').classList.add('active');
        renderCategories();
    } else if (view === 'all') {
        document.getElementById('allProductsView').classList.add('active');
        renderAllProducts();
    }
}

function renderCategories() {
    const grid = document.getElementById('categoriesGrid');
    grid.innerHTML = categories.map(cat => {
        const count = products.filter(p => p.category === cat.id).length;
        return `
            <div class="category-card" onclick="openCategory('${cat.id}')">
                <div class="icon">${cat.icon}</div>
                <div class="name">${cat.name}</div>
                <div class="count">${count} producto${count !== 1 ? 's' : ''}</div>
            </div>
        `;
    }).join('');
}

function openCategory(categoryId) {
    currentCategory = categoryId;
    document.getElementById('categoriesView').classList.remove('active');
    document.getElementById('productsView').classList.add('active');
    renderProducts(categoryId);
}

function backToCategories() {
    currentCategory = null;
    document.getElementById('productsView').classList.remove('active');
    document.getElementById('categoriesView').classList.add('active');
    renderCategories();
}

function renderProducts(categoryId) {
    const categoryProducts = products.filter(p => p.category === categoryId);
    const grid = document.getElementById('productsGrid');
    const emptyState = document.getElementById('emptyState');

    if (categoryProducts.length === 0) {
        grid.innerHTML = '';
        emptyState.style.display = 'block';
        return;
    }

    emptyState.style.display = 'none';
    grid.innerHTML = categoryProducts.map(product => createProductCard(product)).join('');
}

function renderAllProducts() {
    const grid = document.getElementById('allProductsGrid');
    const emptyState = document.getElementById('allEmptyState');

    if (products.length === 0) {
        grid.innerHTML = '';
        emptyState.style.display = 'block';
        return;
    }

    emptyState.style.display = 'none';
    grid.innerHTML = products.map(product => createProductCard(product)).join('');
}

function createProductCard(product) {
    const percentage = (product.currentQty / product.maxQty) * 100;
    let progressClass = 'low';
    if (percentage >= 70) progressClass = 'high';
    else if (percentage >= 30) progressClass = 'medium';

    const imageHtml = product.image 
        ? `<img src="${product.image}" alt="${product.name}">`
        : `<div style="display: flex; align-items: center; justify-content: center; height: 100%; background: #f0f0f0; color: #ccc; font-size: 50px;">📷</div>`;

    return `
        <div class="product-card">
            <div class="product-image" onclick="editProduct('${product.id}')">
                ${imageHtml}
            </div>
            <div class="product-info">
                <div class="product-name">${product.name}</div>
                <div class="quantity-display">${product.currentQty} / ${product.maxQty}</div>
                <div class="progress-bar">
                    <div class="progress-fill ${progressClass}" style="width: ${percentage}%"></div>
                </div>
                <div class="quantity-controls">
                    <button onclick="updateQuantity('${product.id}', -1)" ${product.currentQty <= 0 ? 'disabled' : ''}>−</button>
                    <span class="current">${product.currentQty}</span>
                    <button onclick="updateQuantity('${product.id}', 1)" ${product.currentQty >= product.maxQty ? 'disabled' : ''}>+</button>
                </div>
            </div>
        </div>
    `;
}

function updateQuantity(productId, change) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const newQty = product.currentQty + change;
    if (newQty < 0 || newQty > product.maxQty) return;

    product.currentQty = newQty;
    saveToLocalStorage();
    
    if (currentView === 'all') {
        renderAllProducts();
    } else if (currentCategory) {
        renderProducts(currentCategory);
    }
}

function populateCategorySelect() {
    const select = document.getElementById('productCategory');
    select.innerHTML = '<option value="">Selecciona una categoría</option>' +
        categories.map(cat => `<option value="${cat.id}">${cat.name}</option>`).join('');
}

function setupImageUpload() {
    const input = document.getElementById('productImage');
    const preview = document.getElementById('imagePreview');
    const uploadText = document.getElementById('uploadText');

    input.addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(e) {
                preview.src = e.target.result;
                preview.style.display = 'block';
                uploadText.textContent = 'Cambiar imagen';
            };
            reader.readAsDataURL(file);
        }
    });
}

function openAddModal() {
    editingProductId = null;
    document.getElementById('modalTitle').textContent = 'Añadir Producto';
    document.getElementById('productForm').reset();
    document.getElementById('imagePreview').style.display = 'none';
    document.getElementById('uploadText').textContent = '📷 Toca para subir imagen';
    document.getElementById('deleteButtonContainer').style.display = 'none';
    
    if (currentCategory) {
        document.getElementById('productCategory').value = currentCategory;
    }
    
    document.getElementById('productModal').classList.add('active');
}

function editProduct(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    editingProductId = productId;
    document.getElementById('modalTitle').textContent = 'Editar Producto';
    document.getElementById('productName').value = product.name;
    document.getElementById('productCategory').value = product.category;
    document.getElementById('productMaxQty').value = product.maxQty;
    document.getElementById('productCurrentQty').value = product.currentQty;
    
    const preview = document.getElementById('imagePreview');
    const uploadText = document.getElementById('uploadText');
    
    if (product.image) {
        preview.src = product.image;
        preview.style.display = 'block';
        uploadText.textContent = 'Cambiar imagen';
    } else {
        preview.style.display = 'none';
        uploadText.textContent = '📷 Toca para subir imagen';
    }
    
    document.getElementById('deleteButtonContainer').style.display = 'block';
    document.getElementById('productModal').classList.add('active');
}

function closeModal() {
    document.getElementById('productModal').classList.remove('active');
    document.getElementById('productForm').reset();
    editingProductId = null;
}

function saveProduct(event) {
    event.preventDefault();

    const name = document.getElementById('productName').value;
    const category = document.getElementById('productCategory').value;
    const maxQty = parseInt(document.getElementById('productMaxQty').value);
    const currentQty = parseInt(document.getElementById('productCurrentQty').value);
    const imageFile = document.getElementById('productImage').files[0];
    
    const productData = {
        name,
        category,
        maxQty,
        currentQty: Math.min(currentQty, maxQty)
    };

    if (imageFile) {
        const reader = new FileReader();
        reader.onload = function(e) {
            productData.image = e.target.result;
            finalizeSaveProduct(productData);
        };
        reader.readAsDataURL(imageFile);
    } else {
        if (editingProductId) {
            const existingProduct = products.find(p => p.id === editingProductId);
            if (existingProduct && existingProduct.image) {
                productData.image = existingProduct.image;
            }
        }
        finalizeSaveProduct(productData);
    }
}

function finalizeSaveProduct(productData) {
    if (editingProductId) {
        const index = products.findIndex(p => p.id === editingProductId);
        if (index !== -1) {
            products[index] = { ...products[index], ...productData };
        }
    } else {
        productData.id = Date.now().toString();
        products.push(productData);
    }

    saveToLocalStorage();
    closeModal();
    
    if (currentView === 'all') {
        renderAllProducts();
    } else if (currentCategory) {
        renderProducts(currentCategory);
    }
    renderCategories();
}

function deleteProduct() {
    if (!editingProductId) return;
    
    if (confirm('¿Estás seguro de que quieres eliminar este producto?')) {
        products = products.filter(p => p.id !== editingProductId);
        saveToLocalStorage();
        closeModal();
        
        if (currentView === 'all') {
            renderAllProducts();
        } else if (currentCategory) {
            renderProducts(currentCategory);
        }
        renderCategories();
    }
}

function saveToLocalStorage() {
    localStorage.setItem('despensaProducts', JSON.stringify(products));
}