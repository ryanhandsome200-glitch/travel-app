// Car rental-specific JavaScript functionality

let carResults = [];

// Initialize car rental page
document.addEventListener('DOMContentLoaded', function() {
    initializeCarPage();
    setupCarEventListeners();
});

function initializeCarPage() {
    // Check for search parameters from homepage
    const savedSearchParams = localStorage.getItem('carSearchParams');
    
    if (savedSearchParams) {
        const params = JSON.parse(savedSearchParams);
        
        // Fill in the search form with saved parameters
        document.getElementById('pickup-location').value = params.pickup || '';
        document.getElementById('dropoff-location').value = params.dropoff || params.pickup || '';
        document.getElementById('pickup-date').value = params.pickupDate || '';
        document.getElementById('dropoff-date').value = params.returnDate || '';
        
        // Clear the saved parameters
        localStorage.removeItem('carSearchParams');
        
        // Automatically search with the provided parameters
        setTimeout(() => {
            searchCars();
        }, 500);
    } else {
        // Set default dates if no search parameters
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        const nextWeek = new Date();
        nextWeek.setDate(nextWeek.getDate() + 7);
        
        document.getElementById('pickup-date').value = tomorrow.toISOString().split('T')[0];
        document.getElementById('dropoff-date').value = nextWeek.toISOString().split('T')[0];
        
        // Load sample car results
        loadSampleCars();
    }
    
    // Setup autocomplete
    setupAutocomplete('pickup-location', getCities);
    setupAutocomplete('dropoff-location', getCities);
    
    // Handle same location checkbox
    document.getElementById('same-location').addEventListener('change', function() {
        const dropoffInput = document.getElementById('dropoff-location');
        const pickupInput = document.getElementById('pickup-location');
        
        if (this.checked) {
            dropoffInput.value = pickupInput.value;
            dropoffInput.disabled = true;
        } else {
            dropoffInput.disabled = false;
        }
    });
    
    // Sync pickup location to dropoff when same location is checked
    document.getElementById('pickup-location').addEventListener('input', function() {
        if (document.getElementById('same-location').checked) {
            document.getElementById('dropoff-location').value = this.value;
        }
    });
}

function setupCarEventListeners() {
    // Price range sliders
    const priceMin = document.getElementById('price-min');
    const priceMax = document.getElementById('price-max');
    
    priceMin.addEventListener('input', function() {
        document.getElementById('price-min-display').textContent = this.value;
        filterCars();
    });
    
    priceMax.addEventListener('input', function() {
        document.getElementById('price-max-display').textContent = this.value;
        filterCars();
    });
    
    // Filter changes
    document.getElementById('company-filter').addEventListener('change', filterCars);
    document.getElementById('sort-cars').addEventListener('change', sortCars);
    
    // Car type filters
    document.querySelectorAll('.car-type-filter input').forEach(checkbox => {
        checkbox.addEventListener('change', filterCars);
    });
    
    // Feature filters
    document.querySelectorAll('.feature-filters input').forEach(checkbox => {
        checkbox.addEventListener('change', filterCars);
    });
}

function searchCars() {
    const pickup = document.getElementById('pickup-location').value;
    const dropoff = document.getElementById('dropoff-location').value;
    const pickupDate = document.getElementById('pickup-date').value;
    const dropoffDate = document.getElementById('dropoff-date').value;
    
    if (!pickup || !pickupDate || !dropoffDate) {
        showNotification('Please fill in all required fields', 'error');
        return;
    }
    
    showNotification('Searching for rental cars...', 'info');
    
    // Show loading state
    const resultsContainer = document.getElementById('car-results-container');
    resultsContainer.innerHTML = '<div class="loading-state">Finding the perfect rental car for you...</div>';
    
    // Simulate API call
    setTimeout(() => {
        carResults = generateDetailedCarResults(pickup, dropoff, pickupDate, dropoffDate);
        displayCarResults(carResults);
        showNotification(`Found ${carResults.length} rental cars`, 'success');
    }, 2000);
}

