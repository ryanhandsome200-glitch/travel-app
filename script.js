// Global Variables
let currentUser = null;
let bookings = [];
let recommendations = [];
let destinations = [];
let currentLocation = null;

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    loadRecommendations();
    setupEventListeners();
    requestLocation();
});

// Initialize Application
function initializeApp() {
    // Check if user is logged in
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        updateNavigation();
        loadUserData();
    }
    
    // Set default dates
    setDefaultDates();
    
    // Initialize chat
    initializeChat();
    
    // Load sample data
    loadSampleData();
}

// Set default dates for forms
function setDefaultDates() {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const nextWeek = new Date(today);
    nextWeek.setDate(nextWeek.getDate() + 7);
    
    const todayStr = today.toISOString().split('T')[0];
    const tomorrowStr = tomorrow.toISOString().split('T')[0];
    const nextWeekStr = nextWeek.toISOString().split('T')[0];
    
    // Flight dates
    document.getElementById('flight-departure').value = tomorrowStr;
    document.getElementById('flight-return').value = nextWeekStr;
    
    // Hotel dates
    document.getElementById('hotel-checkin').value = tomorrowStr;
    document.getElementById('hotel-checkout').value = nextWeekStr;
    
    // Car dates
    document.getElementById('car-pickup-date').value = tomorrowStr;
    document.getElementById('car-return-date').value = nextWeekStr;
    
    // Activity date
    document.getElementById('activity-date').value = tomorrowStr;
}

// Event Listeners
function setupEventListeners() {
    // Tab switching
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            switchTab(this.dataset.tab);
        });
    });
    
    // Form submissions
    document.getElementById('login-form').addEventListener('submit', handleLogin);
    document.getElementById('register-form').addEventListener('submit', handleRegister);
    
    // Search inputs with autocomplete
    setupAutocomplete('flight-from', getCities);
    setupAutocomplete('flight-to', getCities);
    setupAutocomplete('hotel-destination', getCities);
    setupAutocomplete('car-pickup', getCities);
    setupAutocomplete('activity-destination', getCities);
    
    // Mobile menu
    document.querySelector('.hamburger').addEventListener('click', toggleMobileMenu);
    
    // Close modals when clicking outside
    window.addEventListener('click', function(event) {
        if (event.target.classList.contains('modal')) {
            event.target.style.display = 'none';
        }
    });
    
    // Chat input
    document.getElementById('chat-message').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            sendMessage();
        }
    });
}

// Tab Switching
function switchTab(tabName) {
    // Update tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
    
    // Update forms
    document.querySelectorAll('.search-form').forEach(form => {
        form.classList.remove('active');
    });
    document.getElementById(`${tabName}-form`).classList.add('active');
}

// Autocomplete functionality
function setupAutocomplete(inputId, dataSource) {
    const input = document.getElementById(inputId);
    const suggestionsDiv = input.parentNode.querySelector('.suggestions');
    
    input.addEventListener('input', function() {
        const value = this.value.toLowerCase();
        if (value.length < 2) {
            suggestionsDiv.style.display = 'none';
            return;
        }
        
        const suggestions = dataSource().filter(item => 
            item.toLowerCase().includes(value)
        );
        
        if (suggestions.length > 0) {
            suggestionsDiv.innerHTML = suggestions.slice(0, 5).map(suggestion => 
                `<div class="suggestion-item" onclick="selectSuggestion('${inputId}', '${suggestion}')">${suggestion}</div>`
            ).join('');
            suggestionsDiv.style.display = 'block';
        } else {
            suggestionsDiv.style.display = 'none';
        }
    });
    
    // Hide suggestions when clicking outside
    document.addEventListener('click', function(e) {
        if (!input.contains(e.target) && !suggestionsDiv.contains(e.target)) {
            suggestionsDiv.style.display = 'none';
        }
    });
}

function selectSuggestion(inputId, value) {
    document.getElementById(inputId).value = value;
    document.getElementById(inputId).parentNode.querySelector('.suggestions').style.display = 'none';
}

// Get cities for autocomplete
function getCities() {
    return [
        'New York, NY', 'Los Angeles, CA', 'Chicago, IL', 'Houston, TX', 'Phoenix, AZ',
        'Philadelphia, PA', 'San Antonio, TX', 'San Diego, CA', 'Dallas, TX', 'San Jose, CA',
        'London, UK', 'Paris, France', 'Tokyo, Japan', 'Sydney, Australia', 'Dubai, UAE',
        'Singapore', 'Hong Kong', 'Bangkok, Thailand', 'Barcelona, Spain', 'Rome, Italy',
        'Amsterdam, Netherlands', 'Berlin, Germany', 'Vienna, Austria', 'Prague, Czech Republic',
        'Istanbul, Turkey', 'Mumbai, India', 'Delhi, India', 'Beijing, China', 'Shanghai, China',
        'Seoul, South Korea', 'Bangkok, Thailand', 'Kuala Lumpur, Malaysia', 'Jakarta, Indonesia',
        'Manila, Philippines', 'Ho Chi Minh City, Vietnam', 'Bali, Indonesia', 'Phuket, Thailand'
    ];
}

// Search Functions
function searchFlights() {
    const from = document.getElementById('flight-from').value;
    const to = document.getElementById('flight-to').value;
    const departure = document.getElementById('flight-departure').value;
    const returnDate = document.getElementById('flight-return').value;
    const passengers = document.getElementById('flight-passengers').value;
    
    if (!from || !to || !departure) {
        showNotification('Please fill in all required fields', 'error');
        return;
    }
    
    // Store search parameters for the flights page
    const searchParams = {
        from: from,
        to: to,
        departure: departure,
        returnDate: returnDate,
        passengers: passengers
    };
    
    localStorage.setItem('flightSearchParams', JSON.stringify(searchParams));
    
    // Redirect to flights page
    window.location.href = 'flights.html';
}

