// Hotel-specific JavaScript functionality

let guestCounts = {
    adults: 2,
    children: 0,
    rooms: 1
};

let hotelResults = [];
let currentView = 'list';

// Initialize hotel page
document.addEventListener('DOMContentLoaded', function() {
    initializeHotelPage();
    setupHotelEventListeners();
});

function initializeHotelPage() {
    // Check for search parameters from homepage
    const savedSearchParams = localStorage.getItem('hotelSearchParams');
    
    if (savedSearchParams) {
        const params = JSON.parse(savedSearchParams);
        
        // Fill in the search form with saved parameters
        document.getElementById('hotel-destination').value = params.destination || '';
        document.getElementById('hotel-checkin').value = params.checkin || '';
        document.getElementById('hotel-checkout').value = params.checkout || '';
        
        // Update guest display if needed
        if (params.guests) {
            document.getElementById('guest-display').textContent = params.guests;
        }
        
        // Clear the saved parameters
        localStorage.removeItem('hotelSearchParams');
        
        // Automatically search with the provided parameters
        setTimeout(() => {
            searchHotels();
        }, 500);
    } else {
        // Set default dates if no search parameters
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        const dayAfter = new Date(today);
        dayAfter.setDate(dayAfter.getDate() + 2);
        
        document.getElementById('hotel-checkin').value = tomorrow.toISOString().split('T')[0];
        document.getElementById('hotel-checkout').value = dayAfter.toISOString().split('T')[0];
        
        // Load sample hotel results
        loadSampleHotels();
    }
    
    // Setup autocomplete
    setupAutocomplete('hotel-destination', getCities);
}

function setupHotelEventListeners() {
    // Price range sliders
    const priceMin = document.getElementById('price-min');
    const priceMax = document.getElementById('price-max');
    
    priceMin.addEventListener('input', function() {
        document.getElementById('price-min-display').textContent = this.value;
        filterHotels();
    });
    
    priceMax.addEventListener('input', function() {
        document.getElementById('price-max-display').textContent = this.value;
        filterHotels();
    });
    
    // Filter changes
    document.getElementById('property-filter').addEventListener('change', filterHotels);
    document.getElementById('sort-hotels').addEventListener('change', sortHotels);
    
    // Star rating filters
    document.querySelectorAll('.star-filter input').forEach(checkbox => {
        checkbox.addEventListener('change', filterHotels);
    });
    
    // Amenity filters
    document.querySelectorAll('.amenity-filters input').forEach(checkbox => {
        checkbox.addEventListener('change', filterHotels);
    });
    
    // View toggle
    document.querySelectorAll('.view-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            switchView(this.dataset.view);
        });
    });
}

function showGuestModal() {
    document.getElementById('guest-modal').style.display = 'block';
}

function changeGuestCount(type, change) {
    const currentCount = guestCounts[type];
    const newCount = Math.max(0, currentCount + change);
    
    // Validation rules
    if (type === 'adults' && newCount < 1) return;
    
    guestCounts[type] = newCount;
    document.getElementById(`${type}-count`).textContent = newCount;
}

function addRoom() {
    guestCounts.rooms++;
    showNotification(`Room ${guestCounts.rooms} added`, 'info');
    // In a real app, this would add another room section to the modal
}

function updateGuestDisplay() {
    const { adults, children, rooms } = guestCounts;
    const totalGuests = adults + children;
    
    let displayText = `${totalGuests} Guest${totalGuests > 1 ? 's' : ''}, ${rooms} Room${rooms > 1 ? 's' : ''}`;
    
    document.getElementById('guest-display').textContent = displayText;
    closeModal('guest-modal');
}

function searchHotels() {
    const destination = document.getElementById('hotel-destination').value;
    const checkin = document.getElementById('hotel-checkin').value;
    const checkout = document.getElementById('hotel-checkout').value;
    
    if (!destination || !checkin || !checkout) {
        showNotification('Please fill in all required fields', 'error');
        return;
    }
    
    showNotification('Searching for hotels...', 'info');
    
    // Show loading state
    const resultsContainer = document.getElementById('hotel-results-container');
    resultsContainer.innerHTML = '<div class="loading-state">Finding the perfect hotels for you...</div>';
    
    // Simulate API call
    setTimeout(() => {
        hotelResults = generateDetailedHotelResults(destination, checkin, checkout);
        displayHotelResults(hotelResults);
        showNotification(`Found ${hotelResults.length} hotels`, 'success');
    }, 2000);
}