function generateDetailedCarResults(pickup, dropoff, pickupDate, dropoffDate) {
    const carModels = [
        { name: 'Toyota Corolla', type: 'economy', brand: 'Toyota' },
        { name: 'Honda Civic', type: 'compact', brand: 'Honda' },
        { name: 'Nissan Altima', type: 'midsize', brand: 'Nissan' },
        { name: 'BMW 3 Series', type: 'luxury', brand: 'BMW' },
        { name: 'Mercedes C-Class', type: 'luxury', brand: 'Mercedes' },
        { name: 'Ford Explorer', type: 'suv', brand: 'Ford' },
        { name: 'Chevrolet Tahoe', type: 'suv', brand: 'Chevrolet' },
        { name: 'Volkswagen Jetta', type: 'compact', brand: 'Volkswagen' },
        { name: 'Hyundai Elantra', type: 'economy', brand: 'Hyundai' },
        { name: 'Audi A4', type: 'luxury', brand: 'Audi' }
    ];
    
    const companies = ['Hertz', 'Avis', 'Enterprise', 'Budget', 'Alamo'];
    const features = ['automatic', 'manual', 'gps', 'bluetooth', 'ac'];
    
    const results = [];
    
    for (let i = 0; i < 10; i++) {
        const car = carModels[i % carModels.length];
        const basePrice = getBasePriceByType(car.type);
        const dailyPrice = basePrice + Math.floor(Math.random() * 20) - 10;
        const rating = (Math.random() * 1.5 + 3.5).toFixed(1);
        
        // Calculate rental duration
        const days = Math.ceil((new Date(dropoffDate) - new Date(pickupDate)) / (1000 * 60 * 60 * 24));
        
        results.push({
            id: `car-${i}`,
            name: car.name,
            type: car.type,
            brand: car.brand,
            company: companies[Math.floor(Math.random() * companies.length)],
            pickup: pickup,
            dropoff: dropoff,
            pickupDate: pickupDate,
            dropoffDate: dropoffDate,
            dailyPrice: dailyPrice,
            totalPrice: dailyPrice * days,
            originalPrice: Math.random() > 0.7 ? Math.floor(dailyPrice * 1.2) * days : null,
            rating: parseFloat(rating),
            reviewCount: Math.floor(Math.random() * 500) + 50,
            passengers: getPassengersByType(car.type),
            luggage: getLuggageByType(car.type),
            doors: car.type === 'suv' ? 5 : 4,
            transmission: Math.random() > 0.3 ? 'Automatic' : 'Manual',
            fuelType: Math.random() > 0.8 ? 'Electric' : 'Gasoline',
            mileage: Math.random() > 0.5 ? 'Unlimited' : '200 miles/day',
            features: features.slice(0, Math.floor(Math.random() * 4) + 2),
            image: getCarImage(car.type),
            insurance: Math.random() > 0.5,
            cancellation: Math.random() > 0.3 ? 'Free cancellation' : 'Non-refundable',
            instantConfirmation: Math.random() > 0.2,
            location: {
                address: `${pickup} Airport`,
                coordinates: { lat: 40.7128, lng: -74.0060 }
            },
            policies: {
                minAge: car.type === 'luxury' ? 25 : 21,
                deposit: Math.floor(Math.random() * 200) + 100,
                fuelPolicy: 'Full to Full'
            }
        });
    }
    
    return results.sort((a, b) => a.dailyPrice - b.dailyPrice);
}

function getBasePriceByType(type) {
    const prices = {
        economy: 25,
        compact: 35,
        midsize: 45,
        fullsize: 55,
        luxury: 85,
        suv: 65
    };
    return prices[type] || 35;
}

function getPassengersByType(type) {
    const passengers = {
        economy: 4,
        compact: 4,
        midsize: 5,
        fullsize: 5,
        luxury: 4,
        suv: 7
    };
    return passengers[type] || 4;
}

function getLuggageByType(type) {
    const luggage = {
        economy: 2,
        compact: 2,
        midsize: 3,
        fullsize: 4,
        luxury: 3,
        suv: 5
    };
    return luggage[type] || 2;
}

function getCarImage(type) {
    const images = {
        economy: 'https://images.unsplash.com/photo-1549924231-f129b911e442?w=400&h=300&fit=crop',
        compact: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=400&h=300&fit=crop',
        midsize: 'https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=400&h=300&fit=crop',
        fullsize: 'https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?w=400&h=300&fit=crop',
        luxury: 'https://images.unsplash.com/photo-1563720223185-11003d516935?w=400&h=300&fit=crop',
        suv: 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=400&h=300&fit=crop'
    };
    return images[type] || images.compact;
}

