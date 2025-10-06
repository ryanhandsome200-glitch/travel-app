// Activity-specific JavaScript functionality

let activityResults = [];
let currentCategory = 'all';

// Initialize activity page
document.addEventListener('DOMContentLoaded', function() {
    initializeActivityPage();
    setupActivityEventListeners();
});

function initializeActivityPage() {
    // Check for search parameters from homepage
    const savedSearchParams = localStorage.getItem('activitySearchParams');
    
    if (savedSearchParams) {
        const params = JSON.parse(savedSearchParams);
        
        // Fill in the search form with saved parameters
        document.getElementById('activity-destination').value = params.destination || '';
        document.getElementById('activity-date').value = params.date || '';
        document.getElementById('activity-category').value = params.category || 'all';
        document.getElementById('activity-participants').value = params.participants || '2';
        
        // Clear the saved parameters
        localStorage.removeItem('activitySearchParams');
        
        // Automatically search with the provided parameters
        setTimeout(() => {
            searchActivities();
        }, 500);
    } else {
        // Set default date if no search parameters
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        document.getElementById('activity-date').value = tomorrow.toISOString().split('T')[0];
        
        // Load sample activity results
        loadSampleActivities();
    }
    
    // Setup autocomplete
    setupAutocomplete('activity-destination', getCities);
}

function setupActivityEventListeners() {
    // Price range sliders
    const priceMin = document.getElementById('price-min');
    const priceMax = document.getElementById('price-max');
    
    priceMin.addEventListener('input', function() {
        document.getElementById('price-min-display').textContent = this.value;
        filterActivities();
    });
    
    priceMax.addEventListener('input', function() {
        document.getElementById('price-max-display').textContent = this.value;
        filterActivities();
    });
    
    // Filter changes
    document.getElementById('duration-filter').addEventListener('change', filterActivities);
    document.getElementById('rating-filter').addEventListener('change', filterActivities);
    document.getElementById('sort-activities').addEventListener('change', sortActivities);
    
    // Feature filters
    document.querySelectorAll('.feature-filters input').forEach(checkbox => {
        checkbox.addEventListener('change', filterActivities);
    });
}

function searchActivities() {
    const destination = document.getElementById('activity-destination').value;
    const date = document.getElementById('activity-date').value;
    const category = document.getElementById('activity-category').value;
    const participants = document.getElementById('activity-participants').value;
    
    if (!destination || !date) {
        showNotification('Please fill in destination and date', 'error');
        return;
    }
    
    showNotification('Searching for activities...', 'info');
    
    // Show loading state
    const resultsContainer = document.getElementById('activity-results-container');
    resultsContainer.innerHTML = '<div class="loading-state">Finding amazing activities for you...</div>';
    
    // Simulate API call
    setTimeout(() => {
        activityResults = generateDetailedActivityResults(destination, date, category, participants);
        displayActivityResults(activityResults);
        showNotification(`Found ${activityResults.length} activities`, 'success');
    }, 2000);
}