function searchHotels() {
    const destination = document.getElementById('hotel-destination').value;
    const checkin = document.getElementById('hotel-checkin').value;
    const checkout = document.getElementById('hotel-checkout').value;
    const guests = document.getElementById('hotel-guests').value;
    
    if (!destination || !checkin || !checkout) {
        showNotification('Please fill in all required fields', 'error');
        return;
    }
    
    // Store search parameters for the hotels page
    const searchParams = {
        destination: destination,
        checkin: checkin,
        checkout: checkout,
        guests: guests
    };
    
    localStorage.setItem('hotelSearchParams', JSON.stringify(searchParams));
    
    // Redirect to hotels page
    window.location.href = 'hotels.html';
}

function searchCars() {
    const pickup = document.getElementById('car-pickup').value;
    const pickupDate = document.getElementById('car-pickup-date').value;
    const returnDate = document.getElementById('car-return-date').value;
    const carType = document.getElementById('car-type').value;
    
    if (!pickup || !pickupDate || !returnDate) {
        showNotification('Please fill in all required fields', 'error');
        return;
    }
    
    // Store search parameters for the cars page
    const searchParams = {
        pickup: pickup,
        pickupDate: pickupDate,
        returnDate: returnDate,
        carType: carType
    };
    
    localStorage.setItem('carSearchParams', JSON.stringify(searchParams));
    
    // Redirect to cars page
    window.location.href = 'cars.html';
}

function searchActivities() {
    const destination = document.getElementById('activity-destination').value;
    const date = document.getElementById('activity-date').value;
    const category = document.getElementById('activity-category').value;
    const participants = document.getElementById('activity-participants').value;
    
    if (!destination || !date) {
        showNotification('Please fill in all required fields', 'error');
        return;
    }
    
    // Store search parameters for the activities page
    const searchParams = {
        destination: destination,
        date: date,
        category: category,
        participants: participants
    };
    
    localStorage.setItem('activitySearchParams', JSON.stringify(searchParams));
    
    // Redirect to activities page
    window.location.href = 'activities.html';
}

// Generate sample results
function generateFlightResults(from, to, departure, returnDate, passengers) {
    const airlines = ['American Airlines', 'Delta', 'United', 'Southwest', 'JetBlue'];
    const results = [];
    
    for (let i = 0; i < 5; i++) {
        results.push({
            id: `flight-${i}`,
            airline: airlines[Math.floor(Math.random() * airlines.length)],
            from: from,
            to: to,
            departure: departure,
            return: returnDate,
            price: Math.floor(Math.random() * 800) + 200,
            duration: `${Math.floor(Math.random() * 8) + 2}h ${Math.floor(Math.random() * 60)}m`,
            stops: Math.floor(Math.random() * 3),
            rating: (Math.random() * 2 + 3).toFixed(1)
        });
    }
    
    return results;
}

function generateHotelResults(destination, checkin, checkout, guests) {
    const hotelNames = ['Grand Hotel', 'Luxury Resort', 'City Center Hotel', 'Boutique Inn', 'Business Hotel'];
    const results = [];
    
    for (let i = 0; i < 5; i++) {
        results.push({
            id: `hotel-${i}`,
            name: hotelNames[Math.floor(Math.random() * hotelNames.length)],
            destination: destination,
            checkin: checkin,
            checkout: checkout,
            price: Math.floor(Math.random() * 300) + 100,
            rating: (Math.random() * 2 + 3).toFixed(1),
            amenities: ['WiFi', 'Pool', 'Gym', 'Spa', 'Restaurant'].slice(0, Math.floor(Math.random() * 3) + 2),
            image: `https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400&h=300&fit=crop`
        });
    }
    
    return results;
}

function generateCarResults(pickup, pickupDate, returnDate, carType) {
    const carBrands = ['Toyota Camry', 'Honda Accord', 'BMW 3 Series', 'Mercedes C-Class', 'Audi A4'];
    const results = [];
    
    for (let i = 0; i < 5; i++) {
        results.push({
            id: `car-${i}`,
            name: carBrands[Math.floor(Math.random() * carBrands.length)],
            pickup: pickup,
            pickupDate: pickupDate,
            returnDate: returnDate,
            price: Math.floor(Math.random() * 100) + 30,
            type: carType,
            rating: (Math.random() * 2 + 3).toFixed(1),
            features: ['AC', 'GPS', 'Bluetooth', 'USB', 'Automatic'].slice(0, Math.floor(Math.random() * 3) + 2)
        });
    }
    
    return results;
}

function generateActivityResults(destination, date, category, participants) {
    const activities = ['City Tour', 'Museum Visit', 'Food Tour', 'Adventure Sports', 'Cultural Experience'];
    const results = [];
    
    for (let i = 0; i < 5; i++) {
        results.push({
            id: `activity-${i}`,
            name: activities[Math.floor(Math.random() * activities.length)],
            destination: destination,
            date: date,
            price: Math.floor(Math.random() * 150) + 25,
            duration: `${Math.floor(Math.random() * 6) + 2} hours`,
            rating: (Math.random() * 2 + 3).toFixed(1),
            category: category,
            image: `https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=400&h=300&fit=crop`
        });
    }
    
    return results;
}