function displayCarResults(cars) {
    const container = document.getElementById('car-results-container');
    
    if (cars.length === 0) {
        container.innerHTML = '<div class="no-results">No cars found. Try adjusting your search criteria.</div>';
        return;
    }
    
    container.innerHTML = cars.map(car => `
        <div class="car-card" data-price="${car.dailyPrice}" data-type="${car.type}" data-company="${car.company.toLowerCase()}">
            <div class="car-image">
                <img src="${car.image}" alt="${car.name}">
                ${car.originalPrice ? `<div class="discount-badge">Save $${car.originalPrice - car.totalPrice}</div>` : ''}
                <div class="car-type-badge">${car.type.charAt(0).toUpperCase() + car.type.slice(1)}</div>
            </div>
            
            <div class="car-info">
                <div class="car-header">
                    <div class="car-name-company">
                        <h3 class="car-name">${car.name}</h3>
                        <div class="car-company">${car.company}</div>
                    </div>
                    <div class="car-rating">
                        <div class="stars">
                            ${'★'.repeat(Math.floor(car.rating))}${'☆'.repeat(5 - Math.floor(car.rating))}
                        </div>
                        <span class="rating-score">${car.rating}</span>
                        <span class="review-count">(${car.reviewCount})</span>
                    </div>
                </div>
                
                <div class="car-specs">
                    <div class="spec-item">
                        <i class="fas fa-users"></i>
                        <span>${car.passengers} passengers</span>
                    </div>
                    <div class="spec-item">
                        <i class="fas fa-suitcase"></i>
                        <span>${car.luggage} bags</span>
                    </div>
                    <div class="spec-item">
                        <i class="fas fa-door-open"></i>
                        <span>${car.doors} doors</span>
                    </div>
                    <div class="spec-item">
                        <i class="fas fa-cog"></i>
                        <span>${car.transmission}</span>
                    </div>
                </div>
                
                <div class="car-features">
                    ${car.features.map(feature => `
                        <span class="feature-tag">
                            <i class="fas fa-${getFeatureIcon(feature)}"></i>
                            ${getFeatureName(feature)}
                        </span>
                    `).join('')}
                </div>
                
                <div class="car-details">
                    <div class="detail-item">
                        <i class="fas fa-gas-pump"></i>
                        <span>${car.fuelType}</span>
                    </div>
                    <div class="detail-item">
                        <i class="fas fa-road"></i>
                        <span>${car.mileage}</span>
                    </div>
                    <div class="detail-item">
                        <i class="fas fa-map-marker-alt"></i>
                        <span>${car.location.address}</span>
                    </div>
                </div>
                
                <div class="car-policies">
                    ${car.cancellation === 'Free cancellation' ? '<span class="policy-tag free"><i class="fas fa-times-circle"></i> Free Cancellation</span>' : ''}
                    ${car.instantConfirmation ? '<span class="policy-tag instant"><i class="fas fa-bolt"></i> Instant Confirmation</span>' : ''}
                    ${car.insurance ? '<span class="policy-tag insurance"><i class="fas fa-shield-alt"></i> Insurance Available</span>' : ''}
                </div>
                
                <div class="car-pricing">
                    <div class="price-breakdown">
                        ${car.originalPrice ? `<span class="original-price">$${car.originalPrice}</span>` : ''}
                        <div class="current-pricing">
                            <span class="daily-price">$${car.dailyPrice}/day</span>
                            <span class="total-price">Total: $${car.totalPrice}</span>
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="car-actions">
                <button class="btn-secondary" onclick="showCarDetails('${car.id}')">View Details</button>
                <button class="btn-primary" onclick="selectCar('${car.id}')">Book Now</button>
            </div>
        </div>
    `).join('');
}

function getFeatureIcon(feature) {
    const icons = {
        automatic: 'cog',
        manual: 'cogs',
        gps: 'map-marked-alt',
        bluetooth: 'bluetooth-b',
        ac: 'snowflake'
    };
    return icons[feature] || 'check';
}

function getFeatureName(feature) {
    const names = {
        automatic: 'Automatic',
        manual: 'Manual',
        gps: 'GPS',
        bluetooth: 'Bluetooth',
        ac: 'A/C'
    };
    return names[feature] || feature;
}