function generateDetailedActivityResults(destination, date, category, participants) {
    const activityTypes = [
        'City Walking Tour', 'Museum Visit', 'Food Tour', 'Adventure Sports', 'Cultural Experience',
        'Boat Tour', 'Wine Tasting', 'Cooking Class', 'Photography Tour', 'Historical Tour',
        'Nature Hike', 'Art Gallery Visit', 'Local Market Tour', 'Sunset Cruise', 'Bike Tour'
    ];
    
    const categories = ['tours', 'adventure', 'culture', 'food', 'nature', 'entertainment', 'wellness'];
    const features = ['skip-line', 'free-cancellation', 'instant-confirmation', 'mobile-ticket', 'small-group'];
    
    const results = [];
    
    for (let i = 0; i < 12; i++) {
        const basePrice = Math.floor(Math.random() * 200) + 25;
        const rating = (Math.random() * 1.5 + 3.5).toFixed(1);
        const reviewCount = Math.floor(Math.random() * 1000) + 50;
        const duration = Math.floor(Math.random() * 8) + 2; // 2-10 hours
        
        results.push({
            id: `activity-${i}`,
            name: activityTypes[i % activityTypes.length],
            destination: destination,
            category: categories[Math.floor(Math.random() * categories.length)],
            date: date,
            price: basePrice,
            originalPrice: Math.random() > 0.7 ? Math.floor(basePrice * 1.3) : null,
            rating: parseFloat(rating),
            reviewCount: reviewCount,
            duration: `${duration} hours`,
            maxParticipants: Math.floor(Math.random() * 20) + 5,
            minParticipants: Math.floor(Math.random() * 3) + 1,
            images: [
                `https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=800&h=600&fit=crop&auto=format&q=80`,
                `https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=800&h=600&fit=crop&auto=format&q=80`,
                `https://images.unsplash.com/photo-1539650116574-75c0c6d73c6e?w=800&h=600&fit=crop&auto=format&q=80`,
                `https://images.unsplash.com/photo-1551632811-561732d1e306?w=800&h=600&fit=crop&auto=format&q=80`
            ],
            description: 'Experience the best of the city with our expert local guides. This activity offers unique insights and unforgettable memories.',
            highlights: [
                'Expert local guide',
                'Small group experience',
                'Authentic local insights',
                'Photo opportunities',
                'Cultural immersion'
            ],
            included: [
                'Professional guide',
                'All entrance fees',
                'Transportation',
                'Refreshments'
            ],
            meetingPoint: `Central location in ${destination}`,
            languages: ['English', 'Spanish', 'French'],
            features: features.slice(0, Math.floor(Math.random() * 3) + 2),
            cancellation: Math.random() > 0.3 ? 'Free cancellation up to 24 hours before' : 'Non-refundable',
            instantConfirmation: Math.random() > 0.3,
            availability: {
                morning: Math.random() > 0.3,
                afternoon: Math.random() > 0.3,
                evening: Math.random() > 0.5
            },
            difficulty: ['Easy', 'Moderate', 'Challenging'][Math.floor(Math.random() * 3)],
            ageRestriction: Math.random() > 0.7 ? '18+' : 'All ages welcome'
        });
    }
    
    return results.sort((a, b) => b.rating - a.rating);
}

function displayActivityResults(activities) {
    const container = document.getElementById('activity-results-container');
    
    if (activities.length === 0) {
        container.innerHTML = '<div class="no-results">No activities found. Try adjusting your search criteria.</div>';
        return;
    }
    
    container.innerHTML = activities.map(activity => `
        <div class="activity-card" data-price="${activity.price}" data-rating="${activity.rating}" data-category="${activity.category}">
            <div class="activity-image">
                <img src="${activity.images[0]}" alt="${activity.name}" onclick="showPhotoGallery('${activity.id}')">
                <div class="image-count">
                    <i class="fas fa-camera"></i>
                    <span>${activity.images.length}</span>
                </div>
                <button class="wishlist-btn" onclick="toggleWishlist('${activity.id}')">
                    <i class="far fa-heart"></i>
                </button>
                ${activity.originalPrice ? `<div class="discount-badge">Save $${activity.originalPrice - activity.price}</div>` : ''}
                <div class="category-badge">${getCategoryName(activity.category)}</div>
            </div>
            
            <div class="activity-info">
                <div class="activity-header">
                    <h3 class="activity-name">${activity.name}</h3>
                    <div class="activity-rating">
                        <div class="stars">
                            ${'★'.repeat(Math.floor(activity.rating))}${'☆'.repeat(5 - Math.floor(activity.rating))}
                        </div>
                        <span class="rating-score">${activity.rating}</span>
                        <span class="review-count">(${activity.reviewCount} reviews)</span>
                    </div>
                </div>
                
                <div class="activity-details">
                    <div class="detail-item">
                        <i class="fas fa-clock"></i>
                        <span>${activity.duration}</span>
                    </div>
                    <div class="detail-item">
                        <i class="fas fa-users"></i>
                        <span>Up to ${activity.maxParticipants} people</span>
                    </div>
                    <div class="detail-item">
                        <i class="fas fa-map-marker-alt"></i>
                        <span>${activity.meetingPoint}</span>
                    </div>
                    <div class="detail-item">
                        <i class="fas fa-language"></i>
                        <span>${activity.languages.slice(0, 2).join(', ')}</span>
                    </div>
                </div>
                
                <div class="activity-highlights">
                    ${activity.highlights.slice(0, 3).map(highlight => `
                        <span class="highlight-tag">
                            <i class="fas fa-check"></i>
                            ${highlight}
                        </span>
                    `).join('')}
                </div>
                
                <div class="activity-features">
                    ${activity.features.map(feature => `
                        <span class="feature-tag">
                            <i class="fas fa-${getFeatureIcon(feature)}"></i>
                            ${getFeatureName(feature)}
                        </span>
                    `).join('')}
                </div>
                
                <div class="activity-pricing">
                    <div class="price-info">
                        ${activity.originalPrice ? `<span class="original-price">$${activity.originalPrice}</span>` : ''}
                        <span class="current-price">$${activity.price}</span>
                        <span class="price-period">per person</span>
                    </div>
                    ${activity.instantConfirmation ? '<div class="instant-confirmation"><i class="fas fa-bolt"></i> Instant Confirmation</div>' : ''}
                </div>
            </div>
            
            <div class="activity-actions">
                <button class="btn-secondary" onclick="showActivityDetails('${activity.id}')">View Details</button>
                <button class="btn-primary" onclick="selectActivity('${activity.id}')">Book Now</button>
            </div>
        </div>
    `).join('');
}

