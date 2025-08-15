// Check if user is logged in
const token = localStorage.getItem('token');
if (!token) {
    window.location.href = '/';
}

// DOM Elements
const profileInfo = document.getElementById('profileInfo');
const studentName = document.getElementById('studentName');
const studentEmail = document.getElementById('studentEmail');
const profileName = document.getElementById('profileName');
const profileEmail = document.getElementById('profileEmail');
const enrolledCourses = document.getElementById('enrolledCourses');
const enrolledCoursesSummary = document.getElementById('enrolledCoursesSummary');
const availableCourses = document.getElementById('availableCourses');
const editProfileForm = document.getElementById('editProfileForm');
const logoutBtn = document.getElementById('logoutBtn');

// Navigation
document.querySelectorAll('.nav-link[data-section]').forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const section = e.target.closest('.nav-link').dataset.section;
        switchSection(section);
    });
});

// Add event listener for View Full Profile button
document.querySelector('button[data-section="profile"]').addEventListener('click', (e) => {
    e.preventDefault();
    switchSection('profile');
});

// Switch between sections
function switchSection(sectionId) {
    // Hide all sections
    document.querySelectorAll('.content-section').forEach(section => {
        section.classList.remove('active');
    });
    
    // Show selected section
    document.getElementById(`${sectionId}-section`).classList.add('active');
    
    // Update navigation active state
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
        if (link.dataset.section === sectionId) {
            link.classList.add('active');
        }
    });
}

