// ============================================
// CONNEXION À L'API (VERSION RENDER)
// ============================================

const API_URL = 'https://api-priez-le-maitre.onrender.com/api';

// ============================================
// AFFICHAGE DES SUJETS
// ============================================

async function displayPrayers() {
    try {
        const response = await fetch(`${API_URL}/prayers`);
        const prayers = await response.json();
        
        const prayerList = document.getElementById('prayerList');
        
        if (prayers.length === 0) {
            prayerList.innerHTML = '<p class="empty-message">Aucun sujet de prière pour le moment. Ajoutez-en un !</p>';
            return;
        }

        prayers.sort((a, b) => new Date(b.date) - new Date(a.date));

        prayerList.innerHTML = prayers.map(prayer => `
            <div class="prayer-card">
                <div class="prayer-card-header">
                    <span class="prayer-date">${formatDate(prayer.date)}</span>
                    <button class="delete-btn" onclick="deletePrayer('${prayer.date}')">🗑️ Supprimer</button>
                </div>
                <div class="prayer-title">${prayer.title}</div>
                
                ${prayer.image ? 
                    `<img src="${prayer.image}" alt="Image du sujet" class="prayer-image">` : 
                    `<div class="no-image">🖼️ Pas d'image (admin)</div>`
                }
                
                <div class="prayer-subject">${prayer.subject}</div>
                
                <div class="prayer-counter backoffice">
                    <div class="counter-display">
                        <span class="counter-icon">🙏</span>
                        <span class="counter-number">${prayer.count || 0}</span>
                        <span class="counter-label">personnes ont prié</span>
                    </div>
                    <div class="admin-note">
                        <small>📊 Statistique (les prières viennent de l'application mobile)</small>
                    </div>
                </div>
            </div>
        `).join('');
        
    } catch (error) {
        console.error('Erreur:', error);
        alert('Erreur de connexion à l\'API. Vérifie que le serveur est lancé !');
    }
}

function formatDate(dateString) {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('fr-FR', options);
}

function fileToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result);
        reader.onerror = error => reject(error);
    });
}

async function addPrayer(event) {
    event.preventDefault();

    const date = document.getElementById('date').value;
    const title = document.getElementById('title').value;
    const subject = document.getElementById('subject').value;
    const imageFile = document.getElementById('image').files[0];

    if (!date || !title || !subject) {
        alert('Veuillez remplir tous les champs obligatoires !');
        return;
    }

    let imageData = null;
    if (imageFile) {
        if (imageFile.size > 2 * 1024 * 1024) {
            alert('L\'image est trop grosse (max 2Mo)');
            return;
        }
        imageData = await fileToBase64(imageFile);
    }

    const newPrayer = { 
        date, 
        title, 
        subject, 
        image: imageData,
        count: 0 
    };

    try {
        const response = await fetch(`${API_URL}/prayers`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(newPrayer)
        });

        if (response.ok) {
            document.getElementById('prayerForm').reset();
            displayPrayers();
            alert('✅ Sujet ajouté avec succès !');
        } else {
            alert('❌ Erreur lors de l\'ajout');
        }
    } catch (error) {
        console.error('Erreur:', error);
        alert('Erreur de connexion à l\'API');
    }
}

async function deletePrayer(date) {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce sujet ?')) {
        try {
            const response = await fetch(`${API_URL}/prayers/${date}`, {
                method: 'DELETE',
            });

            if (response.ok) {
                displayPrayers();
                alert('✅ Sujet supprimé avec succès !');
            } else {
                const errorData = await response.json();
                alert(`❌ Erreur : ${errorData.message || 'Suppression échouée'}`);
            }
        } catch (error) {
            console.error('Erreur réseau:', error);
            alert('Erreur de connexion à l\'API');
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    displayPrayers();
    document.getElementById('prayerForm').addEventListener('submit', addPrayer);
});

const fontFamily = document.getElementById('fontFamily');
const fontSize = document.getElementById('fontSize');
const fontSizeValue = document.getElementById('fontSizeValue');
const fontColor = document.getElementById('fontColor');

if (!document.getElementById('previewText')) {
    const previewDiv = document.createElement('div');
    previewDiv.className = 'text-preview';
    previewDiv.innerHTML = `
        <h4>Aperçu du texte pour l'application :</h4>
        <div class="preview-content" id="previewText">
            Voici à quoi ressemblera le texte dans l'application
        </div>
    `;
    
    const customizationSection = document.querySelector('.customization-section');
    if (customizationSection) {
        customizationSection.appendChild(previewDiv);
    }
}

const previewText = document.getElementById('previewText');

function updateTextStyle() {
    if (previewText) {
        previewText.style.fontFamily = fontFamily.value;
        previewText.style.fontSize = fontSize.value + 'px';
        previewText.style.color = fontColor.value;
        fontSizeValue.textContent = fontSize.value + 'px';
    }
}

if (fontFamily && fontSize && fontColor) {
    fontFamily.addEventListener('change', updateTextStyle);
    fontSize.addEventListener('input', updateTextStyle);
    fontColor.addEventListener('input', updateTextStyle);
}

function saveTextPreferences() {
    const preferences = {
        fontFamily: fontFamily.value,
        fontSize: fontSize.value,
        fontColor: fontColor.value
    };
    localStorage.setItem('textPreferences', JSON.stringify(preferences));
}

function loadTextPreferences() {
    const saved = localStorage.getItem('textPreferences');
    if (saved) {
        const prefs = JSON.parse(saved);
        fontFamily.value = prefs.fontFamily;
        fontSize.value = prefs.fontSize;
        fontColor.value = prefs.fontColor;
        updateTextStyle();
    }
}

if (fontFamily && fontSize && fontColor) {
    fontFamily.addEventListener('change', saveTextPreferences);
    fontSize.addEventListener('change', saveTextPreferences);
    fontColor.addEventListener('input', saveTextPreferences);
    loadTextPreferences();
}