function getCategoryName(category) {
    const names = {
        tours: 'Tours',
        adventure: 'Adventure',
        culture: 'Culture',
        food: 'Food & Drink',
        nature: 'Nature',
        entertainment: 'Entertainment',
        wellness: 'Wellness'
    };
    return names[category] || category;
}

function getFeatureIcon(feature) {
    const icons = {
        'skip-line': 'fast-forward',
        'free-cancellation': 'times-circle',
        'instant-confirmation': 'bolt',
        'mobile-ticket': 'mobile-alt',
        'small-group': 'users'
    };
    return icons[feature] || 'check';
}

function getFeatureName(feature) {
    const names = {
        'skip-line': 'Skip the Line',
        'free-cancellation': 'Free Cancellation',
        'instant-confirmation': 'Instant Confirmation',
        'mobile-ticket': 'Mobile Ticket',
        'small-group': 'Small Group'
    };
    return names[feature] || feature;
}

function filterByCategory(category) {
    currentCategory = category;
    document.getElementById('activity-category').value = category;
    
    // Update category cards visual state
    document.querySelectorAll('.category-card').forEach(card => {
        card.classList.remove('active');
    });
    event.target.closest('.category-card').classList.add('active');
    
    filterActivities();
}

function showActivityDetails(activityId) {
    const activity = activityResults.find(a => a.id === activityId);
    if (!activity) return;
    
    const detailsHTML = `
        <div class="activity-details-full">
            <div class="activity-header-full">
                <div class="activity-images-preview">
                    <img src="${activity.images[0]}" alt="${activity.name}" onclick="showPhotoGallery('${activity.id}')">
                    <button class="view-all-photos" onclick="showPhotoGallery('${activity.id}')">
                        View all ${activity.images.length} photos
                    </button>
                </div>
                <div class="activity-info-full">
                    <h2>${activity.name}</h2>
                    <div class="category-badge">${getCategoryName(activity.category)}</div>
                    <div class="rating-full">
                        <div class="stars">
                            ${'★'.repeat(Math.floor(activity.rating))}${'☆'.repeat(5 - Math.floor(activity.rating))}
                        </div>
                        <span class="rating-score">${activity.rating}</span>
                        <span class="review-count">(${activity.reviewCount} reviews)</span>
                    </div>
                    <div class="location-full">
                        <i class="fas fa-map-marker-alt"></i>
                        <span>${activity.meetingPoint}</span>
                    </div>
                </div>
            </div>
            
            <div class="activity-content">
                <div class="activity-description">
                    <h3>About This Activity</h3>
                    <p>${activity.description}</p>
                </div>
                
                <div class="activity-highlights-full">
                    <h3>Highlights</h3>
                    <ul>
                        ${activity.highlights.map(highlight => `<li>${highlight}</li>`).join('')}
                    </ul>
                </div>
                
                <div class="whats-included">
                    <h3>What's Included</h3>
                    <ul>
                        ${activity.included.map(item => `<li><i class="fas fa-check"></i> ${item}</li>`).join('')}
                    </ul>
                </div>
                
                <div class="activity-info-grid">
                    <div class="info-section">
                        <h3>Duration</h3>
                        <p>${activity.duration}</p>
                    </div>
                    <div class="info-section">
                        <h3>Group Size</h3>
                        <p>${activity.minParticipants}-${activity.maxParticipants} people</p>
                    </div>
                    <div class="info-section">
                        <h3>Languages</h3>
                        <p>${activity.languages.join(', ')}</p>
                    </div>
                    <div class="info-section">
                        <h3>Difficulty</h3>
                        <p>${activity.difficulty}</p>
                    </div>
                    <div class="info-section">
                        <h3>Age Requirement</h3>
                        <p>${activity.ageRestriction}</p>
                    </div>
                    <div class="info-section">
                        <h3>Cancellation</h3>
                        <p>${activity.cancellation}</p>
                    </div>
                </div>
                
                <div class="availability-section">
                    <h3>Available Times</h3>
                    <div class="time-slots">
                        ${activity.availability.morning ? '<span class="time-slot available">Morning (9:00 AM)</span>' : ''}
                        ${activity.availability.afternoon ? '<span class="time-slot available">Afternoon (2:00 PM)</span>' : ''}
                        ${activity.availability.evening ? '<span class="time-slot available">Evening (6:00 PM)</span>' : ''}
                    </div>
                </div>
                
                <div class="reviews-section">
                    <h3>Recent Reviews</h3>
                    <div class="reviews-summary">
                        <div class="overall-rating">
                            <span class="rating-number">${activity.rating}</span>
                            <div class="rating-breakdown">
                                <div class="rating-bar">
                                    <span>Experience</span>
                                    <div class="bar"><div class="fill" style="width: ${activity.rating * 20}%"></div></div>
                                    <span>${(activity.rating + Math.random() * 0.4 - 0.2).toFixed(1)}</span>
                                </div>
                                <div class="rating-bar">
                                    <span>Guide</span>
                                    <div class="bar"><div class="fill" style="width: ${activity.rating * 20}%"></div></div>
                                    <span>${(activity.rating + Math.random() * 0.4 - 0.2).toFixed(1)}</span>
                                </div>
                                <div class="rating-bar">
                                    <span>Value</span>
                                    <div class="bar"><div class="fill" style="width: ${activity.rating * 20}%"></div></div>
                                    <span>${(activity.rating + Math.random() * 0.4 - 0.2).toFixed(1)}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                    <button class="btn-secondary" onclick="showAllReviews('${activity.id}')">
                        View All Reviews
                    </button>
                </div>
            </div>
            
            <div class="booking-section">
                <div class="price-display">
                    ${activity.originalPrice ? `<span class="original-price">$${activity.originalPrice}</span>` : ''}
                    <span class="current-price">$${activity.price}</span>
                    <span class="price-period">per person</span>
                </div>
                <button class="btn-primary" onclick="selectActivity('${activity.id}')">Book This Activity</button>
            </div>
        </div>
    `;
    
    document.getElementById('activity-details-content').innerHTML = detailsHTML;
    document.getElementById('activity-details-modal').style.display = 'block';
}