// Load Profile Information
async function loadProfile() {
    try {
        const response = await fetch('/api/students/profile', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        const data = await response.json();
        
        if (response.ok) {
            // Update dashboard profile summary
            studentName.textContent = data.name || 'Not set';
            studentEmail.textContent = data.email || 'Not set';
            
            // Update full profile view
            profileName.textContent = data.name || 'Not set';
            profileEmail.textContent = data.email || 'Not set';
            
            // Pre-fill edit form
            document.getElementById('name').value = data.name || '';
            document.getElementById('email').value = data.email || '';
        } else {
            throw new Error(data.message);
        }
    } catch (error) {
        console.error('Error loading profile:', error);
        profileInfo.innerHTML = `
            <div class="alert alert-danger" role="alert">
                <i class="fas fa-exclamation-circle"></i> Failed to load profile information
            </div>`;
    }
}

// Load Enrolled Courses
async function loadEnrolledCourses() {
    try {
        const response = await fetch('/api/students/courses', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        const data = await response.json();
        
        if (response.ok) {
            const coursesHtml = data && data.length > 0 ? data.map(course => `
                <div class="card mb-3 shadow-sm">
                    <div class="card-body">
                        <div class="d-flex justify-content-between align-items-center">
                            <h5 class="card-title mb-0">${course.title}</h5>
                            <span class="badge bg-success">Enrolled</span>
                        </div>
                        <p class="card-text mt-3">${course.description}</p>
                        <div class="d-flex justify-content-between align-items-center mt-3">
                            <div>
                                <span class="text-muted me-3">
                                    <i class="fas fa-clock"></i> ${course.duration}
                                </span>
                                <span class="text-muted">
                                    <i class="fas fa-user"></i> ${course.instructor}
                                </span>
                            </div>
                            <button class="btn btn-outline-primary btn-sm view-course-btn" data-course-id="${course._id}">
                                View Course
                            </button>
                        </div>
                    </div>
                </div>
            `).join('') : `
                <div class="text-center py-4">
                    <i class="fas fa-book-open fa-3x text-muted mb-3"></i>
                    <p class="text-muted">You are not enrolled in any courses yet.</p>
                    <p class="text-muted">Browse available courses below to get started!</p>
                </div>`;

            // Update both enrolled courses sections
            enrolledCourses.innerHTML = coursesHtml;
            enrolledCoursesSummary.innerHTML = data && data.length > 0 ? 
                data.slice(0, 3).map(course => `
                    <div class="card mb-3 shadow-sm">
                        <div class="card-body">
                            <h5 class="card-title">${course.title}</h5>
                            <p class="card-text">${course.description}</p>
                        </div>
                    </div>
                `).join('') : '<p class="text-muted">No courses enrolled yet.</p>';

            // Add event listeners to view course buttons
            document.querySelectorAll('.view-course-btn').forEach(button => {
                button.addEventListener('click', (e) => {
                    const courseId = e.target.dataset.courseId;
                    showToast('Info', 'Course view functionality coming soon!', 'info');
                });
            });
        } else {
            throw new Error(data.message);
        }
    } catch (error) {
        console.error('Error loading enrolled courses:', error);
        const errorHtml = `
            <div class="alert alert-danger" role="alert">
                <i class="fas fa-exclamation-circle"></i> Failed to load enrolled courses
            </div>`;
        enrolledCourses.innerHTML = errorHtml;
        enrolledCoursesSummary.innerHTML = errorHtml;
    }
}

// Load Available Courses
async function loadAvailableCourses() {
    try {
        const response = await fetch('/api/courses');
        const data = await response.json();
        
        if (response.ok) {
            if (!data || data.length === 0) {
                availableCourses.innerHTML = `
                    <div class="text-center py-4">
                        <i class="fas fa-book fa-3x text-muted mb-3"></i>
                        <p class="text-muted">No courses available at the moment.</p>
                    </div>`;
            } else {
                availableCourses.innerHTML = data.map(course => `
                    <div class="col-md-4 mb-4">
                        <div class="card course-card h-100 shadow-sm">
                            <div class="card-body">
                                <h5 class="card-title">${course.title}</h5>
                                <p class="card-text">${course.description}</p>
                                <div class="mt-3">
                                    <span class="badge bg-info me-2">
                                        <i class="fas fa-clock"></i> ${course.duration}
                                    </span>
                                    <span class="badge bg-secondary">
                                        <i class="fas fa-user"></i> ${course.instructor}
                                    </span>
                                </div>
                            </div>
                            <div class="card-footer bg-transparent border-top-0">
                                <button class="btn btn-primary w-100 enroll-btn" data-course-id="${course._id}">
                                    <i class="fas fa-plus-circle me-2"></i>Enroll Now
                                </button>
                            </div>
                        </div>
                    </div>
                `).join('');

                // Add event listeners to enroll buttons
                document.querySelectorAll('.enroll-btn').forEach(button => {
                    button.addEventListener('click', handleEnrollment);
                });
            }
        } else {
            throw new Error(data.message);
        }
    } catch (error) {
        console.error('Error loading available courses:', error);
        availableCourses.innerHTML = `
            <div class="alert alert-danger" role="alert">
                <i class="fas fa-exclamation-circle"></i> Failed to load available courses
            </div>`;
    }
}

// Handle Course Enrollment
async function handleEnrollment(e) {
    const button = e.target;
    const courseId = button.dataset.courseId;
    
    if (!courseId) {
        showToast('Error', 'Invalid course ID', 'error');
        return;
    }
    
    // Disable button and show loading state
    button.disabled = true;
    button.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Enrolling...';
    
    try {
        const response = await fetch(`/api/students/courses/${courseId}/enroll`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        const data = await response.json();
        
        if (response.ok) {
            showToast('Success', 'Successfully enrolled in the course!', 'success');
            button.closest('.col-md-4').remove();
            loadEnrolledCourses();
            
            if (document.querySelectorAll('.course-card').length === 0) {
                availableCourses.innerHTML = `
                    <div class="text-center py-4">
                        <i class="fas fa-check-circle fa-3x text-success mb-3"></i>
                        <p class="text-muted">You have enrolled in all available courses!</p>
                    </div>`;
            }
        } else {
            throw new Error(data.message);
        }
    } catch (error) {
        console.error('Enrollment error:', error);
        showToast('Error', error.message || 'Failed to enroll in course', 'error');
        button.disabled = false;
        button.innerHTML = '<i class="fas fa-plus-circle me-2"></i>Enroll Now';
    }
}

// Handle Profile Update
editProfileForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(editProfileForm);
    
    try {
        const response = await fetch('/api/students/profile', {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                name: formData.get('name'),
                email: formData.get('email')
            })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showToast('Success', 'Profile updated successfully!', 'success');
            loadProfile();
            bootstrap.Modal.getInstance(document.getElementById('editProfileModal')).hide();
        } else {
            throw new Error(data.message);
        }
    } catch (error) {
        console.error('Profile update error:', error);
        showToast('Error', error.message || 'Failed to update profile', 'error');
    }
});

// Handle Logout
logoutBtn.addEventListener('click', (e) => {
    e.preventDefault();
    localStorage.removeItem('token');
    window.location.href = '/';
});

// Toast Notification
function showToast(title, message, type = 'info') {
    const toastContainer = createToastContainer();
    const toast = document.createElement('div');
    toast.className = `toast align-items-center text-white bg-${type} border-0`;
    toast.setAttribute('role', 'alert');
    toast.setAttribute('aria-live', 'assertive');
    toast.setAttribute('aria-atomic', 'true');
    
    toast.innerHTML = `
        <div class="d-flex">
            <div class="toast-body">
                <strong>${title}</strong><br>
                ${message}
            </div>
            <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
        </div>
    `;
    
    toastContainer.appendChild(toast);
    const bsToast = new bootstrap.Toast(toast);
    bsToast.show();
    
    toast.addEventListener('hidden.bs.toast', () => {
        toast.remove();
    });
}

function createToastContainer() {
    let container = document.querySelector('.toast-container');
    if (!container) {
        container = document.createElement('div');
        container.className = 'toast-container position-fixed bottom-0 end-0 p-3';
        document.body.appendChild(container);
    }
    return container;
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadProfile();
    loadEnrolledCourses();
    loadAvailableCourses();
}); 