function generateDetailedHotelResults(destination, checkin, checkout) {
    const hotelNames = [
        'Grand Luxury Hotel', 'Seaside Resort & Spa', 'City Center Business Hotel', 
        'Boutique Heritage Inn', 'Modern Suites', 'Beachfront Paradise', 
        'Mountain View Lodge', 'Urban Chic Hotel', 'Royal Palace Hotel', 'Eco Green Resort'
    ];
    
    const propertyTypes = ['hotel', 'resort', 'apartment', 'villa'];
    const amenities = ['wifi', 'pool', 'gym', 'spa', 'parking', 'breakfast', 'restaurant', 'bar', 'concierge'];
    
    const results = [];
    
    for (let i = 0; i < 10; i++) {
        const basePrice = Math.floor(Math.random() * 400) + 80;
        const rating = (Math.random() * 2 + 3).toFixed(1);
        const reviewCount = Math.floor(Math.random() * 2000) + 100;
        
        results.push({
            id: `hotel-${i}`,
            name: hotelNames[i],
            destination: destination,
            propertyType: propertyTypes[Math.floor(Math.random() * propertyTypes.length)],
            starRating: Math.floor(Math.random() * 3) + 3, // 3-5 stars
            guestRating: parseFloat(rating),
            reviewCount: reviewCount,
            price: basePrice,
            originalPrice: Math.random() > 0.3 ? Math.floor(basePrice * 1.2) : null,
            currency: 'USD',
            images: [
                `https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&h=600&fit=crop&auto=format&q=80`,
                `https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?w=800&h=600&fit=crop&auto=format&q=80`,
                `https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=800&h=600&fit=crop&auto=format&q=80`,
                `https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800&h=600&fit=crop&auto=format&q=80`
            ],
            amenities: amenities.slice(0, Math.floor(Math.random() * 6) + 3),
            description: 'Experience luxury and comfort in the heart of the city. This beautiful property offers world-class amenities and exceptional service.',
            address: `${Math.floor(Math.random() * 999) + 1} Main Street, ${destination}`,
            distance: (Math.random() * 10).toFixed(1),
            cancellation: Math.random() > 0.3 ? 'free' : 'paid',
            breakfast: Math.random() > 0.5,
            wifi: true,
            parking: Math.random() > 0.4,
            roomTypes: [
                {
                    name: 'Standard Room',
                    price: basePrice,
                    beds: '1 Queen Bed',
                    size: '25 m²',
                    guests: 2
                },
                {
                    name: 'Deluxe Room',
                    price: Math.floor(basePrice * 1.3),
                    beds: '1 King Bed',
                    size: '35 m²',
                    guests: 2
                },
                {
                    name: 'Suite',
                    price: Math.floor(basePrice * 1.8),
                    beds: '1 King Bed + Sofa',
                    size: '50 m²',
                    guests: 4
                }
            ],
            policies: {
                checkIn: '3:00 PM',
                checkOut: '11:00 AM',
                cancellation: 'Free cancellation until 24 hours before check-in',
                pets: Math.random() > 0.5 ? 'Pets allowed' : 'No pets allowed',
                smoking: 'Non-smoking property'
            },
            coordinates: {
                lat: 40.7128 + (Math.random() - 0.5) * 0.1,
                lng: -74.0060 + (Math.random() - 0.5) * 0.1
            }
        });
    }
    
    return results.sort((a, b) => b.guestRating - a.guestRating);
}