// Show search results
function showFlightResults(flights) {
    const resultsHTML = `
        <div class="search-results">
            <h2>Flight Results</h2>
            <div class="results-grid">
                ${flights.map(flight => `
                    <div class="result-card">
                        <div class="result-header">
                            <h3>${flight.airline}</h3>
                            <div class="price">$${flight.price}</div>
                        </div>
                        <div class="result-details">
                            <p><strong>Route:</strong> ${flight.from} → ${flight.to}</p>
                            <p><strong>Duration:</strong> ${flight.duration}</p>
                            <p><strong>Stops:</strong> ${flight.stops === 0 ? 'Direct' : flight.stops + ' stop(s)'}</p>
                            <div class="rating">
                                <i class="fas fa-star"></i>
                                <span>${flight.rating}</span>
                            </div>
                        </div>
                        <button class="btn-primary" onclick="bookFlight('${flight.id}')">Book Now</button>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
    
    showResultsModal(resultsHTML);
}

function showHotelResults(hotels) {
    const resultsHTML = `
        <div class="search-results">
            <h2>Hotel Results</h2>
            <div class="results-grid">
                ${hotels.map(hotel => `
                    <div class="result-card">
                        <img src="${hotel.image}" alt="${hotel.name}">
                        <div class="result-header">
                            <h3>${hotel.name}</h3>
                            <div class="price">$${hotel.price}/night</div>
                        </div>
                        <div class="result-details">
                            <p><strong>Location:</strong> ${hotel.destination}</p>
                            <p><strong>Amenities:</strong> ${hotel.amenities.join(', ')}</p>
                            <div class="rating">
                                <i class="fas fa-star"></i>
                                <span>${hotel.rating}</span>
                            </div>
                        </div>
                        <button class="btn-primary" onclick="bookHotel('${hotel.id}')">Book Now</button>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
    
    showResultsModal(resultsHTML);
}

function showCarResults(cars) {
    const resultsHTML = `
        <div class="search-results">
            <h2>Car Rental Results</h2>
            <div class="results-grid">
                ${cars.map(car => `
                    <div class="result-card">
                        <div class="result-header">
                            <h3>${car.name}</h3>
                            <div class="price">$${car.price}/day</div>
                        </div>
                        <div class="result-details">
                            <p><strong>Type:</strong> ${car.type}</p>
                            <p><strong>Features:</strong> ${car.features.join(', ')}</p>
                            <div class="rating">
                                <i class="fas fa-star"></i>
                                <span>${car.rating}</span>
                            </div>
                        </div>
                        <button class="btn-primary" onclick="bookCar('${car.id}')">Book Now</button>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
    
    showResultsModal(resultsHTML);
}

function showActivityResults(activities) {
    const resultsHTML = `
        <div class="search-results">
            <h2>Activity Results</h2>
            <div class="results-grid">
                ${activities.map(activity => `
                    <div class="result-card">
                        <img src="${activity.image}" alt="${activity.name}">
                        <div class="result-header">
                            <h3>${activity.name}</h3>
                            <div class="price">$${activity.price}</div>
                        </div>
                        <div class="result-details">
                            <p><strong>Duration:</strong> ${activity.duration}</p>
                            <p><strong>Category:</strong> ${activity.category}</p>
                            <div class="rating">
                                <i class="fas fa-star"></i>
                                <span>${activity.rating}</span>
                            </div>
                        </div>
                        <button class="btn-primary" onclick="bookActivity('${activity.id}')">Book Now</button>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
    
    showResultsModal(resultsHTML);
}

