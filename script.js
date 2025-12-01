
let pets = [];

const petForm = document.getElementById('petForm');
const petList = document.getElementById('petList');
const submitBtn = document.getElementById('submitBtn');
const cancelBtn = document.getElementById('cancelBtn');
const editingId = document.getElementById('editingId');

// Constante para la clave de Local Storage
const STORAGE_KEY = 'pets_data';

// Función para cargar mascotas del Local Storage
function loadPetsFromStorage() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
        try {
            pets = JSON.parse(stored);
        } catch (error) {
            console.error('Error al cargar datos del Local Storage:', error);
            pets = [];
        }
    }
    renderPets();
}

// Función para guardar mascotas en Local Storage
function savePetsToStorage() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(pets));
    } catch (error) {
        console.error('Error al guardar datos en Local Storage:', error);
    }
}

const imageUrlRegex = /\.(jpg|jpeg|png|gif)$/i;
const petCodeRegex = /^[A-Z]{3}\d{3}$/;


function isValidDate(date) {
    const selectedDate = new Date(date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return selectedDate <= today;
}


function isValidImageUrl(url) {
    return imageUrlRegex.test(url);
}


function isValidPetCode(code) {
    return petCodeRegex.test(code);
}


function showError(element, message) {
    element.classList.add('is-invalid');
    const feedback = element.nextElementSibling;
    if (!feedback || !feedback.classList.contains('invalid-feedback')) {
        const errorDiv = document.createElement('div');
        errorDiv.className = 'invalid-feedback';
        errorDiv.textContent = message;
        element.parentNode.insertBefore(errorDiv, element.nextSibling);
    } else {
        feedback.textContent = message;
    }
}


function clearError(element) {
    element.classList.remove('is-invalid');
    const feedback = element.nextElementSibling;
    if (feedback && feedback.classList.contains('invalid-feedback')) {
        feedback.remove();
    }
}


function validateForm() {
    let isValid = true;
    
 
    const name = document.getElementById('petName');
    if (!name.value.trim()) {
        showError(name, 'The name is required');
        isValid = false;
    } else {
        clearError(name);
    }


    const code = document.getElementById('petCode');
    if (!isValidPetCode(code.value)) {
        showError(code, 'The code must have 3 uppercase letters followed by 3 numbers');
        isValid = false;
    } else {
        clearError(code);
    }

    
    const description = document.getElementById('description');
    if (!description.value.trim()) {
        showError(description, 'Description is required');
        isValid = false;
    } else {
        clearError(description);
    }

    const imageUrl = document.getElementById('imageUrl');
    if (!isValidImageUrl(imageUrl.value)) {
        showError(imageUrl, 'The URL must end in .jpg, .jpeg, .png or .gif');
        isValid = false;
    } else {
        clearError(imageUrl);
    }

   
    const birthdate = document.getElementById('birthdate');
    if (!isValidDate(birthdate.value)) {
        showError(birthdate, 'The date cannot be in the future.');
        isValid = false;
    } else {
        clearError(birthdate);
    }

   
    const price = document.getElementById('price');
    if (price.value <= 0) {
        showError(price, 'The price must be greater than 0');
        isValid = false;
    } else {
        clearError(price);
    }

    return isValid;
}


function clearForm() {
    petForm.reset();
    editingId.value = '';
    submitBtn.textContent = 'Add Pet';
    cancelBtn.style.display = 'none';
    
    
    document.querySelectorAll('.is-invalid').forEach(element => {
        clearError(element);
    });
}


function createPetCard(pet) {
    const card = document.createElement('div');
    card.className = 'col-md-4 mb-4';
    card.innerHTML = `
        <div class="card h-100 position-relative pet-card ${pet.sold ? 'pet-sold' : ''}">
            ${pet.sold ? '<div class="sold-badge">Vendido</div>' : ''}
            <img src="${pet.imageUrl}" class="pet-image" alt="${pet.name}">
            <div class="card-body">
                <h5 class="card-title">${pet.name}</h5>
                <p class="card-text">${pet.description}</p>
                <p class="card-text"><small class="text-muted">Code: ${pet.code}</small></p>
                <p class="card-text">Birth Date: ${new Date(pet.birthdate).toLocaleDateString()}</p>
                <p class="card-text">Prize: €${pet.price}</p>
            </div>
            <div class="action-buttons">
                <button onclick="editPet('${pet.id}')" class="btn btn-sm btn-primary">Edit</button>
                <button onclick="deletePet('${pet.id}')" class="btn btn-sm btn-danger">delete</button>
                <button onclick="toggleSold('${pet.id}')" class="btn btn-sm ${pet.sold ? 'btn-success' : 'btn-warning'}">
                    ${pet.sold ? 'Mark Available' : 'Mark Sold'}
                </button>
            </div>
        </div>
    `;
    return card;
}


function renderPets() {
    petList.innerHTML = '';
    pets.forEach(pet => {
        petList.appendChild(createPetCard(pet));
    });
}


function addOrUpdatePet(event) {
    event.preventDefault();

    if (!validateForm()) {
        return;
    }

    const pet = {
        id: editingId.value || Date.now().toString(),
        name: document.getElementById('petName').value,
        code: document.getElementById('petCode').value.toUpperCase(),
        description: document.getElementById('description').value,
        imageUrl: document.getElementById('imageUrl').value,
        birthdate: document.getElementById('birthdate').value,
        price: parseFloat(document.getElementById('price').value),
        sold: document.getElementById('sold').checked
    };

    if (editingId.value) {
       
        const index = pets.findIndex(p => p.id === editingId.value);
        if (index !== -1) {
            pets[index] = pet;
        }
    } else {
    
        pets.push(pet);
    }

    clearForm();
    savePetsToStorage();
    renderPets();
}


function editPet(id) {
    const pet = pets.find(p => p.id === id);
    if (pet) {
        editingId.value = pet.id;
        document.getElementById('petName').value = pet.name;
        document.getElementById('petCode').value = pet.code;
        document.getElementById('description').value = pet.description;
        document.getElementById('imageUrl').value = pet.imageUrl;
        document.getElementById('birthdate').value = pet.birthdate;
        document.getElementById('price').value = pet.price;
        document.getElementById('sold').checked = pet.sold;
        
        submitBtn.textContent = 'Update Pet';
        cancelBtn.style.display = 'inline-block';
    }
}


function deletePet(id) {
    if (confirm('¿Are you sure you want to get rid of this pet?')) {
        pets = pets.filter(pet => pet.id !== id);
        savePetsToStorage();
        renderPets();
    }
}


function toggleSold(id) {
    const index = pets.findIndex(pet => pet.id === id);
    if (index !== -1) {
        pets[index].sold = !pets[index].sold;
        savePetsToStorage();
        renderPets();
    }
}


petForm.addEventListener('submit', addOrUpdatePet);
cancelBtn.addEventListener('click', clearForm);

// Cargar mascotas al iniciar la página
document.addEventListener('DOMContentLoaded', loadPetsFromStorage);