function displayHotelResults(hotels) {
    const container = document.getElementById('hotel-results-container');
    
    if (hotels.length === 0) {
        container.innerHTML = '<div class="no-results">No hotels found. Try adjusting your search criteria.</div>';
        return;
    }
    
    const isGridView = currentView === 'grid';
    container.className = `${currentView}-view`;
    
    container.innerHTML = hotels.map(hotel => `
        <div class="hotel-card" data-price="${hotel.price}" data-rating="${hotel.starRating}" data-type="${hotel.propertyType}">
            <div class="hotel-image">
                <img src="${hotel.images[0]}" alt="${hotel.name}" onclick="showPhotoGallery('${hotel.id}')">
                <div class="image-count">
                    <i class="fas fa-camera"></i>
                    <span>${hotel.images.length}</span>
                </div>
                <button class="wishlist-btn" onclick="toggleWishlist('${hotel.id}')">
                    <i class="far fa-heart"></i>
                </button>
                ${hotel.originalPrice ? `<div class="discount-badge">Save $${hotel.originalPrice - hotel.price}</div>` : ''}
            </div>
            
            <div class="hotel-info">
                <div class="hotel-header">
                    <div class="hotel-name-rating">
                        <h3 class="hotel-name">${hotel.name}</h3>
                        <div class="star-rating">
                            ${'★'.repeat(hotel.starRating)}${'☆'.repeat(5 - hotel.starRating)}
                        </div>
                    </div>
                    <div class="guest-rating">
                        <span class="rating-score">${hotel.guestRating}</span>
                        <div class="rating-text">
                            <span class="rating-label">${getRatingLabel(hotel.guestRating)}</span>
                            <span class="review-count">${hotel.reviewCount} reviews</span>
                        </div>
                    </div>
                </div>
                
                <div class="hotel-details">
                    <div class="location">
                        <i class="fas fa-map-marker-alt"></i>
                        <span>${hotel.address}</span>
                        <span class="distance">${hotel.distance} km from center</span>
                    </div>
                    
                    <div class="amenities-preview">
                        ${hotel.amenities.slice(0, 4).map(amenity => `
                            <span class="amenity-tag">
                                <i class="fas fa-${getAmenityIcon(amenity)}"></i>
                                ${getAmenityName(amenity)}
                            </span>
                        `).join('')}
                        ${hotel.amenities.length > 4 ? `<span class="more-amenities">+${hotel.amenities.length - 4} more</span>` : ''}
                    </div>
                    
                    <div class="hotel-highlights">
                        ${hotel.breakfast ? '<span class="highlight"><i class="fas fa-utensils"></i> Free Breakfast</span>' : ''}
                        ${hotel.cancellation === 'free' ? '<span class="highlight"><i class="fas fa-times-circle"></i> Free Cancellation</span>' : ''}
                        ${hotel.wifi ? '<span class="highlight"><i class="fas fa-wifi"></i> Free WiFi</span>' : ''}
                    </div>
                </div>
                
                <div class="hotel-pricing">
                    <div class="price-info">
                        ${hotel.originalPrice ? `<span class="original-price">$${hotel.originalPrice}</span>` : ''}
                        <span class="current-price">$${hotel.price}</span>
                        <span class="price-period">per night</span>
                    </div>
                    <div class="total-price">
                        <span>Total: $${calculateTotalPrice(hotel.price)}</span>
                    </div>
                </div>
            </div>
            
            <div class="hotel-actions">
                <button class="btn-secondary" onclick="showHotelDetails('${hotel.id}')">View Details</button>
                <button class="btn-primary" onclick="selectHotel('${hotel.id}')">Book Now</button>
            </div>
        </div>
    `).join('');
}

function calculateTotalPrice(pricePerNight) {
    const checkin = new Date(document.getElementById('hotel-checkin').value);
    const checkout = new Date(document.getElementById('hotel-checkout').value);
    const nights = Math.ceil((checkout - checkin) / (1000 * 60 * 60 * 24));
    return pricePerNight * nights * guestCounts.rooms;
}

function getRatingLabel(rating) {
    if (rating >= 4.5) return 'Excellent';
    if (rating >= 4.0) return 'Very Good';
    if (rating >= 3.5) return 'Good';
    if (rating >= 3.0) return 'Fair';
    return 'Poor';
}

function getAmenityIcon(amenity) {
    const icons = {
        wifi: 'wifi',
        pool: 'swimming-pool',
        gym: 'dumbbell',
        spa: 'spa',
        parking: 'parking',
        breakfast: 'utensils',
        restaurant: 'utensils',
        bar: 'cocktail',
        concierge: 'concierge-bell'
    };
    return icons[amenity] || 'check';
}

function getAmenityName(amenity) {
    const names = {
        wifi: 'WiFi',
        pool: 'Pool',
        gym: 'Gym',
        spa: 'Spa',
        parking: 'Parking',
        breakfast: 'Breakfast',
        restaurant: 'Restaurant',
        bar: 'Bar',
        concierge: 'Concierge'
    };
    return names[amenity] || amenity;
}