function showResultsModal(content) {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.style.display = 'block';
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 1000px; width: 90%;">
            <span class="close" onclick="this.parentElement.parentElement.remove()">&times;</span>
            ${content}
        </div>
    `;
    document.body.appendChild(modal);
}

// Booking Functions
function bookFlight(flightId) {
    if (!currentUser) {
        showLogin();
        return;
    }
    
    showBookingForm('flight', flightId);
}

function bookHotel(hotelId) {
    if (!currentUser) {
        showLogin();
        return;
    }
    
    showBookingForm('hotel', hotelId);
}

function bookCar(carId) {
    if (!currentUser) {
        showLogin();
        return;
    }
    
    showBookingForm('car', carId);
}

function bookActivity(activityId) {
    if (!currentUser) {
        showLogin();
        return;
    }
    
    showBookingForm('activity', activityId);
}

function showBookingForm(type, itemId) {
    const formHTML = `
        <div class="booking-form">
            <h2>Complete Your Booking</h2>
            <form id="booking-form">
                <div class="form-group">
                    <label>Full Name</label>
                    <input type="text" id="booking-name" value="${currentUser.name}" required>
                </div>
                <div class="form-group">
                    <label>Email</label>
                    <input type="email" id="booking-email" value="${currentUser.email}" required>
                </div>
                <div class="form-group">
                    <label>Phone</label>
                    <input type="tel" id="booking-phone" required>
                </div>
                <div class="form-group">
                    <label>Special Requests</label>
                    <textarea id="booking-requests" rows="3"></textarea>
                </div>
                <div class="payment-section">
                    <h3>Payment Information</h3>
                    <div class="form-group">
                        <label>Card Number</label>
                        <input type="text" id="card-number" placeholder="1234 5678 9012 3456" required>
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label>Expiry Date</label>
                            <input type="text" id="card-expiry" placeholder="MM/YY" required>
                        </div>
                        <div class="form-group">
                            <label>CVV</label>
                            <input type="text" id="card-cvv" placeholder="123" required>
                        </div>
                    </div>
                    <div class="form-group">
                        <label>Cardholder Name</label>
                        <input type="text" id="card-name" required>
                    </div>
                </div>
                <button type="submit" class="btn-primary">Complete Booking</button>
            </form>
        </div>
    `;
    
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.style.display = 'block';
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 600px;">
            <span class="close" onclick="this.parentElement.parentElement.remove()">&times;</span>
            ${formHTML}
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Handle form submission
    modal.querySelector('#booking-form').addEventListener('submit', function(e) {
        e.preventDefault();
        processBooking(type, itemId, modal);
    });
}

function processBooking(type, itemId, modal) {
    showNotification('Processing your booking...', 'info');
    
    // Simulate payment processing
    setTimeout(() => {
        const booking = {
            id: 'BK' + Date.now(),
            type: type,
            itemId: itemId,
            userId: currentUser.id,
            status: 'confirmed',
            date: new Date().toISOString(),
            name: document.getElementById('booking-name').value,
            email: document.getElementById('booking-email').value,
            phone: document.getElementById('booking-phone').value
        };
        
        bookings.push(booking);
        localStorage.setItem('bookings', JSON.stringify(bookings));
        
        modal.remove();
        showNotification('Booking confirmed! Confirmation sent to your email.', 'success');
        
        // Send confirmation notification
        setTimeout(() => {
            showNotification(`Booking ${booking.id} confirmed for ${booking.name}`, 'info');
        }, 3000);
        
    }, 2000);
}

// User Authentication
function showLogin() {
    document.getElementById('login-modal').style.display = 'block';
}

function showRegister() {
    document.getElementById('login-modal').style.display = 'none';
    document.getElementById('register-modal').style.display = 'block';
}

function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    
    // Sample user credentials for demo
    const sampleUsers = {
        'demo@luxtravel.com': {
            password: 'demo123',
            user: {
                id: 1001,
                name: 'Demo User',
                email: 'demo@luxtravel.com',
                preferences: {
                    budget: 'medium',
                    travelStyle: 'leisure',
                    interests: ['culture', 'food', 'adventure']
                }
            }
        },
        'john@example.com': {
            password: 'password123',
            user: {
                id: 1002,
                name: 'John Smith',
                email: 'john@example.com',
                preferences: {
                    budget: 'luxury',
                    travelStyle: 'business',
                    interests: ['business', 'luxury', 'city']
                }
            }
        },
        'sarah@example.com': {
            password: 'travel2024',
            user: {
                id: 1003,
                name: 'Sarah Johnson',
                email: 'sarah@example.com',
                preferences: {
                    budget: 'budget',
                    travelStyle: 'adventure',
                    interests: ['adventure', 'nature', 'backpacking']
                }
            }
        },
        'admin@luxtravel.com': {
            password: 'admin123',
            user: {
                id: 1000,
                name: 'Admin User',
                email: 'admin@luxtravel.com',
                isAdmin: true,
                preferences: {
                    budget: 'luxury',
                    travelStyle: 'business',
                    interests: ['all']
                }
            }
        }
    };
    
    // Check credentials
    const userAccount = sampleUsers[email.toLowerCase()];
    
    if (userAccount && userAccount.password === password) {
        currentUser = userAccount.user;
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        
        document.getElementById('login-modal').style.display = 'none';
        updateNavigation();
        loadUserData();
        showNotification(`Welcome back, ${currentUser.name}!`, 'success');
        
        // Load user-specific data if admin
        if (currentUser.isAdmin) {
            showNotification('Admin privileges activated', 'info');
        }
    } else {
        showNotification('Invalid email or password. Please try the demo credentials.', 'error');
        
        // Show sample credentials hint
        setTimeout(() => {
            showNotification('Try: demo@luxtravel.com / demo123', 'info');
        }, 2000);
    }
}

function handleRegister(e) {
    e.preventDefault();
    
    const name = document.getElementById('register-name').value;
    const email = document.getElementById('register-email').value;
    const password = document.getElementById('register-password').value;
    const confirmPassword = document.getElementById('register-confirm-password').value;
    
    if (password !== confirmPassword) {
        showNotification('Passwords do not match', 'error');
        return;
    }
    
    // Simulate registration
    const user = {
        id: Date.now(),
        name: name,
        email: email,
        preferences: {
            budget: 'medium',
            travelStyle: 'leisure',
            interests: []
        }
    };
    
    currentUser = user;
    localStorage.setItem('currentUser', JSON.stringify(user));
    
    document.getElementById('register-modal').style.display = 'none';
    updateNavigation();
    showNotification('Account created successfully!', 'success');
}

function updateNavigation() {
    const navUser = document.querySelector('.nav-user');
    if (navUser && currentUser) {
        navUser.innerHTML = `
            <span>Welcome, ${currentUser.name}</span>
            <button class="btn-secondary" onclick="showProfile()">Profile</button>
            <button class="btn-primary" onclick="logout()">Logout</button>
        `;
    }
}

function logout() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    location.reload();
}

function showProfile() {
    document.getElementById('profile-modal').style.display = 'block';
    loadProfileContent('profile-info');
}

function loadProfileContent(tab) {
    const content = document.getElementById('profile-content');
    
    // Update tab buttons
    document.querySelectorAll('.profile-tab').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelector(`[data-tab="${tab}"]`).classList.add('active');
    
    switch(tab) {
        case 'profile-info':
            content.innerHTML = `
                <div class="profile-info">
                    <h3>Personal Information</h3>
                    <div class="form-group">
                        <label>Name</label>
                        <input type="text" value="${currentUser.name}">
                    </div>
                    <div class="form-group">
                        <label>Email</label>
                        <input type="email" value="${currentUser.email}">
                    </div>
                    <div class="form-group">
                        <label>Phone</label>
                        <input type="tel" placeholder="Add phone number">
                    </div>
                    <button class="btn-primary">Update Profile</button>
                </div>
            `;
            break;
        case 'bookings':
            content.innerHTML = `
                <div class="bookings-list">
                    <h3>My Bookings</h3>
                    ${bookings.length > 0 ? bookings.map(booking => `
                        <div class="booking-card">
                            <div class="booking-header">
                                <h4>Booking ${booking.id}</h4>
                                <span class="booking-status ${booking.status}">${booking.status}</span>
                            </div>
                            <p><strong>Type:</strong> ${booking.type}</p>
                            <p><strong>Date:</strong> ${new Date(booking.date).toLocaleDateString()}</p>
                            <button class="btn-secondary" onclick="viewBooking('${booking.id}')">View Details</button>
                        </div>
                    `).join('') : '<p>No bookings yet. Start exploring!</p>'}
                </div>
            `;
            break;
        case 'itinerary':
            content.innerHTML = `
                <div class="itinerary-manager">
                    <h3>My Itineraries</h3>
                    <button class="btn-primary" onclick="createItinerary()">Create New Itinerary</button>
                    <div class="itinerary-list">
                        <div class="itinerary-card">
                            <h4>Paris Adventure</h4>
                            <p>5 days • 3 activities planned</p>
                            <button class="btn-secondary">View</button>
                        </div>
                    </div>
                </div>
            `;
            break;
        case 'preferences':
            content.innerHTML = `
                <div class="preferences">
                    <h3>Travel Preferences</h3>
                    <div class="form-group">
                        <label>Budget Range</label>
                        <select>
                            <option value="budget">Budget</option>
                            <option value="medium" selected>Medium</option>
                            <option value="luxury">Luxury</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Travel Style</label>
                        <select>
                            <option value="leisure" selected>Leisure</option>
                            <option value="business">Business</option>
                            <option value="adventure">Adventure</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Interests</label>
                        <div class="checkbox-group">
                            <label><input type="checkbox" value="culture"> Culture</label>
                            <label><input type="checkbox" value="food"> Food & Dining</label>
                            <label><input type="checkbox" value="adventure"> Adventure</label>
                            <label><input type="checkbox" value="relaxation"> Relaxation</label>
                            <label><input type="checkbox" value="nightlife"> Nightlife</label>
                        </div>
                    </div>
                    <button class="btn-primary">Save Preferences</button>
                </div>
            `;
            break;
    }
}

// Profile tab switching
document.addEventListener('click', function(e) {
    if (e.target.classList.contains('profile-tab')) {
        loadProfileContent(e.target.dataset.tab);
    }
});

// AI Recommendations
function loadRecommendations() {
    const grid = document.getElementById('recommendations-grid');
    
    if (!grid) return; // Exit if element doesn't exist
    
    // Generate AI-powered recommendations
    const recommendations = [
        {
            title: 'Weekend in Barcelona',
            description: 'Perfect for culture lovers',
            price: '$599',
            image: 'https://images.unsplash.com/photo-1539037116277-4db20889f2d4?w=400&h=300&fit=crop',
            type: 'package'
        },
        {
            title: 'Tokyo Food Tour',
            description: 'Culinary adventure awaits',
            price: '$299',
            image: 'https://images.unsplash.com/photo-1551218808-94e220e084d2?w=400&h=300&fit=crop',
            type: 'activity'
        },
        {
            title: 'Luxury Resort Bali',
            description: 'Tropical paradise escape',
            price: '$899',
            image: 'https://images.unsplash.com/photo-1537953773345-d172ccf13cf1?w=400&h=300&fit=crop',
            type: 'hotel'
        }
    ];
    
    grid.innerHTML = recommendations.map(rec => `
        <div class="recommendation-card" onclick="bookRecommendation('${rec.type}')">
            <img src="${rec.image}" alt="${rec.title}">
            <div class="recommendation-info">
                <h3>${rec.title}</h3>
                <p>${rec.description}</p>
                <div class="recommendation-price">${rec.price}</div>
            </div>
        </div>
    `).join('');
}

function bookRecommendation(type, location = '') {
    if (!currentUser) {
        showLogin();
        return;
    }
    
    showNotification(`Redirecting to ${type} booking...`, 'info');
    
    // Redirect to appropriate booking page
    setTimeout(() => {
        switch(type) {
            case 'flight':
                window.location.href = 'flights.html';
                break;
            case 'hotel':
                // Pre-fill with nearby location if available
                if (location === 'nearby' && currentLocation) {
                    const searchParams = {
                        destination: 'Near your location',
                        checkin: new Date(Date.now() + 86400000).toISOString().split('T')[0], // tomorrow
                        checkout: new Date(Date.now() + 172800000).toISOString().split('T')[0], // day after
                        guests: '2 Guests, 1 Room'
                    };
                    localStorage.setItem('hotelSearchParams', JSON.stringify(searchParams));
                }
                window.location.href = 'hotels.html';
                break;
            case 'activity':
                // Pre-fill with nearby location if available
                if (location === 'nearby' && currentLocation) {
                    const searchParams = {
                        destination: 'Near your location',
                        date: new Date(Date.now() + 86400000).toISOString().split('T')[0], // tomorrow
                        category: 'all',
                        participants: '2'
                    };
                    localStorage.setItem('activitySearchParams', JSON.stringify(searchParams));
                }
                window.location.href = 'activities.html';
                break;
            case 'car':
                window.location.href = 'cars.html';
                break;
            case 'package':
            default:
                showNotification('Package booking coming soon!', 'info');
                break;
        }
    }, 1000);
}

// Destination Guides
function showDestination(destination) {
    const destinations = {
        paris: {
            name: 'Paris, France',
            description: 'The City of Light offers world-class museums, iconic landmarks, and exquisite cuisine.',
            image: 'https://images.unsplash.com/photo-1502602898536-47ad22581b52?w=800&h=400&fit=crop',
            highlights: ['Eiffel Tower', 'Louvre Museum', 'Notre-Dame Cathedral', 'Champs-Élysées'],
            bestTime: 'April to June, September to October',
            currency: 'Euro (EUR)',
            language: 'French',
            activities: [
                'Seine River Cruise',
                'Montmartre Walking Tour',
                'Wine Tasting',
                'Art Museum Tours'
            ]
        },
        tokyo: {
            name: 'Tokyo, Japan',
            description: 'A fascinating blend of ultra-modern and traditional culture.',
            image: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800&h=400&fit=crop',
            highlights: ['Shibuya Crossing', 'Senso-ji Temple', 'Tokyo Skytree', 'Tsukiji Fish Market'],
            bestTime: 'March to May, September to November',
            currency: 'Japanese Yen (JPY)',
            language: 'Japanese',
            activities: [
                'Sushi Making Class',
                'Temple Visits',
                'Robot Restaurant',
                'Cherry Blossom Viewing'
            ]
        }
    };
    
    const dest = destinations[destination];
    if (!dest) return;
    
    const guideHTML = `
        <div class="destination-guide">
            <img src="${dest.image}" alt="${dest.name}" style="width: 100%; height: 300px; object-fit: cover; border-radius: 12px; margin-bottom: 20px;">
            <h2>${dest.name}</h2>
            <p>${dest.description}</p>
            
            <div class="guide-section">
                <h3>Top Highlights</h3>
                <ul>
                    ${dest.highlights.map(highlight => `<li>${highlight}</li>`).join('')}
                </ul>
            </div>
            
            <div class="guide-section">
                <h3>Travel Information</h3>
                <p><strong>Best Time to Visit:</strong> ${dest.bestTime}</p>
                <p><strong>Currency:</strong> ${dest.currency}</p>
                <p><strong>Language:</strong> ${dest.language}</p>
            </div>
            
            <div class="guide-section">
                <h3>Popular Activities</h3>
                <div class="activities-grid">
                    ${dest.activities.map(activity => `
                        <div class="activity-item">
                            <i class="fas fa-map-marker-alt"></i>
                            <span>${activity}</span>
                        </div>
                    `).join('')}
                </div>
            </div>
            
            <div class="guide-actions">
                <button class="btn-primary" onclick="searchDestination('${destination}')">Search Flights</button>
                <button class="btn-secondary" onclick="shareDestination('${destination}')">Share</button>
            </div>
        </div>
    `;
    
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.style.display = 'block';
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 800px; width: 90%;">
            <span class="close" onclick="this.parentElement.parentElement.remove()">&times;</span>
            ${guideHTML}
        </div>
    `;
    
    document.body.appendChild(modal);
}