function showCarDetails(carId) {
    const car = carResults.find(c => c.id === carId);
    if (!car) return;
    
    const days = Math.ceil((new Date(car.dropoffDate) - new Date(car.pickupDate)) / (1000 * 60 * 60 * 24));
    
    const detailsHTML = `
        <div class="car-details-full">
            <div class="car-header-full">
                <img src="${car.image}" alt="${car.name}" class="car-image-large">
                <div class="car-info-full">
                    <h2>${car.name}</h2>
                    <div class="car-company-full">${car.company}</div>
                    <div class="car-type-full">${car.type.charAt(0).toUpperCase() + car.type.slice(1)} Car</div>
                    <div class="rating-full">
                        <div class="stars">
                            ${'★'.repeat(Math.floor(car.rating))}${'☆'.repeat(5 - Math.floor(car.rating))}
                        </div>
                        <span class="rating-score">${car.rating}</span>
                        <span class="review-count">(${car.reviewCount} reviews)</span>
                    </div>
                </div>
            </div>
            
            <div class="car-content">
                <div class="rental-details">
                    <h3>Rental Details</h3>
                    <div class="rental-info-grid">
                        <div class="info-item">
                            <strong>Pick-up:</strong> ${car.pickup} - ${new Date(car.pickupDate).toDateString()}
                        </div>
                        <div class="info-item">
                            <strong>Drop-off:</strong> ${car.dropoff} - ${new Date(car.dropoffDate).toDateString()}
                        </div>
                        <div class="info-item">
                            <strong>Duration:</strong> ${days} day${days > 1 ? 's' : ''}
                        </div>
                        <div class="info-item">
                            <strong>Location:</strong> ${car.location.address}
                        </div>
                    </div>
                </div>
                
                <div class="car-specifications">
                    <h3>Vehicle Specifications</h3>
                    <div class="specs-grid">
                        <div class="spec-card">
                            <i class="fas fa-users"></i>
                            <div>
                                <strong>Passengers</strong>
                                <span>Up to ${car.passengers}</span>
                            </div>
                        </div>
                        <div class="spec-card">
                            <i class="fas fa-suitcase"></i>
                            <div>
                                <strong>Luggage</strong>
                                <span>${car.luggage} large bags</span>
                            </div>
                        </div>
                        <div class="spec-card">
                            <i class="fas fa-door-open"></i>
                            <div>
                                <strong>Doors</strong>
                                <span>${car.doors} doors</span>
                            </div>
                        </div>
                        <div class="spec-card">
                            <i class="fas fa-cog"></i>
                            <div>
                                <strong>Transmission</strong>
                                <span>${car.transmission}</span>
                            </div>
                        </div>
                        <div class="spec-card">
                            <i class="fas fa-gas-pump"></i>
                            <div>
                                <strong>Fuel</strong>
                                <span>${car.fuelType}</span>
                            </div>
                        </div>
                        <div class="spec-card">
                            <i class="fas fa-road"></i>
                            <div>
                                <strong>Mileage</strong>
                                <span>${car.mileage}</span>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div class="included-features">
                    <h3>Included Features</h3>
                    <div class="features-list">
                        ${car.features.map(feature => `
                            <div class="feature-item">
                                <i class="fas fa-${getFeatureIcon(feature)}"></i>
                                <span>${getFeatureName(feature)}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
                
                <div class="rental-policies">
                    <h3>Rental Policies</h3>
                    <div class="policies-grid">
                        <div class="policy-item">
                            <strong>Minimum Age:</strong> ${car.policies.minAge} years
                        </div>
                        <div class="policy-item">
                            <strong>Security Deposit:</strong> $${car.policies.deposit}
                        </div>
                        <div class="policy-item">
                            <strong>Fuel Policy:</strong> ${car.policies.fuelPolicy}
                        </div>
                        <div class="policy-item">
                            <strong>Cancellation:</strong> ${car.cancellation}
                        </div>
                    </div>
                </div>
                
                <div class="pricing-breakdown">
                    <h3>Price Breakdown</h3>
                    <div class="price-details">
                        <div class="price-row">
                            <span>Daily Rate:</span>
                            <span>$${car.dailyPrice}</span>
                        </div>
                        <div class="price-row">
                            <span>Number of Days:</span>
                            <span>${days}</span>
                        </div>
                        <div class="price-row">
                            <span>Subtotal:</span>
                            <span>$${car.totalPrice}</span>
                        </div>
                        <div class="price-row">
                            <span>Taxes & Fees:</span>
                            <span>$${Math.floor(car.totalPrice * 0.15)}</span>
                        </div>
                        <div class="price-row total">
                            <span><strong>Total:</strong></span>
                            <span><strong>$${car.totalPrice + Math.floor(car.totalPrice * 0.15)}</strong></span>
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="booking-section">
                <button class="btn-primary" onclick="selectCar('${car.id}')">Book This Car</button>
            </div>
        </div>
    `;
    
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.style.display = 'block';
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 900px; width: 95%; max-height: 90vh; overflow-y: auto;">
            <span class="close" onclick="this.parentElement.parentElement.remove()">&times;</span>
            ${detailsHTML}
        </div>
    `;
    
    document.body.appendChild(modal);
}

