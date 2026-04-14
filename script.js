//=============== DOM ELEMENTS ===============
const navMenu = document.getElementById('nav-menu');
const navToggle = document.getElementById('nav-toggle');
const navClose = document.getElementById('nav-close');
const navLinks = document.querySelectorAll('.nav__link');
const themeToggle = document.getElementById('theme-toggle');
const header = document.getElementById('header');
const scrollUp = document.getElementById('scroll-up');
const loading = document.getElementById('loading');
const bookingForm = document.getElementById('bookingForm');
const serviceSelect = document.getElementById('service');
const dateInput = document.getElementById('date');
const timeSlots = document.getElementById('timeSlots');
const modal = document.getElementById('bookingModal');
const modalClose = document.getElementById('modalClose');
const modalBody = document.getElementById('modalBody');
const contactForm = document.getElementById('contactForm');

//=============== TIME SLOTS DATA ===============
const timeSlotsData = [
    '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
    '12:00', '12:30', '13:00', '13:30', '14:00', '14:30',
    '15:00', '15:30', '16:00', '16:30', '17:00', '17:30'
];

//=============== BOOKINGS STORAGE ===============
let bookings = JSON.parse(localStorage.getItem('smartBookings')) || [];

//=============== LOADING ANIMATION ===============
window.addEventListener('load', () => {
    setTimeout(() => {
        loading.classList.add('hide');
    }, 1000);
});

//=============== NAVIGATION ===============
if (navToggle) {
    navToggle.addEventListener('click', () => {
        navMenu.classList.add('show');
    });
}

if (navClose) {
    navClose.addEventListener('click', () => {
        navMenu.classList.remove('show');
    });
}

navLinks.forEach(link => {
    link.addEventListener('click', () => {
        navMenu.classList.remove('show');
        // Remove active class from all links
        navLinks.forEach(l => l.classList.remove('active'));
        // Add active class to clicked link
        link.classList.add('active');
    });
});

//=============== THEME TOGGLE ===============
if (themeToggle) {
    themeToggle.addEventListener('click', () => {
        document.body.classList.toggle('dark-theme');
        const isDark = document.body.classList.contains('dark-theme');
        localStorage.setItem('darkTheme', isDark);
        themeToggle.innerHTML = isDark ? '☀️' : '🌙';
    });
}

// Load theme preference
const darkTheme = localStorage.getItem('darkTheme') === 'true';
if (darkTheme) {
    document.body.classList.add('dark-theme');
    themeToggle.innerHTML = '☀️';
}

//=============== STICKY HEADER ===============
window.addEventListener('scroll', () => {
    if (window.scrollY >= 50) {
        header.classList.add('sticky');
    } else {
        header.classList.remove('sticky');
    }
});

//=============== SCROLL UP ===============
window.addEventListener('scroll', () => {
    if (window.scrollY >= 200) {
        scrollUp.classList.add('show');
    } else {
        scrollUp.classList.remove('show');
    }
});

//=============== SMOOTH SCROLLING ===============
navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const targetId = link.getAttribute('href').substring(1);
        const targetSection = document.getElementById(targetId);
        if (targetSection) {
            targetSection.scrollIntoView({ behavior: 'smooth' });
        }
    });
});

//=============== INTERSECTION OBSERVER FOR ANIMATIONS ===============
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('animate');
        }
    });
}, observerOptions);

// Observe sections for animations
document.querySelectorAll('.section').forEach(section => {
    observer.observe(section);
});

//=============== BOOKING SYSTEM ===============
// Generate time slots
function generateTimeSlots(selectedDate, selectedService) {
    timeSlots.innerHTML = '';
    const today = new Date().toISOString().split('T')[0];

    if (!selectedDate || selectedDate < today) {
        timeSlots.innerHTML = '<p>Please select a future date.</p>';
        return;
    }

    timeSlotsData.forEach(slot => {
        const slotElement = document.createElement('div');
        slotElement.className = 'slot';
        slotElement.textContent = slot;

        // Check if slot is booked
        const isBooked = bookings.some(booking =>
            booking.date === selectedDate &&
            booking.service === selectedService &&
            booking.time === slot
        );

        if (isBooked) {
            slotElement.classList.add('booked');
            slotElement.textContent += ' (Booked)';
        } else {
            slotElement.addEventListener('click', () => {
                // Remove selected class from all slots
                document.querySelectorAll('.slot').forEach(s => s.classList.remove('selected'));
                // Add selected class to clicked slot
                slotElement.classList.add('selected');
            });
        }

        timeSlots.appendChild(slotElement);
    });
}

