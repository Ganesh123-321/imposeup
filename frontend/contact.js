// Contact Form Functionality
document.addEventListener('DOMContentLoaded', function() {
    const contactForm = document.getElementById('contactForm');
    const formGroups = document.querySelectorAll('.form-group');
    
    // Initialize form interactions
    initFormInteractions();
    
    // Form submission handler
    if (contactForm) {
        contactForm.addEventListener('submit', handleFormSubmission);
    }
});

// ------------------------------
// FORM INPUT INTERACTIONS
// ------------------------------
function initFormInteractions() {
    const formInputs = document.querySelectorAll('.form-group input, .form-group textarea, .form-group select');
    
    formInputs.forEach(input => {
        if (input.value) {
            input.parentElement.classList.add('filled');
        }
        
        input.addEventListener('focus', function() {
            this.parentElement.classList.add('focused');
        });
        
        input.addEventListener('blur', function() {
            this.parentElement.classList.remove('focused');
            if (this.value) {
                this.parentElement.classList.add('filled');
            } else {
                this.parentElement.classList.remove('filled');
            }
        });
        
        input.addEventListener('input', function() {
            validateField(this);
        });
    });
}

// ------------------------------
// VALIDATION
// ------------------------------
function validateField(field) {
    const value = field.value.trim();
    const parent = field.parentElement;
    
    parent.classList.remove('valid', 'error');
    
    if (!value) return;
    
    let isValid = true;
    
    switch (field.type) {
        case 'email':
            isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
            break;
        case 'tel':
            isValid = /^[\d\s\-\+\(\)]{10,}$/.test(value);
            break;
        case 'text':
            isValid = value.length >= 2;
            break;
    }
    
    if (field.tagName === 'TEXTAREA') {
        isValid = value.length >= 10;
    }
    
    if (field.tagName === 'SELECT') {
        isValid = value !== '';
    }
    
    if (isValid) parent.classList.add('valid');
    else parent.classList.add('error');
}

// ------------------------------
// UPDATED BACKEND FORM SUBMISSION
// ------------------------------
async function handleFormSubmission(e) {
    e.preventDefault();

    const form = e.target;
    const submitBtn = form.querySelector('.submit-btn');
    const originalText = submitBtn.innerHTML;

    submitBtn.innerHTML = 'Sending... <i class="fas fa-spinner fa-spin"></i>';
    submitBtn.disabled = true;

    // Prepare form data
    const formData = new FormData();
    formData.append("name", document.getElementById("name").value.trim());
    formData.append("email", document.getElementById("email").value.trim());
    formData.append("phone", document.getElementById("phone").value.trim());
    formData.append("service", document.getElementById("service").value);
    formData.append("message", document.getElementById("message").value.trim());

    const resume = document.getElementById("resume").files[0];
    if (resume) formData.append("resume", resume);

    try {
        const response = await fetch("http://localhost:5000/api/contact", {
            method: "POST",
            body: formData
        });

        const data = await response.json();

        if (data.ok) {
            submitBtn.innerHTML = 'Message Sent! <i class="fas fa-check"></i>';
            submitBtn.style.background = 'linear-gradient(135deg, #2ecc71, #27ae60)';

            showNotification("Message sent successfully!", "success");

            form.reset();
            document.querySelectorAll('.form-group').forEach(g => g.classList.remove('filled', 'valid'));

            document.getElementById("resumePreview").innerText = "";
        } else {
            showNotification(data.error || "Failed to send message", "error");
        }
    } catch (error) {
        console.error(error);
        showNotification("Server error! Please try again.", "error");
    }

    // Reset button after 2 seconds
    setTimeout(() => {
        submitBtn.innerHTML = originalText;
        submitBtn.style.background = 'linear-gradient(135deg, #667eea, #764ba2)';
        submitBtn.disabled = false;
    }, 2000);
}

// ------------------------------
// NOTIFICATION POPUP
// ------------------------------
function showNotification(message, type) {
    const existing = document.querySelector(".notification");
    if (existing) existing.remove();

    const notification = document.createElement("div");
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas ${type === "success" ? "fa-check-circle" : "fa-exclamation-circle"}"></i>
            <span>${message}</span>
        </div>
    `;

    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === "success" ? "#27ae60" : "#e74c3c"};
        color: white;
        padding: 15px 25px;
        border-radius: 10px;
        box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
        z-index: 1000;
        animation: slideInRight 0.5s ease, slideOutRight 0.5s ease 3s forwards;
        max-width: 400px;
    `;

    document.body.appendChild(notification);

    setTimeout(() => {
        if (notification.parentNode) notification.remove();
    }, 3500);
}

// ------------------------------
// RESUME FILE PREVIEW
// ------------------------------
document.getElementById("resume")?.addEventListener("change", () => {
    const file = document.getElementById("resume").files[0];
    document.getElementById("resumePreview").innerText = file
        ? `Selected: ${file.name} (${Math.round(file.size / 1024)} KB)`
        : "";
});

// ------------------------------
// REMAINING ANIMATIONS + MENU LOGIC (UNCHANGED)
// ------------------------------

const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");

menuToggle.addEventListener("click", () => {
  mainNav.classList.toggle("active");
});