function selectCar(carId) {
    const car = carResults.find(c => c.id === carId);
    if (!car) return;
    
    if (!currentUser) {
        showLogin();
        return;
    }
    
    // Close any open modals
    document.querySelectorAll('.modal').forEach(modal => modal.remove());
    
    // Show booking form
    showCarBookingForm(car);
}

function showCarBookingForm(car) {
    const days = Math.ceil((new Date(car.dropoffDate) - new Date(car.pickupDate)) / (1000 * 60 * 60 * 24));
    const subtotal = car.totalPrice;
    const taxes = Math.floor(subtotal * 0.15);
    const total = subtotal + taxes;
    
    const bookingHTML = `
        <div class="car-booking-form">
            <h2>Complete Your Car Rental</h2>
            
            <div class="booking-summary">
                <h3>Rental Summary</h3>
                <div class="summary-item">
                    <strong>${car.name}</strong> (${car.company})
                </div>
                <div class="summary-item">
                    Pick-up: ${car.pickup} - ${new Date(car.pickupDate).toDateString()}
                </div>
                <div class="summary-item">
                    Drop-off: ${car.dropoff} - ${new Date(car.dropoffDate).toDateString()}
                </div>
                <div class="summary-item">
                    Duration: ${days} day${days > 1 ? 's' : ''}
                </div>
                <div class="summary-price">
                    <strong>Total: $${total}</strong>
                </div>
            </div>
            
            <form id="car-booking-form">
                <h3>Driver Information</h3>
                <div class="form-row">
                    <div class="form-group">
                        <label>First Name</label>
                        <input type="text" id="driver-first-name" value="${currentUser.name.split(' ')[0] || ''}" required>
                    </div>
                    <div class="form-group">
                        <label>Last Name</label>
                        <input type="text" id="driver-last-name" value="${currentUser.name.split(' ')[1] || ''}" required>
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>Email</label>
                        <input type="email" id="driver-email" value="${currentUser.email}" required>
                    </div>
                    <div class="form-group">
                        <label>Phone</label>
                        <input type="tel" id="driver-phone" required>
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>Date of Birth</label>
                        <input type="date" id="driver-dob" required>
                    </div>
                    <div class="form-group">
                        <label>Driver's License Number</label>
                        <input type="text" id="license-number" required>
                    </div>
                </div>
                
                <h3>Add-ons & Insurance</h3>
                <div class="addons">
                    <label class="addon-item">
                        <input type="checkbox" name="addon" value="gps">
                        <span>GPS Navigation (+$8/day)</span>
                    </label>
                    <label class="addon-item">
                        <input type="checkbox" name="addon" value="child-seat">
                        <span>Child Safety Seat (+$12/day)</span>
                    </label>
                    <label class="addon-item">
                        <input type="checkbox" name="addon" value="additional-driver">
                        <span>Additional Driver (+$15/day)</span>
                    </label>
                    <label class="addon-item">
                        <input type="checkbox" name="addon" value="full-insurance">
                        <span>Full Coverage Insurance (+$25/day)</span>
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
                        I agree to the <a href="#" onclick="showCarTerms()">rental terms</a> and confirm I meet the minimum age requirement (${car.policies.minAge} years)
                    </label>
                </div>
                
                <button type="submit" class="btn-primary booking-btn">
                    Complete Booking - $${total}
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
    modal.querySelector('#car-booking-form').addEventListener('submit', function(e) {
        e.preventDefault();
        processCarBooking(car, modal);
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

function processCarBooking(car, modal) {
    showNotification('Processing your car rental booking...', 'info');
    
    // Simulate payment processing
    setTimeout(() => {
        const booking = {
            id: 'CR' + Date.now(),
            type: 'car',
            car: car,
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
        showCarConfirmation(booking);
        
    }, 3000);
}

function showCarConfirmation(booking) {
    const days = Math.ceil((new Date(booking.car.dropoffDate) - new Date(booking.car.pickupDate)) / (1000 * 60 * 60 * 24));
    
    const confirmationHTML = `
        <div class="booking-confirmation">
            <div class="confirmation-header">
                <i class="fas fa-check-circle"></i>
                <h2>Booking Confirmed!</h2>
                <p>Your car rental has been successfully booked</p>
            </div>
            
            <div class="confirmation-details">
                <div class="confirmation-code">
                    <strong>Confirmation Code: ${booking.confirmationCode}</strong>
                </div>
                
                <div class="car-summary">
                    <h3>Rental Details</h3>
                    <p><strong>Vehicle:</strong> ${booking.car.name}</p>
                    <p><strong>Company:</strong> ${booking.car.company}</p>
                    <p><strong>Pick-up:</strong> ${booking.car.pickup} - ${new Date(booking.car.pickupDate).toDateString()}</p>
                    <p><strong>Drop-off:</strong> ${booking.car.dropoff} - ${new Date(booking.car.dropoffDate).toDateString()}</p>
                    <p><strong>Duration:</strong> ${days} day${days > 1 ? 's' : ''}</p>
                </div>
                
                <div class="next-steps">
                    <h3>What's Next?</h3>
                    <ul>
                        <li>Bring valid driver's license and credit card</li>
                        <li>Arrive 30 minutes before pickup time</li>
                        <li>Vehicle inspection will be done at pickup</li>
                        <li>Contact rental location for any changes</li>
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
        showNotification(`Car rental confirmed! Confirmation code: ${booking.confirmationCode}`, 'success');
    }, 1000);
}