// Update time slots when date or service changes
if (dateInput) {
    dateInput.addEventListener('change', () => {
        const selectedService = serviceSelect.value;
        const selectedDate = dateInput.value;
        generateTimeSlots(selectedDate, selectedService);
    });
}

if (serviceSelect) {
    serviceSelect.addEventListener('change', () => {
        const selectedService = serviceSelect.value;
        const selectedDate = dateInput.value;
        if (selectedDate) {
            generateTimeSlots(selectedDate, selectedService);
        }
    });
}

//=============== FORM VALIDATION ===============
function validateForm(formData) {
    const errors = [];

    if (!formData.name.trim()) errors.push('Name is required');
    if (!formData.email.trim()) errors.push('Email is required');
    if (!formData.email.includes('@')) errors.push('Valid email is required');
    if (!formData.phone.trim()) errors.push('Phone is required');
    if (!formData.service) errors.push('Service selection is required');
    if (!formData.date) errors.push('Date selection is required');
    if (!formData.time) errors.push('Time slot selection is required');

    return errors;
}

//=============== BOOKING FORM SUBMISSION ===============
if (bookingForm) {
    bookingForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const formData = {
            name: document.getElementById('name').value,
            email: document.getElementById('email').value,
            phone: document.getElementById('phone').value,
            service: serviceSelect.value,
            date: dateInput.value,
            time: document.querySelector('.slot.selected')?.textContent.split(' ')[0] || ''
        };

        const errors = validateForm(formData);

        if (errors.length > 0) {
            alert('Please fix the following errors:\n' + errors.join('\n'));
            return;
        }

        // Save booking
        bookings.push(formData);
        localStorage.setItem('smartBookings', JSON.stringify(bookings));

        // Show confirmation modal
        showBookingModal(formData);

        // Reset form
        bookingForm.reset();
        timeSlots.innerHTML = '';
    });
}

//=============== BOOKING MODAL ===============
function showBookingModal(booking) {
    modalBody.innerHTML = `
        <div class="booking-confirmation">
            <h4>Booking Details</h4>
            <p><strong>Name:</strong> ${booking.name}</p>
            <p><strong>Email:</strong> ${booking.email}</p>
            <p><strong>Phone:</strong> ${booking.phone}</p>
            <p><strong>Service:</strong> ${booking.service.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}</p>
            <p><strong>Date:</strong> ${new Date(booking.date).toLocaleDateString()}</p>
            <p><strong>Time:</strong> ${booking.time}</p>
            <p class="confirmation-message">Your booking has been confirmed! You will receive a confirmation email shortly.</p>
        </div>
    `;
    modal.classList.add('show');
}

if (modalClose) {
    modalClose.addEventListener('click', () => {
        modal.classList.remove('show');
    });
}

modal.addEventListener('click', (e) => {
    if (e.target === modal) {
        modal.classList.remove('show');
    }
});

//=============== CONTACT FORM ===============
if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const formData = {
            name: document.getElementById('contactName').value,
            email: document.getElementById('contactEmail').value,
            message: document.getElementById('contactMessage').value
        };

        // Simple validation
        if (!formData.name || !formData.email || !formData.message) {
            alert('Please fill in all fields');
            return;
        }

        // In a real app, this would send to a server
        alert('Thank you for your message! We will get back to you soon.');
        contactForm.reset();
    });
}

//=============== SET MIN DATE FOR DATE INPUT ===============
const today = new Date().toISOString().split('T')[0];
if (dateInput) {
    dateInput.min = today;
}

//=============== INITIALIZE ===============
document.addEventListener('DOMContentLoaded', () => {
    // Set header height variable
    const headerHeight = header.offsetHeight;
    document.documentElement.style.setProperty('--header-height', `${headerHeight}px`);

    // Initialize theme toggle icon
    const isDark = document.body.classList.contains('dark-theme');
    themeToggle.innerHTML = isDark ? '☀️' : '🌙';
});