function selectActivity(activityId) {
    const activity = activityResults.find(a => a.id === activityId);
    if (!activity) return;
    
    if (!currentUser) {
        showLogin();
        return;
    }
    
    // Close any open modals
    closeModal('activity-details-modal');
    
    // Show booking form
    showActivityBookingForm(activity);
}

function showActivityBookingForm(activity) {
    const participants = parseInt(document.getElementById('activity-participants').value) || 2;
    const totalPrice = activity.price * participants;
    
    const bookingHTML = `
        <div class="activity-booking-form">
            <h2>Complete Your Activity Booking</h2>
            
            <div class="booking-summary">
                <h3>Activity Summary</h3>
                <div class="summary-item">
                    <strong>${activity.name}</strong>
                </div>
                <div class="summary-item">
                    Location: ${activity.meetingPoint}
                </div>
                <div class="summary-item">
                    Date: ${activity.date}
                </div>
                <div class="summary-item">
                    Duration: ${activity.duration}
                </div>
                <div class="summary-item">
                    Participants: ${participants} people
                </div>
                <div class="summary-price">
                    <strong>Total: $${totalPrice.toFixed(2)}</strong>
                </div>
            </div>
            
            <form id="activity-booking-form">
                <h3>Time Selection</h3>
                <div class="time-selection">
                    ${activity.availability.morning ? '<label><input type="radio" name="time" value="morning" checked> Morning (9:00 AM)</label>' : ''}
                    ${activity.availability.afternoon ? '<label><input type="radio" name="time" value="afternoon"> Afternoon (2:00 PM)</label>' : ''}
                    ${activity.availability.evening ? '<label><input type="radio" name="time" value="evening"> Evening (6:00 PM)</label>' : ''}
                </div>
                
                <h3>Lead Traveler Information</h3>
                <div class="form-row">
                    <div class="form-group">
                        <label>First Name</label>
                        <input type="text" id="traveler-first-name" value="${currentUser.name.split(' ')[0] || ''}" required>
                    </div>
                    <div class="form-group">
                        <label>Last Name</label>
                        <input type="text" id="traveler-last-name" value="${currentUser.name.split(' ')[1] || ''}" required>
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>Email</label>
                        <input type="email" id="traveler-email" value="${currentUser.email}" required>
                    </div>
                    <div class="form-group">
                        <label>Phone</label>
                        <input type="tel" id="traveler-phone" required>
                    </div>
                </div>
                
                <h3>Special Requirements</h3>
                <div class="form-group">
                    <textarea id="special-requirements" rows="3" placeholder="Any dietary restrictions, accessibility needs, or special requests..."></textarea>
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
                        I agree to the <a href="#" onclick="showActivityTerms()">terms and conditions</a> and <a href="#" onclick="showCancellationPolicy()">cancellation policy</a>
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
    modal.querySelector('#activity-booking-form').addEventListener('submit', function(e) {
        e.preventDefault();
        processActivityBooking(activity, modal);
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

function processActivityBooking(activity, modal) {
    showNotification('Processing your activity booking...', 'info');
    
    // Simulate payment processing
    setTimeout(() => {
        const booking = {
            id: 'AC' + Date.now(),
            type: 'activity',
            activity: activity,
            participants: parseInt(document.getElementById('activity-participants').value) || 2,
            selectedTime: modal.querySelector('input[name="time"]:checked').value,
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
        showActivityConfirmation(booking);
        
    }, 3000);
}

function showActivityConfirmation(booking) {
    const confirmationHTML = `
        <div class="booking-confirmation">
            <div class="confirmation-header">
                <i class="fas fa-check-circle"></i>
                <h2>Booking Confirmed!</h2>
                <p>Your activity has been successfully booked</p>
            </div>
            
            <div class="confirmation-details">
                <div class="confirmation-code">
                    <strong>Confirmation Code: ${booking.confirmationCode}</strong>
                </div>
                
                <div class="activity-summary">
                    <h3>Activity Details</h3>
                    <p><strong>Activity:</strong> ${booking.activity.name}</p>
                    <p><strong>Date:</strong> ${new Date(booking.activity.date).toDateString()}</p>
                    <p><strong>Time:</strong> ${booking.selectedTime}</p>
                    <p><strong>Duration:</strong> ${booking.activity.duration}</p>
                    <p><strong>Participants:</strong> ${booking.participants} people</p>
                    <p><strong>Meeting Point:</strong> ${booking.activity.meetingPoint}</p>
                </div>
                
                <div class="next-steps">
                    <h3>What's Next?</h3>
                    <ul>
                        <li>You'll receive a confirmation email with voucher</li>
                        <li>Arrive 15 minutes before start time</li>
                        <li>Bring valid ID and confirmation code</li>
                        <li>Contact us for any special requirements</li>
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
        showNotification(`Activity booking confirmed! Confirmation code: ${booking.confirmationCode}`, 'success');
    }, 1000);
}

