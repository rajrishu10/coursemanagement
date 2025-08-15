// DOM Elements
const loginBtn = document.getElementById('loginBtn');
const registerBtn = document.getElementById('registerBtn');
const loginModal = new bootstrap.Modal(document.getElementById('loginModal'));
const registerModal = new bootstrap.Modal(document.getElementById('registerModal'));
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const contactForm = document.getElementById('contactForm');
const coursesList = document.getElementById('coursesList');

// Event Listeners
loginBtn.addEventListener('click', () => loginModal.show());
registerBtn.addEventListener('click', () => registerModal.show());

// Form Submissions
loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(loginForm);
    const loginData = {
        email: formData.get('email'),
        password: formData.get('password'),
    };
    
    console.log('Login attempt with data:', {
        email: loginData.email,
        passwordLength: loginData.password.length
    });

    try {
        console.log('Sending login request...');
        const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(loginData),
        });
        
        console.log('Response status:', response.status);
        const data = await response.json();
        console.log('Login response:', data);
        
        if (response.ok) {
            localStorage.setItem('token', data.token);
            window.location.href = '/dashboard.html';
        } else {
            alert(data.message || 'Login failed. Please check your credentials.');
        }
    } catch (error) {
        console.error('Login error:', error);
        alert('An error occurred during login. Please try again.');
    }
});

registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(registerForm);
    const password = formData.get('password');
    const confirmPassword = formData.get('confirmPassword');

    if (password !== confirmPassword) {
        alert('Passwords do not match');
        return;
    }

    if (password.length < 6) {
        alert('Password must be at least 6 characters long');
        return;
    }

    const registerData = {
        name: formData.get('name'),
        email: formData.get('email'),
        password: password,
    };

    console.log('Registration attempt with data:', {
        name: registerData.name,
        email: registerData.email,
        passwordLength: registerData.password.length
    });

    try {
        console.log('Sending registration request...');
        const response = await fetch('/api/auth/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(registerData),
        });
        
        console.log('Response status:', response.status);
        const data = await response.json();
        console.log('Registration response:', data);
        
        if (response.ok) {
            alert('Registration successful! Please login.');
            registerModal.hide();
            loginModal.show();
        } else {
            alert(data.message || 'Registration failed');
        }
    } catch (error) {
        console.error('Registration error:', error);
        alert('An error occurred during registration. Please try again.');
    }
});

contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(contactForm);
    try {
        const response = await fetch('/api/contact', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                name: formData.get('name'),
                email: formData.get('email'),
                message: formData.get('message'),
            }),
        });
        const data = await response.json();
        if (response.ok) {
            alert('Message sent successfully!');
            contactForm.reset();
        } else {
            alert(data.message || 'Failed to send message');
        }
    } catch (error) {
        console.error('Contact form error:', error);
        alert('An error occurred while sending the message');
    }
});

// Load Courses
async function loadCourses() {
    try {
        const response = await fetch('/api/courses');
        const courses = await response.json();
        
        coursesList.innerHTML = courses.map(course => `
            <div class="col-md-4">
                <div class="card course-card">
                    <div class="card-body">
                        <h5 class="card-title">${course.title}</h5>
                        <p class="card-text">${course.description}</p>
                        <p class="card-text">
                            <small class="text-muted">
                                Duration: ${course.duration} | Instructor: ${course.instructor}
                            </small>
                        </p>
                        <button class="btn btn-primary enroll-btn" data-course-id="${course.id}">
                            Enroll Now
                        </button>
                    </div>
                </div>
            </div>
        `).join('');

        // Add event listeners to enroll buttons
        document.querySelectorAll('.enroll-btn').forEach(button => {
            button.addEventListener('click', handleEnrollment);
        });
    } catch (error) {
        console.error('Error loading courses:', error);
        coursesList.innerHTML = '<div class="col-12 text-center">Failed to load courses</div>';
    }
}

// Handle Course Enrollment
async function handleEnrollment(e) {
    const courseId = e.target.dataset.courseId;
    const token = localStorage.getItem('token');

    if (!token) {
        alert('Please login to enroll in courses');
        loginModal.show();
        return;
    }

    try {
        const response = await fetch(`/api/courses/${courseId}/enroll`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
            },
        });
        const data = await response.json();
        if (response.ok) {
            alert('Successfully enrolled in the course!');
        } else {
            alert(data.message || 'Failed to enroll in the course');
        }
    } catch (error) {
        console.error('Enrollment error:', error);
        alert('An error occurred during enrollment');
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadCourses();
}); 