function searchDestination(destination) {
    // Auto-fill search form and switch to flights tab
    document.getElementById('flight-to').value = destination.charAt(0).toUpperCase() + destination.slice(1);
    switchTab('flights');
    document.querySelector('.modal').remove();
    document.getElementById('home').scrollIntoView();
}

function shareDestination(destination) {
    if (navigator.share) {
        navigator.share({
            title: `Check out ${destination}!`,
            text: `I found this amazing destination on LuxTravel`,
            url: window.location.href
        });
    } else {
        // Fallback to copy to clipboard
        navigator.clipboard.writeText(window.location.href);
        showNotification('Link copied to clipboard!', 'success');
    }
}

// Geolocation
function requestLocation() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            function(position) {
                currentLocation = {
                    lat: position.coords.latitude,
                    lng: position.coords.longitude
                };
                loadNearbyRecommendations();
            },
            function(error) {
                console.log('Location access denied');
            }
        );
    }
}

function loadNearbyRecommendations() {
    if (!currentLocation) return;
    
    // Generate location-based recommendations
    const nearbyRecommendations = [
        {
            title: 'Local Food Tour Near You',
            description: 'Discover authentic cuisine in your area',
            price: '$45',
            image: 'https://images.unsplash.com/photo-1551218808-94e220e084d2?w=400&h=300&fit=crop',
            type: 'activity',
            location: 'nearby'
        },
        {
            title: 'Weekend Getaway Hotel',
            description: 'Perfect escape just 30 minutes away',
            price: '$120',
            image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400&h=300&fit=crop',
            type: 'hotel',
            location: 'nearby'
        },
        {
            title: 'Local Adventure Experience',
            description: 'Outdoor activities in your region',
            price: '$75',
            image: 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=400&h=300&fit=crop',
            type: 'activity',
            location: 'nearby'
        }
    ];
    
    // Add nearby recommendations to the existing grid
    const grid = document.getElementById('recommendations-grid');
    if (grid) {
        const nearbyHTML = nearbyRecommendations.map(rec => `
            <div class="recommendation-card nearby-recommendation" onclick="bookRecommendation('${rec.type}', '${rec.location}')">
                <img src="${rec.image}" alt="${rec.title}">
                <div class="recommendation-info">
                    <div class="nearby-badge">
                        <i class="fas fa-map-marker-alt"></i>
                        Near You
                    </div>
                    <h3>${rec.title}</h3>
                    <p>${rec.description}</p>
                    <div class="recommendation-price">${rec.price}</div>
                </div>
            </div>
        `).join('');
        
        grid.innerHTML = grid.innerHTML + nearbyHTML;
    }
    
    showNotification('Found nearby recommendations based on your location!', 'success');
}