function filterActivities() {
    const priceMin = parseInt(document.getElementById('price-min').value);
    const priceMax = parseInt(document.getElementById('price-max').value);
    const durationFilter = document.getElementById('duration-filter').value;
    const ratingFilter = parseFloat(document.getElementById('rating-filter').value);
    
    // Get selected features
    const selectedFeatures = Array.from(document.querySelectorAll('.feature-filters input:checked'))
        .map(cb => cb.value);
    
    const filteredActivities = activityResults.filter(activity => {
        // Price filter
        if (activity.price < priceMin || activity.price > priceMax) return false;
        
        // Duration filter
        if (durationFilter) {
            const duration = parseInt(activity.duration);
            if (durationFilter === '1-3' && (duration < 1 || duration > 3)) return false;
            if (durationFilter === '4-6' && (duration < 4 || duration > 6)) return false;
            if (durationFilter === 'full-day' && duration < 7) return false;
            if (durationFilter === 'multi-day' && duration < 24) return false;
        }
        
        // Rating filter
        if (ratingFilter && activity.rating < ratingFilter) return false;
        
        // Features filter
        if (selectedFeatures.length > 0) {
            const hasAllFeatures = selectedFeatures.every(feature => 
                activity.features.includes(feature)
            );
            if (!hasAllFeatures) return false;
        }
        
        // Category filter
        if (currentCategory !== 'all' && activity.category !== currentCategory) return false;
        
        return true;
    });
    
    displayActivityResults(filteredActivities);
}