function switchView(view) {
    currentView = view;
    
    // Update view buttons
    document.querySelectorAll('.view-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelector(`[data-view="${view}"]`).classList.add('active');
    
    // Update results display
    displayHotelResults(hotelResults);
}

function showHotelDetails(hotelId) {
    const hotel = hotelResults.find(h => h.id === hotelId);
    if (!hotel) return;
    
    const detailsHTML = `
        <div class="hotel-details-full">
            <div class="hotel-header-full">
                <div class="hotel-images-preview">
                    <img src="${hotel.images[0]}" alt="${hotel.name}" onclick="showPhotoGallery('${hotel.id}')">
                    <button class="view-all-photos" onclick="showPhotoGallery('${hotel.id}')">
                        View all ${hotel.images.length} photos
                    </button>
                </div>
                <div class="hotel-info-full">
                    <h2>${hotel.name}</h2>
                    <div class="star-rating">
                        ${'★'.repeat(hotel.starRating)}${'☆'.repeat(5 - hotel.starRating)}
                        <span class="property-type">${hotel.propertyType}</span>
                    </div>
                    <div class="location-full">
                        <i class="fas fa-map-marker-alt"></i>
                        <span>${hotel.address}</span>
                    </div>
                    <div class="rating-full">
                        <span class="rating-score">${hotel.guestRating}</span>
                        <span class="rating-label">${getRatingLabel(hotel.guestRating)}</span>
                        <span class="review-count">(${hotel.reviewCount} reviews)</span>
                    </div>
                </div>
            </div>
            
            <div class="hotel-content">
                <div class="hotel-description">
                    <h3>About This Property</h3>
                    <p>${hotel.description}</p>
                </div>
                
                <div class="amenities-full">
                    <h3>Amenities</h3>
                    <div class="amenities-grid">
                        ${hotel.amenities.map(amenity => `
                            <div class="amenity-item">
                                <i class="fas fa-${getAmenityIcon(amenity)}"></i>
                                <span>${getAmenityName(amenity)}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
                
                <div class="room-types">
                    <h3>Available Rooms</h3>
                    <div class="rooms-grid">
                        ${hotel.roomTypes.map(room => `
                            <div class="room-card">
                                <h4>${room.name}</h4>
                                <div class="room-details">
                                    <span><i class="fas fa-bed"></i> ${room.beds}</span>
                                    <span><i class="fas fa-expand"></i> ${room.size}</span>
                                    <span><i class="fas fa-users"></i> Up to ${room.guests} guests</span>
                                </div>
                                <div class="room-price">
                                    <span class="price">$${room.price}</span>
                                    <span class="per-night">per night</span>
                                </div>
                                <button class="btn-primary" onclick="selectRoom('${hotel.id}', '${room.name}')">
                                    Select Room
                                </button>
                            </div>
                        `).join('')}
                    </div>
                </div>
                
                <div class="policies">
                    <h3>Hotel Policies</h3>
                    <div class="policies-grid">
                        <div class="policy-item">
                            <strong>Check-in:</strong> ${hotel.policies.checkIn}
                        </div>
                        <div class="policy-item">
                            <strong>Check-out:</strong> ${hotel.policies.checkOut}
                        </div>
                        <div class="policy-item">
                            <strong>Cancellation:</strong> ${hotel.policies.cancellation}
                        </div>
                        <div class="policy-item">
                            <strong>Pets:</strong> ${hotel.policies.pets}
                        </div>
                        <div class="policy-item">
                            <strong>Smoking:</strong> ${hotel.policies.smoking}
                        </div>
                    </div>
                </div>
                
                <div class="reviews-section">
                    <h3>Guest Reviews</h3>
                    <div class="reviews-summary">
                        <div class="overall-rating">
                            <span class="rating-number">${hotel.guestRating}</span>
                            <div class="rating-breakdown">
                                <div class="rating-bar">
                                    <span>Cleanliness</span>
                                    <div class="bar"><div class="fill" style="width: ${hotel.guestRating * 20}%"></div></div>
                                    <span>${(hotel.guestRating + Math.random() * 0.4 - 0.2).toFixed(1)}</span>
                                </div>
                                <div class="rating-bar">
                                    <span>Service</span>
                                    <div class="bar"><div class="fill" style="width: ${hotel.guestRating * 20}%"></div></div>
                                    <span>${(hotel.guestRating + Math.random() * 0.4 - 0.2).toFixed(1)}</span>
                                </div>
                                <div class="rating-bar">
                                    <span>Location</span>
                                    <div class="bar"><div class="fill" style="width: ${hotel.guestRating * 20}%"></div></div>
                                    <span>${(hotel.guestRating + Math.random() * 0.4 - 0.2).toFixed(1)}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                    <button class="btn-secondary" onclick="showAllReviews('${hotel.id}')">
                        View All Reviews
                    </button>
                </div>
            </div>
        </div>
    `;
    
    document.getElementById('hotel-details-content').innerHTML = detailsHTML;
    document.getElementById('hotel-details-modal').style.display = 'block';
}

function showPhotoGallery(hotelId) {
    const hotel = hotelResults.find(h => h.id === hotelId);
    if (!hotel) return;
    
    const galleryHTML = `
        <div class="photo-gallery">
            <h2>${hotel.name} - Photo Gallery</h2>
            <div class="gallery-grid">
                ${hotel.images.map((image, index) => `
                    <div class="gallery-item" onclick="openLightbox(${index})">
                        <img src="${image}" alt="${hotel.name} - Photo ${index + 1}">
                    </div>
                `).join('')}
            </div>
        </div>
    `;
    
    document.getElementById('photo-gallery-content').innerHTML = galleryHTML;
    document.getElementById('photo-gallery-modal').style.display = 'block';
}

function selectHotel(hotelId) {
    const hotel = hotelResults.find(h => h.id === hotelId);
    if (!hotel) return;
    
    if (!currentUser) {
        showLogin();
        return;
    }
    
    // Close any open modals
    closeModal('hotel-details-modal');
    
    // Show room selection or booking form
    showHotelBookingForm(hotel);
}

function selectRoom(hotelId, roomName) {
    const hotel = hotelResults.find(h => h.id === hotelId);
    const room = hotel.roomTypes.find(r => r.name === roomName);
    
    if (!currentUser) {
        showLogin();
        return;
    }
    
    closeModal('hotel-details-modal');
    showHotelBookingForm(hotel, room);
}

function showHotelBookingForm(hotel, selectedRoom = null) {
    const room = selectedRoom || hotel.roomTypes[0];
    const checkin = document.getElementById('hotel-checkin').value;
    const checkout = document.getElementById('hotel-checkout').value;
    const nights = Math.ceil((new Date(checkout) - new Date(checkin)) / (1000 * 60 * 60 * 24));
    const totalPrice = room.price * nights * guestCounts.rooms;
    
    const bookingHTML = `
        <div class="hotel-booking-form">
            <h2>Complete Your Hotel Booking</h2>
            
            <div class="booking-summary">
                <h3>Booking Summary</h3>
                <div class="summary-item">
                    <strong>${hotel.name}</strong>
                </div>
                <div class="summary-item">
                    ${room.name} - ${room.beds}
                </div>
                <div class="summary-item">
                    ${checkin} to ${checkout} (${nights} night${nights > 1 ? 's' : ''})
                </div>
                <div class="summary-item">
                    ${guestCounts.adults + guestCounts.children} guest(s), ${guestCounts.rooms} room(s)
                </div>
                <div class="summary-price">
                    <strong>Total: $${totalPrice.toFixed(2)}</strong>
                </div>
            </div>
            
            <form id="hotel-booking-form">
                <h3>Guest Information</h3>
                <div class="form-row">
                    <div class="form-group">
                        <label>First Name</label>
                        <input type="text" id="guest-first-name" value="${currentUser.name.split(' ')[0] || ''}" required>
                    </div>
                    <div class="form-group">
                        <label>Last Name</label>
                        <input type="text" id="guest-last-name" value="${currentUser.name.split(' ')[1] || ''}" required>
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>Email</label>
                        <input type="email" id="guest-email" value="${currentUser.email}" required>
                    </div>
                    <div class="form-group">
                        <label>Phone</label>
                        <input type="tel" id="guest-phone" required>
                    </div>
                </div>
                
                <h3>Special Requests</h3>
                <div class="form-group">
                    <textarea id="special-requests" rows="3" placeholder="Any special requests or preferences..."></textarea>
                </div>
                
                <h3>Add-ons</h3>
                <div class="addons">
                    <label class="addon-item">
                        <input type="checkbox" name="addon" value="early-checkin">
                        <span>Early Check-in (+$25)</span>
                    </label>
                    <label class="addon-item">
                        <input type="checkbox" name="addon" value="late-checkout">
                        <span>Late Check-out (+$30)</span>
                    </label>
                    <label class="addon-item">
                        <input type="checkbox" name="addon" value="airport-transfer">
                        <span>Airport Transfer (+$45)</span>
                    </label>
                    <label class="addon-item">
                        <input type="checkbox" name="addon" value="spa-package">
                        <span>Spa Package (+$120)</span>
                    </label>
                </div>
                
                <h3>Payment Information</h3>
                <div class="payment-methods">
                    <label class="payment-method">
                        <input type="radio" name="payment-method" value="card" checked>
                        <span>Credit/Debit Card</span>
                    </label>
                    <label class="payment-method">
                        <input type="radio" name="payment-method" value="paypal">
                        <span>PayPal</span>
                    </label>
                </div>
                
                <div class="card-details">
                    <div class="form-row">
                        <div class="form-group">
                            <label>Card Number</label>
                            <input type="text" id="card-number" placeholder="1234 5678 9012 3456" required>
                        </div>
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
                
                <div class="booking-terms">
                    <label>
                        <input type="checkbox" required>
                        I agree to the hotel's <a href="#" onclick="showHotelTerms()">cancellation policy</a> and <a href="#" onclick="showTerms()">terms of service</a>
                    </label>
                </div>
                
                <button type="submit" class="btn-primary booking-btn">
                    Complete Booking - $${totalPrice.toFixed(2)}
                </button>
            </form>
        </div>
    `;
    
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.style.display = 'block';
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 700px; width: 95%; max-height: 90vh; overflow-y: auto;">
            <span class="close" onclick="this.parentElement.parentElement.remove()">&times;</span>
            ${bookingHTML}
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Handle form submission
    modal.querySelector('#hotel-booking-form').addEventListener('submit', function(e) {
        e.preventDefault();
        processHotelBooking(hotel, room, modal);
    });
    
    // Handle payment method changes
    modal.querySelectorAll('input[name="payment-method"]').forEach(radio => {
        radio.addEventListener('change', function() {
            const cardDetails = modal.querySelector('.card-details');
            if (this.value === 'card') {
                cardDetails.style.display = 'block';
            } else {
                cardDetails.style.display = 'none';
            }
        });
    });
}

function processHotelBooking(hotel, room, modal) {
    showNotification('Processing your hotel booking...', 'info');
    
    // Simulate payment processing
    setTimeout(() => {
        const booking = {
            id: 'HT' + Date.now(),
            type: 'hotel',
            hotel: hotel,
            room: room,
            guests: guestCounts,
            checkin: document.getElementById('hotel-checkin').value,
            checkout: document.getElementById('hotel-checkout').value,
            userId: currentUser.id,
            status: 'confirmed',
            date: new Date().toISOString(),
            confirmationCode: generateConfirmationCode()
        };
        
        // Save booking
        let bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
        bookings.push(booking);
        localStorage.setItem('bookings', JSON.stringify(bookings));
        
        modal.remove();
        showHotelConfirmation(booking);
        
    }, 3000);
}

function showHotelConfirmation(booking) {
    const nights = Math.ceil((new Date(booking.checkout) - new Date(booking.checkin)) / (1000 * 60 * 60 * 24));
    
    const confirmationHTML = `
        <div class="booking-confirmation">
            <div class="confirmation-header">
                <i class="fas fa-check-circle"></i>
                <h2>Booking Confirmed!</h2>
                <p>Your hotel reservation has been successfully made</p>
            </div>
            
            <div class="confirmation-details">
                <div class="confirmation-code">
                    <strong>Confirmation Code: ${booking.confirmationCode}</strong>
                </div>
                
                <div class="hotel-summary">
                    <h3>Reservation Details</h3>
                    <p><strong>Hotel:</strong> ${booking.hotel.name}</p>
                    <p><strong>Room:</strong> ${booking.room.name}</p>
                    <p><strong>Check-in:</strong> ${new Date(booking.checkin).toDateString()}</p>
                    <p><strong>Check-out:</strong> ${new Date(booking.checkout).toDateString()}</p>
                    <p><strong>Duration:</strong> ${nights} night${nights > 1 ? 's' : ''}</p>
                    <p><strong>Guests:</strong> ${booking.guests.adults + booking.guests.children} guest(s)</p>
                </div>
                
                <div class="next-steps">
                    <h3>What's Next?</h3>
                    <ul>
                        <li>You'll receive a confirmation email shortly</li>
                        <li>Check-in time: ${booking.hotel.policies.checkIn}</li>
                        <li>Bring valid ID and confirmation code</li>
                        <li>Contact hotel directly for special requests</li>
                    </ul>
                </div>
            </div>
            
            <div class="confirmation-actions">
                <button class="btn-primary" onclick="downloadVoucher('${booking.id}')">Download Voucher</button>
                <button class="btn-secondary" onclick="addToCalendar('${booking.id}')">Add to Calendar</button>
                <button class="btn-secondary" onclick="shareBooking('${booking.id}')">Share</button>
            </div>
        </div>
    `;
    
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.style.display = 'block';
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 600px;">
            <span class="close" onclick="this.parentElement.parentElement.remove()">&times;</span>
            ${confirmationHTML}
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Send confirmation notification
    setTimeout(() => {
        showNotification(`Hotel booking confirmed! Confirmation code: ${booking.confirmationCode}`, 'success');
    }, 1000);
}

function filterHotels() {
    const priceMin = parseInt(document.getElementById('price-min').value);
    const priceMax = parseInt(document.getElementById('price-max').value);
    const propertyFilter = document.getElementById('property-filter').value;
    
    // Get selected star ratings
    const selectedStars = Array.from(document.querySelectorAll('.star-filter input:checked'))
        .map(cb => parseInt(cb.value));
    
    // Get selected amenities
    const selectedAmenities = Array.from(document.querySelectorAll('.amenity-filters input:checked'))
        .map(cb => cb.value);
    
    const filteredHotels = hotelResults.filter(hotel => {
        // Price filter
        if (hotel.price < priceMin || hotel.price > priceMax) return false;
        
        // Property type filter
        if (propertyFilter && hotel.propertyType !== propertyFilter) return false;
        
        // Star rating filter
        if (selectedStars.length > 0 && !selectedStars.includes(hotel.starRating)) return false;
        
        // Amenities filter
        if (selectedAmenities.length > 0) {
            const hasAllAmenities = selectedAmenities.every(amenity => 
                hotel.amenities.includes(amenity)
            );
            if (!hasAllAmenities) return false;
        }
        
        return true;
    });
    
    displayHotelResults(filteredHotels);
}

function sortHotels() {
    const sortBy = document.getElementById('sort-hotels').value;
    
    const sortedHotels = [...hotelResults].sort((a, b) => {
        switch (sortBy) {
            case 'price-low':
                return a.price - b.price;
            case 'price-high':
                return b.price - a.price;
            case 'rating':
                return b.guestRating - a.guestRating;
            case 'distance':
                return parseFloat(a.distance) - parseFloat(b.distance);
            case 'recommended':
            default:
                return b.guestRating - a.guestRating;
        }
    });
    
    displayHotelResults(sortedHotels);
}

function loadSampleHotels() {
    // Load some sample hotels for demonstration
    hotelResults = generateDetailedHotelResults('New York', new Date(), new Date());
    displayHotelResults(hotelResults);
}

function toggleWishlist(hotelId) {
    if (!currentUser) {
        showLogin();
        return;
    }
    
    const button = event.target.closest('.wishlist-btn');
    const icon = button.querySelector('i');
    
    if (icon.classList.contains('far')) {
        icon.classList.remove('far');
        icon.classList.add('fas');
        showNotification('Hotel added to wishlist!', 'success');
    } else {
        icon.classList.remove('fas');
        icon.classList.add('far');
        showNotification('Hotel removed from wishlist', 'info');
    }
}

function showAllReviews(hotelId) {
    showNotification('Reviews page would open here', 'info');
}

function openLightbox(imageIndex) {
    showNotification('Image lightbox would open here', 'info');
}

function downloadVoucher(bookingId) {
    showNotification('Voucher download started...', 'info');
}

function showHotelTerms() {
    showNotification('Hotel terms and conditions would open here', 'info');
}

function generateConfirmationCode() {
    return Math.random().toString(36).substr(2, 6).toUpperCase();
}

console.log('Hotel booking system initialized!');