// Notifications
function showNotification(message, type = 'info') {
    let container = document.getElementById('notification-container');
    
    // Create notification container if it doesn't exist
    if (!container) {
        container = document.createElement('div');
        container.id = 'notification-container';
        container.style.cssText = `
            position: fixed;
            top: 90px;
            right: 20px;
            z-index: 3000;
        `;
        document.body.appendChild(container);
    }
    
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.style.cssText = `
        background: white;
        border-left: 4px solid ${type === 'success' ? '#059669' : type === 'error' ? '#dc2626' : '#2563eb'};
        border-radius: 8px;
        padding: 15px 20px;
        margin-bottom: 10px;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
        animation: slideIn 0.3s ease;
    `;
    
    notification.innerHTML = `
        <div style="display: flex; align-items: center; gap: 10px;">
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        </div>
    `;
    
    container.appendChild(notification);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.remove();
        }
    }, 5000);
}

// Chat System
function initializeChat() {
    const chatMessages = document.getElementById('chat-messages');
    if (chatMessages) {
        chatMessages.innerHTML = `
            <div class="chat-message bot">
                <p>Hello! I'm your travel assistant. How can I help you today?</p>
            </div>
        `;
    }
}

function toggleChat() {
    const chatWindow = document.getElementById('chat-window');
    if (chatWindow) {
        chatWindow.classList.toggle('hidden');
    }
}

