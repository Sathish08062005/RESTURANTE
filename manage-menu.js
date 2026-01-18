// Initialize default menu if not exists
function initializeMenu() {
    if (!localStorage.getItem('menuItems')) {
        const defaultMenu = [
            { id: 1, name: "Idly", price: 30, image: "images/idly.jpg" },
            { id: 2, name: "Puttu", price: 40, image: "images/puttu.jpg" },
            { id: 3, name: "Poori", price: 35, image: "images/poori.jpg" },
            { id: 4, name: "Coffee", price: 20, image: "images/coffee.jpg" },
            { id: 5, name: "Dosai", price: 50, image: "images/dosai.jpg" },
            { id: 6, name: "Vada", price: 25, image: "images/vada.jpg" },
            { id: 7, name: "Pazhampori", price: 30, image: "images/pazhampori.jpg" }
        ];
        localStorage.setItem('menuItems', JSON.stringify(defaultMenu));
    }
}

// Load menu items from localStorage
function loadMenuItems() {
    const menuItems = JSON.parse(localStorage.getItem('menuItems') || '[]');
    const tbody = document.getElementById('menu-tbody');
    const emptyMessage = document.getElementById('empty-message');
    
    if (menuItems.length === 0) {
        tbody.innerHTML = '';
        emptyMessage.style.display = 'block';
        return;
    }
    
    emptyMessage.style.display = 'none';
    tbody.innerHTML = menuItems.map(item => `
        <tr>
            <td>
                <img src="${item.image}" alt="${item.name}" class="menu-item-image" 
                     onerror="this.src='data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODAiIGhlaWdodD0iODAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjgwIiBoZWlnaHQ9IjgwIiBmaWxsPSIjZjNmNGY2Ii8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxMiIgZmlsbD0iI2I3YjdiNyIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPkltYWdlPC90ZXh0Pjwvc3ZnPg=='">
            </td>
            <td>${item.name}</td>
            <td>₹${item.price}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn-warning" onclick="editMenuItem(${item.id})">Edit</button>
                    <button class="btn btn-danger" onclick="deleteMenuItem(${item.id})">Delete</button>
                </div>
            </td>
        </tr>
    `).join('');
}

// Save menu items to localStorage
function saveMenuItems(menuItems) {
    localStorage.setItem('menuItems', JSON.stringify(menuItems));
}

// Add new menu item
function addMenuItem(name, price, image) {
    const menuItems = JSON.parse(localStorage.getItem('menuItems') || '[]');
    
    // Generate new ID
    const maxId = menuItems.length > 0 ? Math.max(...menuItems.map(i => i.id)) : 0;
    const newId = maxId + 1;
    
    const newItem = {
        id: newId,
        name: name,
        price: parseFloat(price),
        image: image
    };
    
    menuItems.push(newItem);
    saveMenuItems(menuItems);
    loadMenuItems();
}

// Edit menu item
function editMenuItem(id) {
    const menuItems = JSON.parse(localStorage.getItem('menuItems') || '[]');
    const item = menuItems.find(i => i.id === id);
    
    if (!item) return;
    
    // Populate form
    document.getElementById('item-id').value = item.id;
    document.getElementById('item-name').value = item.name;
    document.getElementById('item-price').value = item.price;
    document.getElementById('item-image').value = item.image;
    
    // Change form title and button
    document.getElementById('form-title').textContent = 'Edit Menu Item';
    document.getElementById('submit-btn').textContent = 'Update Item';
    document.getElementById('cancel-btn').style.display = 'inline-block';
    
    // Scroll to form
    document.querySelector('.form-section').scrollIntoView({ behavior: 'smooth' });
}

// Update menu item
function updateMenuItem(id, name, price, image) {
    const menuItems = JSON.parse(localStorage.getItem('menuItems') || '[]');
    const itemIndex = menuItems.findIndex(i => i.id === id);
    
    if (itemIndex === -1) return;
    
    menuItems[itemIndex] = {
        id: id,
        name: name,
        price: parseFloat(price),
        image: image
    };
    
    saveMenuItems(menuItems);
    loadMenuItems();
    resetForm();
}

// Delete menu item
function deleteMenuItem(id) {
    if (!confirm('Are you sure you want to delete this menu item?')) {
        return;
    }
    
    const menuItems = JSON.parse(localStorage.getItem('menuItems') || '[]');
    const filteredItems = menuItems.filter(i => i.id !== id);
    
    saveMenuItems(filteredItems);
    loadMenuItems();
}

// Reset form
function resetForm() {
    document.getElementById('menu-form').reset();
    document.getElementById('item-id').value = '';
    document.getElementById('form-title').textContent = 'Add New Menu Item';
    document.getElementById('submit-btn').textContent = 'Add Item';
    document.getElementById('cancel-btn').style.display = 'none';
}

// Event Listeners
document.addEventListener('DOMContentLoaded', function() {
    initializeMenu();
    loadMenuItems();
    
    // Form submission
    document.getElementById('menu-form').addEventListener('submit', function(e) {
        e.preventDefault();
        
        const id = document.getElementById('item-id').value;
        const name = document.getElementById('item-name').value.trim();
        const price = document.getElementById('item-price').value;
        const image = document.getElementById('item-image').value.trim();
        
        if (!name || !price || !image) {
            alert('Please fill in all fields');
            return;
        }
        
        if (id) {
            // Update existing item
            updateMenuItem(parseInt(id), name, price, image);
        } else {
            // Add new item
            addMenuItem(name, price, image);
        }
    });
    
    // Cancel button
    document.getElementById('cancel-btn').addEventListener('click', resetForm);
});