function sortActivities() {
    const sortBy = document.getElementById('sort-activities').value;
    
    const sortedActivities = [...activityResults].sort((a, b) => {
        switch (sortBy) {
            case 'price-low':
                return a.price - b.price;
            case 'price-high':
                return b.price - a.price;
            case 'rating':
                return b.rating - a.rating;
            case 'duration':
                return parseInt(a.duration) - parseInt(b.duration);
            case 'recommended':
            default:
                return b.rating - a.rating;
        }
    });
    
    displayActivityResults(sortedActivities);
}

function loadSampleActivities() {
    // Load some sample activities for demonstration
    activityResults = generateDetailedActivityResults('Paris', new Date(), 'all', '2');
    displayActivityResults(activityResults);
}

function showPhotoGallery(activityId) {
    const activity = activityResults.find(a => a.id === activityId);
    if (!activity) return;
    
    const galleryHTML = `
        <div class="photo-gallery">
            <h2>${activity.name} - Photo Gallery</h2>
            <div class="gallery-grid">
                ${activity.images.map((image, index) => `
                    <div class="gallery-item" onclick="openLightbox(${index})">
                        <img src="${image}" alt="${activity.name} - Photo ${index + 1}">
                    </div>
                `).join('')}
            </div>
        </div>
    `;
    
    document.getElementById('photo-gallery-content').innerHTML = galleryHTML;
    document.getElementById('photo-gallery-modal').style.display = 'block';
}

function toggleWishlist(activityId) {
    if (!currentUser) {
        showLogin();
        return;
    }
    
    const button = event.target.closest('.wishlist-btn');
    const icon = button.querySelector('i');
    
    if (icon.classList.contains('far')) {
        icon.classList.remove('far');
        icon.classList.add('fas');
        showNotification('Activity added to wishlist!', 'success');
    } else {
        icon.classList.remove('fas');
        icon.classList.add('far');
        showNotification('Activity removed from wishlist', 'info');
    }
}

function showAllReviews(activityId) {
    showNotification('Reviews page would open here', 'info');
}

function openLightbox(imageIndex) {
    showNotification('Image lightbox would open here', 'info');
}

function downloadVoucher(bookingId) {
    showNotification('Voucher download started...', 'info');
}

function showActivityTerms() {
    showNotification('Activity terms and conditions would open here', 'info');
}

function showCancellationPolicy() {
    showNotification('Cancellation policy would open here', 'info');
}

function generateConfirmationCode() {
    return Math.random().toString(36).substr(2, 6).toUpperCase();
}

console.log('Activity booking system initialized!');