function sendMessage() {
    const input = document.getElementById('chat-message');
    const chatMessages = document.getElementById('chat-messages');
    
    if (!input || !chatMessages) return;
    
    const message = input.value.trim();
    if (!message) return;
    
    // Add user message
    chatMessages.innerHTML += `
        <div class="chat-message user">
            <p>${message}</p>
        </div>
    `;
    
    input.value = '';
    chatMessages.scrollTop = chatMessages.scrollHeight;
    
    // Simulate bot response
    setTimeout(() => {
        const responses = [
            "I'd be happy to help you with that! Let me find the best options for you.",
            "That's a great question! Based on your preferences, I recommend...",
            "I can help you book that right away. Would you like me to show you some options?",
            "Let me check our latest deals and get back to you with the best prices.",
            "I understand you're looking for travel options. What's your preferred destination?"
        ];
        
        const response = responses[Math.floor(Math.random() * responses.length)];
        
        if (chatMessages) {
            chatMessages.innerHTML += `
                <div class="chat-message bot">
                    <p>${response}</p>
                </div>
            `;
            chatMessages.scrollTop = chatMessages.scrollHeight;
        }
    }, 1000);
}

// Travel Insurance
function showInsurance() {
    const insuranceHTML = `
        <div class="insurance-options">
            <h2>Travel Insurance Plans</h2>
            <div class="insurance-grid">
                <div class="insurance-card">
                    <h3>Basic Coverage</h3>
                    <div class="price">$29</div>
                    <ul>
                        <li>Trip Cancellation</li>
                        <li>Medical Emergency</li>
                        <li>Lost Baggage</li>
                    </ul>
                    <button class="btn-primary" onclick="selectInsurance('basic')">Select Plan</button>
                </div>
                <div class="insurance-card featured">
                    <h3>Premium Coverage</h3>
                    <div class="price">$59</div>
                    <ul>
                        <li>Everything in Basic</li>
                        <li>Trip Interruption</li>
                        <li>Adventure Sports</li>
                        <li>Rental Car Coverage</li>
                    </ul>
                    <button class="btn-primary" onclick="selectInsurance('premium')">Select Plan</button>
                </div>
                <div class="insurance-card">
                    <h3>Comprehensive</h3>
                    <div class="price">$99</div>
                    <ul>
                        <li>Everything in Premium</li>
                        <li>Cancel for Any Reason</li>
                        <li>Pre-existing Conditions</li>
                        <li>Business Equipment</li>
                    </ul>
                    <button class="btn-primary" onclick="selectInsurance('comprehensive')">Select Plan</button>
                </div>
            </div>
        </div>
    `;
    
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.style.display = 'block';
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 900px; width: 90%;">
            <span class="close" onclick="this.parentElement.parentElement.remove()">&times;</span>
            ${insuranceHTML}
        </div>
    `;
    
    document.body.appendChild(modal);
}

function selectInsurance(plan) {
    if (!currentUser) {
        showLogin();
        return;
    }
    
    showNotification(`${plan} insurance plan selected!`, 'success');
    document.querySelector('.modal').remove();
}

// Social Features
function shareTrip(tripId) {
    const shareData = {
        title: 'Check out my amazing trip!',
        text: 'I planned this incredible journey with LuxTravel',
        url: `${window.location.href}?trip=${tripId}`
    };
    
    if (navigator.share) {
        navigator.share(shareData);
    } else {
        // Show social sharing modal
        showSocialShareModal(shareData);
    }
}

function showSocialShareModal(data) {
    const shareHTML = `
        <div class="social-share-modal">
            <h3>Share Your Trip</h3>
            <div class="social-share">
                <button class="social-btn facebook" onclick="shareToFacebook('${data.url}')">
                    <i class="fab fa-facebook-f"></i>
                </button>
                <button class="social-btn twitter" onclick="shareToTwitter('${data.text}', '${data.url}')">
                    <i class="fab fa-twitter"></i>
                </button>
                <button class="social-btn instagram" onclick="shareToInstagram()">
                    <i class="fab fa-instagram"></i>
                </button>
                <button class="social-btn whatsapp" onclick="shareToWhatsApp('${data.text}', '${data.url}')">
                    <i class="fab fa-whatsapp"></i>
                </button>
            </div>
            <div class="copy-link">
                <input type="text" value="${data.url}" readonly>
                <button class="btn-secondary" onclick="copyToClipboard('${data.url}')">Copy</button>
            </div>
        </div>
    `;
    
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.style.display = 'block';
    modal.innerHTML = `
        <div class="modal-content">
            <span class="close" onclick="this.parentElement.parentElement.remove()">&times;</span>
            ${shareHTML}
        </div>
    `;
    
    document.body.appendChild(modal);
}

function shareToFacebook(url) {
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, '_blank');
}

function shareToTwitter(text, url) {
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`, '_blank');
}

function shareToWhatsApp(text, url) {
    window.open(`https://wa.me/?text=${encodeURIComponent(text + ' ' + url)}`, '_blank');
}

function copyToClipboard(text) {
    navigator.clipboard.writeText(text);
    showNotification('Link copied to clipboard!', 'success');
}