function filterCars() {
    const priceMin = parseInt(document.getElementById('price-min').value);
    const priceMax = parseInt(document.getElementById('price-max').value);
    const companyFilter = document.getElementById('company-filter').value;
    
    // Get selected car types
    const selectedTypes = Array.from(document.querySelectorAll('.car-type-filter input:checked'))
        .map(cb => cb.value);
    
    // Get selected features
    const selectedFeatures = Array.from(document.querySelectorAll('.feature-filters input:checked'))
        .map(cb => cb.value);
    
    const filteredCars = carResults.filter(car => {
        // Price filter
        if (car.dailyPrice < priceMin || car.dailyPrice > priceMax) return false;
        
        // Company filter
        if (companyFilter && car.company.toLowerCase() !== companyFilter) return false;
        
        // Car type filter
        if (selectedTypes.length > 0 && !selectedTypes.includes(car.type)) return false;
        
        // Features filter
        if (selectedFeatures.length > 0) {
            const hasAllFeatures = selectedFeatures.every(feature => 
                car.features.includes(feature)
            );
            if (!hasAllFeatures) return false;
        }
        
        return true;
    });
    
    displayCarResults(filteredCars);
}

function sortCars() {
    const sortBy = document.getElementById('sort-cars').value;
    
    const sortedCars = [...carResults].sort((a, b) => {
        switch (sortBy) {
            case 'price-low':
                return a.dailyPrice - b.dailyPrice;
            case 'price-high':
                return b.dailyPrice - a.dailyPrice;
            case 'rating':
                return b.rating - a.rating;
            case 'recommended':
            default:
                return b.rating - a.rating;
        }
    });
    
    displayCarResults(sortedCars);
}

function loadSampleCars() {
    // Load some sample cars for demonstration
    carResults = generateDetailedCarResults('New York', 'New York', new Date(), new Date());
    displayCarResults(carResults);
}

function showCarTerms() {
    showNotification('Car rental terms and conditions would open here', 'info');
}

function generateConfirmationCode() {
    return Math.random().toString(36).substr(2, 6).toUpperCase();
}

console.log('Car rental system initialized!');