// Reviews and Ratings
function showReviews(itemType, itemId) {
    const reviewsHTML = `
        <div class="reviews-section">
            <h3>Reviews & Ratings</h3>
            <div class="rating-summary">
                <div class="overall-rating">
                    <span class="rating-number">4.5</span>
                    <div class="stars">
                        <i class="fas fa-star"></i>
                        <i class="fas fa-star"></i>
                        <i class="fas fa-star"></i>
                        <i class="fas fa-star"></i>
                        <i class="fas fa-star-half-alt"></i>
                    </div>
                    <span class="review-count">(124 reviews)</span>
                </div>
            </div>
            
            <div class="add-review">
                <h4>Write a Review</h4>
                <div class="rating-input">
                    <span>Your Rating:</span>
                    <div class="stars" id="user-rating">
                        <i class="star" data-rating="1"></i>
                        <i class="star" data-rating="2"></i>
                        <i class="star" data-rating="3"></i>
                        <i class="star" data-rating="4"></i>
                        <i class="star" data-rating="5"></i>
                    </div>
                </div>
                <textarea placeholder="Share your experience..." rows="4"></textarea>
                <button class="btn-primary" onclick="submitReview()">Submit Review</button>
            </div>
            
            <div class="reviews-list">
                <div class="review-item">
                    <div class="review-header">
                        <strong>John D.</strong>
                        <div class="stars">
                            <i class="fas fa-star"></i>
                            <i class="fas fa-star"></i>
                            <i class="fas fa-star"></i>
                            <i class="fas fa-star"></i>
                            <i class="fas fa-star"></i>
                        </div>
                        <span class="review-date">2 days ago</span>
                    </div>
                    <p>Amazing experience! Everything was perfect from start to finish.</p>
                </div>
            </div>
        </div>
    `;
    
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.style.display = 'block';
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 600px;">
            <span class="close" onclick="this.parentElement.parentElement.remove()">&times;</span>
            ${reviewsHTML}
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Setup rating stars
    setupRatingStars();
}

function setupRatingStars() {
    const stars = document.querySelectorAll('#user-rating .star');
    stars.forEach(star => {
        star.addEventListener('click', function() {
            const rating = this.dataset.rating;
            stars.forEach((s, index) => {
                if (index < rating) {
                    s.classList.add('active');
                } else {
                    s.classList.remove('active');
                }
            });
        });
    });
}

function submitReview() {
    showNotification('Thank you for your review!', 'success');
    document.querySelector('.modal').remove();
}

// Utility Functions
function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

function toggleMobileMenu() {
    const navMenu = document.querySelector('.nav-menu');
    navMenu.classList.toggle('active');
}

function loadUserData() {
    // Load user's bookings
    const savedBookings = localStorage.getItem('bookings');
    if (savedBookings) {
        bookings = JSON.parse(savedBookings);
    }
}

function loadSampleData() {
    // Load sample destinations and activities
    destinations = [
        { id: 1, name: 'Paris', country: 'France', rating: 4.8 },
        { id: 2, name: 'Tokyo', country: 'Japan', rating: 4.9 },
        { id: 3, name: 'Bali', country: 'Indonesia', rating: 4.7 },
        { id: 4, name: 'New York', country: 'USA', rating: 4.6 }
    ];
}

// Initialize push notifications (if supported)
if ('serviceWorker' in navigator && 'PushManager' in window) {
    navigator.serviceWorker.register('/sw.js')
        .then(function(registration) {
            console.log('Service Worker registered');
        })
        .catch(function(error) {
            console.log('Service Worker registration failed');
        });
}

// Machine Learning - Simple recommendation engine
function generatePersonalizedRecommendations(user) {
    if (!user || !user.preferences) return [];
    
    const { budget, travelStyle, interests } = user.preferences;
    
    // Simple ML-like logic for recommendations
    const recommendations = [];
    
    if (interests.includes('culture')) {
        recommendations.push({
            type: 'destination',
            name: 'Rome, Italy',
            reason: 'Rich cultural heritage',
            confidence: 0.9
        });
    }
    
    if (interests.includes('adventure')) {
        recommendations.push({
            type: 'activity',
            name: 'Bungee Jumping in New Zealand',
            reason: 'Perfect for adventure seekers',
            confidence: 0.8
        });
    }
    
    if (budget === 'luxury') {
        recommendations.push({
            type: 'hotel',
            name: 'Five-star resort in Maldives',
            reason: 'Matches your luxury preferences',
            confidence: 0.95
        });
    }
    
    return recommendations;
}

// Analytics tracking (simplified)
function trackEvent(eventName, properties = {}) {
    console.log('Event tracked:', eventName, properties);
    // In a real app, this would send data to analytics service
}

// Error handling
window.addEventListener('error', function(e) {
    console.error('Application error:', e.error);
    // Only show error notification for critical errors, not missing functions
    if (e.error && e.error.message && !e.error.message.includes('is not defined')) {
        showNotification('Something went wrong. Please try again.', 'error');
    }
});

// Performance monitoring
window.addEventListener('load', function() {
    const loadTime = performance.now();
    console.log(`Page loaded in ${loadTime.toFixed(2)}ms`);
});

// Additional utility functions to prevent errors
function createItinerary() {
    if (!currentUser) {
        showLogin();
        return;
    }
    showNotification('Itinerary creator will open here', 'info');
}

function viewBooking(bookingId) {
    showNotification('Booking details will open here', 'info');
}

function showInsurance() {
    window.location.href = 'insurance.html';
}

// Safe function caller to prevent undefined function errors
function safeCall(functionName, ...args) {
    try {
        if (typeof window[functionName] === 'function') {
            return window[functionName](...args);
        } else {
            console.warn(`Function ${functionName} is not defined`);
        }
    } catch (error) {
        console.error(`Error calling ${functionName}:`, error);
    }
}

console.log('LuxTravel application initialized successfully!');
