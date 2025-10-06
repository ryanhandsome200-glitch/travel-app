// Flight-specific JavaScript functionality

let passengerCounts = {
    adults: 1,
    children: 0,
    infants: 0
};

let selectedClass = 'economy';
let flightResults = [];

// Initialize flight page
document.addEventListener('DOMContentLoaded', function() {
    initializeFlightPage();
    setupFlightEventListeners();
});

function initializeFlightPage() {
    // Check for search parameters from homepage
    const savedSearchParams = localStorage.getItem('flightSearchParams');
    
    if (savedSearchParams) {
        const params = JSON.parse(savedSearchParams);
        
        // Fill in the search form with saved parameters
        document.getElementById('flight-from').value = params.from || '';
        document.getElementById('flight-to').value = params.to || '';
        document.getElementById('flight-departure').value = params.departure || '';
        document.getElementById('flight-return').value = params.returnDate || '';
        
        // Update passenger display if needed
        if (params.passengers) {
            document.getElementById('passenger-display').textContent = params.passengers;
        }
        
        // Clear the saved parameters
        localStorage.removeItem('flightSearchParams');
        
        // Automatically search with the provided parameters
        setTimeout(() => {
            searchFlights();
        }, 500);
    } else {
        // Set default dates if no search parameters
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        const nextWeek = new Date(today);
        nextWeek.setDate(nextWeek.getDate() + 7);
        
        document.getElementById('flight-departure').value = tomorrow.toISOString().split('T')[0];
        document.getElementById('flight-return').value = nextWeek.toISOString().split('T')[0];
        
        // Load sample flight results
        loadSampleFlights();
    }
    
    // Setup autocomplete
    setupAutocomplete('flight-from', getCities);
    setupAutocomplete('flight-to', getCities);
}

function setupFlightEventListeners() {
    // Trip type change
    document.querySelectorAll('input[name="trip-type"]').forEach(radio => {
        radio.addEventListener('change', function() {
            const returnDateGroup = document.querySelector('.return-date');
            if (this.value === 'one-way') {
                returnDateGroup.style.display = 'none';
            } else {
                returnDateGroup.style.display = 'block';
            }
        });
    });
    
    // Price range sliders
    const priceMin = document.getElementById('price-min');
    const priceMax = document.getElementById('price-max');
    
    priceMin.addEventListener('input', function() {
        document.getElementById('price-min-display').textContent = this.value;
        filterFlights();
    });
    
    priceMax.addEventListener('input', function() {
        document.getElementById('price-max-display').textContent = this.value;
        filterFlights();
    });
    
    // Filter changes
    document.getElementById('airline-filter').addEventListener('change', filterFlights);
    document.getElementById('stops-filter').addEventListener('change', filterFlights);
    document.getElementById('time-filter').addEventListener('change', filterFlights);
    document.getElementById('sort-flights').addEventListener('change', sortFlights);
}

function swapCities() {
    const fromInput = document.getElementById('flight-from');
    const toInput = document.getElementById('flight-to');
    
    const temp = fromInput.value;
    fromInput.value = toInput.value;
    toInput.value = temp;
}

function showPassengerModal() {
    document.getElementById('passenger-modal').style.display = 'block';
}

function changePassengerCount(type, change) {
    const currentCount = passengerCounts[type];
    const newCount = Math.max(0, currentCount + change);
    
    // Validation rules
    if (type === 'adults' && newCount < 1) return;
    if (type === 'infants' && newCount > passengerCounts.adults) return;
    
    passengerCounts[type] = newCount;
    document.getElementById(`${type}-count`).textContent = newCount;
}

function updatePassengerDisplay() {
    const { adults, children, infants } = passengerCounts;
    const total = adults + children + infants;
    
    let displayText = '';
    if (adults > 0) displayText += `${adults} Adult${adults > 1 ? 's' : ''}`;
    if (children > 0) displayText += `${displayText ? ', ' : ''}${children} Child${children > 1 ? 'ren' : ''}`;
    if (infants > 0) displayText += `${displayText ? ', ' : ''}${infants} Infant${infants > 1 ? 's' : ''}`;
    
    // Get selected class
    selectedClass = document.querySelector('input[name="class"]:checked').value;
    displayText += ` (${selectedClass.charAt(0).toUpperCase() + selectedClass.slice(1)})`;
    
    document.getElementById('passenger-display').textContent = displayText;
    closeModal('passenger-modal');
}

function searchFlights() {
    const from = document.getElementById('flight-from').value;
    const to = document.getElementById('flight-to').value;
    const departure = document.getElementById('flight-departure').value;
    const tripType = document.querySelector('input[name="trip-type"]:checked').value;
    
    if (!from || !to || !departure) {
        showNotification('Please fill in all required fields', 'error');
        return;
    }
    
    showNotification('Searching for flights...', 'info');
    
    // Show loading state
    const resultsContainer = document.getElementById('flight-results-container');
    resultsContainer.innerHTML = '<div class="loading-state">Searching for the best flights...</div>';
    
    // Simulate API call
    setTimeout(() => {
        flightResults = generateDetailedFlightResults(from, to, departure, tripType);
        displayFlightResults(flightResults);
        showNotification(`Found ${flightResults.length} flights`, 'success');
    }, 2000);
}

function generateDetailedFlightResults(from, to, departure, tripType) {
    const airlines = [
        { name: 'American Airlines', code: 'AA', logo: '🇺🇸' },
        { name: 'Delta Air Lines', code: 'DL', logo: '🔺' },
        { name: 'United Airlines', code: 'UA', logo: '🌐' },
        { name: 'Southwest Airlines', code: 'WN', logo: '❤️' },
        { name: 'JetBlue Airways', code: 'B6', logo: '💙' }
    ];
    
    const results = [];
    
    for (let i = 0; i < 8; i++) {
        const airline = airlines[Math.floor(Math.random() * airlines.length)];
        const departureTime = new Date();
        departureTime.setHours(Math.floor(Math.random() * 24), Math.floor(Math.random() * 60));
        
        const duration = Math.floor(Math.random() * 8) + 2; // 2-10 hours
        const arrivalTime = new Date(departureTime);
        arrivalTime.setHours(arrivalTime.getHours() + duration);
        
        const stops = Math.floor(Math.random() * 3);
        const basePrice = Math.floor(Math.random() * 800) + 200;
        
        results.push({
            id: `flight-${i}`,
            airline: airline,
            flightNumber: `${airline.code}${Math.floor(Math.random() * 9000) + 1000}`,
            from: from,
            to: to,
            departureTime: departureTime,
            arrivalTime: arrivalTime,
            duration: `${Math.floor(duration)}h ${Math.floor((duration % 1) * 60)}m`,
            stops: stops,
            stopCities: stops > 0 ? ['Chicago', 'Denver', 'Atlanta'].slice(0, stops) : [],
            price: {
                economy: basePrice,
                premium: Math.floor(basePrice * 1.5),
                business: Math.floor(basePrice * 2.5),
                first: Math.floor(basePrice * 4)
            },
            rating: (Math.random() * 2 + 3).toFixed(1),
            aircraft: ['Boeing 737', 'Airbus A320', 'Boeing 777', 'Airbus A350'][Math.floor(Math.random() * 4)],
            amenities: ['WiFi', 'Power Outlets', 'Entertainment', 'Meals', 'Extra Legroom'].slice(0, Math.floor(Math.random() * 3) + 2),
            baggage: {
                carry: '1 carry-on included',
                checked: stops === 0 ? '1 checked bag included' : 'Checked bags extra'
            },
            refundable: Math.random() > 0.5,
            seatsLeft: Math.floor(Math.random() * 20) + 1
        });
    }
    
    return results.sort((a, b) => a.price[selectedClass] - b.price[selectedClass]);
}

function displayFlightResults(flights) {
    const container = document.getElementById('flight-results-container');
    
    if (flights.length === 0) {
        container.innerHTML = '<div class="no-results">No flights found. Try adjusting your search criteria.</div>';
        return;
    }
    
    container.innerHTML = flights.map(flight => `
        <div class="flight-card" data-price="${flight.price[selectedClass]}" data-stops="${flight.stops}" data-airline="${flight.airline.code.toLowerCase()}">
            <div class="flight-header">
                <div class="airline-info">
                    <span class="airline-logo">${flight.airline.logo}</span>
                    <div>
                        <div class="airline-name">${flight.airline.name}</div>
                        <div class="flight-number">${flight.flightNumber}</div>
                    </div>
                </div>
                <div class="flight-price">
                    <span class="price">$${flight.price[selectedClass]}</span>
                    <span class="price-per-person">per person</span>
                </div>
            </div>
            
            <div class="flight-details">
                <div class="flight-route">
                    <div class="departure">
                        <div class="time">${formatTime(flight.departureTime)}</div>
                        <div class="city">${flight.from}</div>
                    </div>
                    <div class="flight-path">
                        <div class="duration">${flight.duration}</div>
                        <div class="path-line">
                            <div class="line"></div>
                            ${flight.stops > 0 ? '<div class="stop-dot"></div>'.repeat(flight.stops) : ''}
                            <i class="fas fa-plane"></i>
                        </div>
                        <div class="stops">${flight.stops === 0 ? 'Direct' : `${flight.stops} stop${flight.stops > 1 ? 's' : ''}`}</div>
                    </div>
                    <div class="arrival">
                        <div class="time">${formatTime(flight.arrivalTime)}</div>
                        <div class="city">${flight.to}</div>
                    </div>
                </div>
                
                <div class="flight-info">
                    <div class="info-item">
                        <i class="fas fa-plane"></i>
                        <span>${flight.aircraft}</span>
                    </div>
                    <div class="info-item">
                        <i class="fas fa-star"></i>
                        <span>${flight.rating}/5</span>
                    </div>
                    <div class="info-item">
                        <i class="fas fa-suitcase"></i>
                        <span>${flight.baggage.carry}</span>
                    </div>
                    ${flight.refundable ? '<div class="info-item"><i class="fas fa-undo"></i><span>Refundable</span></div>' : ''}
                </div>
            </div>
            
            <div class="flight-actions">
                <button class="btn-secondary" onclick="showFlightDetails('${flight.id}')">View Details</button>
                <button class="btn-primary" onclick="selectFlight('${flight.id}')">
                    Select Flight
                    ${flight.seatsLeft <= 5 ? `<span class="seats-left">${flight.seatsLeft} seats left</span>` : ''}
                </button>
            </div>
        </div>
    `).join('');
}

function formatTime(date) {
    return date.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: false 
    });
}

function showFlightDetails(flightId) {
    const flight = flightResults.find(f => f.id === flightId);
    if (!flight) return;
    
    const detailsHTML = `
        <div class="flight-details-full">
            <h2>${flight.airline.name} ${flight.flightNumber}</h2>
            <div class="route-details">
                <div class="route-segment">
                    <h3>Outbound Flight</h3>
                    <div class="segment-info">
                        <div class="departure-info">
                            <h4>${flight.from}</h4>
                            <p>${formatTime(flight.departureTime)} - ${flight.departureTime.toDateString()}</p>
                        </div>
                        <div class="flight-path-detailed">
                            <div class="duration">${flight.duration}</div>
                            <div class="aircraft">${flight.aircraft}</div>
                            ${flight.stops > 0 ? `
                                <div class="stops-info">
                                    <h5>Stops:</h5>
                                    ${flight.stopCities.map(city => `<span class="stop-city">${city}</span>`).join(', ')}
                                </div>
                            ` : '<div class="direct">Direct Flight</div>'}
                        </div>
                        <div class="arrival-info">
                            <h4>${flight.to}</h4>
                            <p>${formatTime(flight.arrivalTime)} - ${flight.arrivalTime.toDateString()}</p>
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="amenities-section">
                <h3>Amenities</h3>
                <div class="amenities-list">
                    ${flight.amenities.map(amenity => `
                        <div class="amenity-item">
                            <i class="fas fa-check"></i>
                            <span>${amenity}</span>
                        </div>
                    `).join('')}
                </div>
            </div>
            
            <div class="baggage-section">
                <h3>Baggage Policy</h3>
                <div class="baggage-info">
                    <div class="baggage-item">
                        <i class="fas fa-suitcase"></i>
                        <div>
                            <strong>Carry-on:</strong>
                            <span>${flight.baggage.carry}</span>
                        </div>
                    </div>
                    <div class="baggage-item">
                        <i class="fas fa-luggage-cart"></i>
                        <div>
                            <strong>Checked:</strong>
                            <span>${flight.baggage.checked}</span>
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="pricing-section">
                <h3>Pricing by Class</h3>
                <div class="class-prices">
                    <div class="class-option ${selectedClass === 'economy' ? 'selected' : ''}" onclick="selectFlightClass('economy', '${flight.id}')">
                        <div class="class-name">Economy</div>
                        <div class="class-price">$${flight.price.economy}</div>
                    </div>
                    <div class="class-option ${selectedClass === 'premium' ? 'selected' : ''}" onclick="selectFlightClass('premium', '${flight.id}')">
                        <div class="class-name">Premium Economy</div>
                        <div class="class-price">$${flight.price.premium}</div>
                    </div>
                    <div class="class-option ${selectedClass === 'business' ? 'selected' : ''}" onclick="selectFlightClass('business', '${flight.id}')">
                        <div class="class-name">Business</div>
                        <div class="class-price">$${flight.price.business}</div>
                    </div>
                    <div class="class-option ${selectedClass === 'first' ? 'selected' : ''}" onclick="selectFlightClass('first', '${flight.id}')">
                        <div class="class-name">First Class</div>
                        <div class="class-price">$${flight.price.first}</div>
                    </div>
                </div>
            </div>
            
            <div class="booking-actions">
                <button class="btn-primary" onclick="selectFlight('${flight.id}')">Book This Flight</button>
                <button class="btn-secondary" onclick="addToWishlist('${flight.id}')">Add to Wishlist</button>
            </div>
        </div>
    `;
    
    document.getElementById('flight-details-content').innerHTML = detailsHTML;
    document.getElementById('flight-details-modal').style.display = 'block';
}

function selectFlightClass(className, flightId) {
    selectedClass = className;
    
    // Update class selection in modal
    document.querySelectorAll('.class-option').forEach(option => {
        option.classList.remove('selected');
    });
    event.target.closest('.class-option').classList.add('selected');
    
    // Update main results display
    displayFlightResults(flightResults);
}

function selectFlight(flightId) {
    const flight = flightResults.find(f => f.id === flightId);
    if (!flight) return;
    
    // Check if user is logged in
    if (!currentUser) {
        showLogin();
        return;
    }
    
    // Close any open modals
    closeModal('flight-details-modal');
    
    // Show booking form
    showFlightBookingForm(flight);
}

function showFlightBookingForm(flight) {
    const totalPrice = flight.price[selectedClass] * (passengerCounts.adults + passengerCounts.children + passengerCounts.infants * 0.1);
    
    const bookingHTML = `
        <div class="flight-booking-form">
            <h2>Complete Your Flight Booking</h2>
            
            <div class="booking-summary">
                <h3>Flight Summary</h3>
                <div class="summary-item">
                    <strong>${flight.airline.name} ${flight.flightNumber}</strong>
                </div>
                <div class="summary-item">
                    ${flight.from} → ${flight.to}
                </div>
                <div class="summary-item">
                    ${formatTime(flight.departureTime)} - ${formatTime(flight.arrivalTime)}
                </div>
                <div class="summary-item">
                    ${passengerCounts.adults + passengerCounts.children + passengerCounts.infants} passenger(s), ${selectedClass}
                </div>
                <div class="summary-price">
                    <strong>Total: $${totalPrice.toFixed(2)}</strong>
                </div>
            </div>
            
            <form id="flight-booking-form">
                <h3>Passenger Information</h3>
                ${generatePassengerForms()}
                
                <h3>Contact Information</h3>
                <div class="form-row">
                    <div class="form-group">
                        <label>Email</label>
                        <input type="email" id="contact-email" value="${currentUser.email}" required>
                    </div>
                    <div class="form-group">
                        <label>Phone</label>
                        <input type="tel" id="contact-phone" required>
                    </div>
                </div>
                
                <h3>Seat Selection</h3>
                <div class="seat-selection">
                    <button type="button" class="btn-secondary" onclick="showSeatMap('${flight.id}')">
                        Select Seats
                    </button>
                    <span class="seat-info">Choose your preferred seats (optional)</span>
                </div>
                
                <h3>Add-ons</h3>
                <div class="addons">
                    <label class="addon-item">
                        <input type="checkbox" name="addon" value="priority-boarding">
                        <span>Priority Boarding (+$25)</span>
                    </label>
                    <label class="addon-item">
                        <input type="checkbox" name="addon" value="extra-baggage">
                        <span>Extra Baggage (+$50)</span>
                    </label>
                    <label class="addon-item">
                        <input type="checkbox" name="addon" value="travel-insurance">
                        <span>Travel Insurance (+$35)</span>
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
                    <label class="payment-method">
                        <input type="radio" name="payment-method" value="apple-pay">
                        <span>Apple Pay</span>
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
                        I agree to the <a href="#" onclick="showTerms()">Terms and Conditions</a>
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
        <div class="modal-content" style="max-width: 800px; width: 95%; max-height: 90vh; overflow-y: auto;">
            <span class="close" onclick="this.parentElement.parentElement.remove()">&times;</span>
            ${bookingHTML}
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Handle form submission
    modal.querySelector('#flight-booking-form').addEventListener('submit', function(e) {
        e.preventDefault();
        processFlightBooking(flight, modal);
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

function generatePassengerForms() {
    let formsHTML = '';
    let passengerIndex = 1;
    
    // Adult passengers
    for (let i = 0; i < passengerCounts.adults; i++) {
        formsHTML += `
            <div class="passenger-form">
                <h4>Adult ${i + 1}</h4>
                <div class="form-row">
                    <div class="form-group">
                        <label>First Name</label>
                        <input type="text" name="passenger-${passengerIndex}-first" required>
                    </div>
                    <div class="form-group">
                        <label>Last Name</label>
                        <input type="text" name="passenger-${passengerIndex}-last" required>
                    </div>
                    <div class="form-group">
                        <label>Date of Birth</label>
                        <input type="date" name="passenger-${passengerIndex}-dob" required>
                    </div>
                </div>
            </div>
        `;
        passengerIndex++;
    }
    
    // Child passengers
    for (let i = 0; i < passengerCounts.children; i++) {
        formsHTML += `
            <div class="passenger-form">
                <h4>Child ${i + 1}</h4>
                <div class="form-row">
                    <div class="form-group">
                        <label>First Name</label>
                        <input type="text" name="passenger-${passengerIndex}-first" required>
                    </div>
                    <div class="form-group">
                        <label>Last Name</label>
                        <input type="text" name="passenger-${passengerIndex}-last" required>
                    </div>
                    <div class="form-group">
                        <label>Date of Birth</label>
                        <input type="date" name="passenger-${passengerIndex}-dob" required>
                    </div>
                </div>
            </div>
        `;
        passengerIndex++;
    }
    
    // Infant passengers
    for (let i = 0; i < passengerCounts.infants; i++) {
        formsHTML += `
            <div class="passenger-form">
                <h4>Infant ${i + 1}</h4>
                <div class="form-row">
                    <div class="form-group">
                        <label>First Name</label>
                        <input type="text" name="passenger-${passengerIndex}-first" required>
                    </div>
                    <div class="form-group">
                        <label>Last Name</label>
                        <input type="text" name="passenger-${passengerIndex}-last" required>
                    </div>
                    <div class="form-group">
                        <label>Date of Birth</label>
                        <input type="date" name="passenger-${passengerIndex}-dob" required>
                    </div>
                </div>
            </div>
        `;
        passengerIndex++;
    }
    
    return formsHTML;
}

function processFlightBooking(flight, modal) {
    showNotification('Processing your flight booking...', 'info');
    
    // Simulate payment processing
    setTimeout(() => {
        const booking = {
            id: 'FL' + Date.now(),
            type: 'flight',
            flight: flight,
            passengers: passengerCounts,
            class: selectedClass,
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
        showFlightConfirmation(booking);
        
    }, 3000);
}

function generateConfirmationCode() {
    return Math.random().toString(36).substr(2, 6).toUpperCase();
}

function showFlightConfirmation(booking) {
    const confirmationHTML = `
        <div class="booking-confirmation">
            <div class="confirmation-header">
                <i class="fas fa-check-circle"></i>
                <h2>Booking Confirmed!</h2>
                <p>Your flight has been successfully booked</p>
            </div>
            
            <div class="confirmation-details">
                <div class="confirmation-code">
                    <strong>Confirmation Code: ${booking.confirmationCode}</strong>
                </div>
                
                <div class="flight-summary">
                    <h3>Flight Details</h3>
                    <p><strong>Flight:</strong> ${booking.flight.airline.name} ${booking.flight.flightNumber}</p>
                    <p><strong>Route:</strong> ${booking.flight.from} → ${booking.flight.to}</p>
                    <p><strong>Date:</strong> ${booking.flight.departureTime.toDateString()}</p>
                    <p><strong>Time:</strong> ${formatTime(booking.flight.departureTime)} - ${formatTime(booking.flight.arrivalTime)}</p>
                    <p><strong>Class:</strong> ${booking.class}</p>
                </div>
                
                <div class="next-steps">
                    <h3>What's Next?</h3>
                    <ul>
                        <li>Check-in online 24 hours before departure</li>
                        <li>Arrive at airport 2 hours early for domestic flights</li>
                        <li>Bring valid ID and confirmation code</li>
                        <li>Download our mobile app for updates</li>
                    </ul>
                </div>
            </div>
            
            <div class="confirmation-actions">
                <button class="btn-primary" onclick="downloadTicket('${booking.id}')">Download Ticket</button>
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
        showNotification(`Flight booking confirmed! Confirmation code: ${booking.confirmationCode}`, 'success');
    }, 1000);
}

function filterFlights() {
    const priceMin = parseInt(document.getElementById('price-min').value);
    const priceMax = parseInt(document.getElementById('price-max').value);
    const airlineFilter = document.getElementById('airline-filter').value;
    const stopsFilter = document.getElementById('stops-filter').value;
    const timeFilter = document.getElementById('time-filter').value;
    
    const filteredFlights = flightResults.filter(flight => {
        const price = flight.price[selectedClass];
        const airline = flight.airline.code.toLowerCase();
        const stops = flight.stops;
        const departureHour = flight.departureTime.getHours();
        
        // Price filter
        if (price < priceMin || price > priceMax) return false;
        
        // Airline filter
        if (airlineFilter && airline !== airlineFilter) return false;
        
        // Stops filter
        if (stopsFilter && stops.toString() !== stopsFilter) return false;
        
        // Time filter
        if (timeFilter) {
            if (timeFilter === 'morning' && (departureHour < 6 || departureHour >= 12)) return false;
            if (timeFilter === 'afternoon' && (departureHour < 12 || departureHour >= 18)) return false;
            if (timeFilter === 'evening' && (departureHour < 18 || departureHour >= 24)) return false;
        }
        
        return true;
    });
    
    displayFlightResults(filteredFlights);
}

function sortFlights() {
    const sortBy = document.getElementById('sort-flights').value;
    
    const sortedFlights = [...flightResults].sort((a, b) => {
        switch (sortBy) {
            case 'price':
                return a.price[selectedClass] - b.price[selectedClass];
            case 'duration':
                return parseFloat(a.duration) - parseFloat(b.duration);
            case 'departure':
                return a.departureTime - b.departureTime;
            case 'rating':
                return parseFloat(b.rating) - parseFloat(a.rating);
            default:
                return 0;
        }
    });
    
    displayFlightResults(sortedFlights);
}

function loadSampleFlights() {
    // Load some sample flights for demonstration
    flightResults = generateDetailedFlightResults('New York', 'Los Angeles', new Date(), 'round-trip');
    displayFlightResults(flightResults);
}

function addToWishlist(flightId) {
    if (!currentUser) {
        showLogin();
        return;
    }
    
    showNotification('Flight added to wishlist!', 'success');
}

function downloadTicket(bookingId) {
    showNotification('Ticket download started...', 'info');
    // In a real app, this would generate and download a PDF ticket
}

function addToCalendar(bookingId) {
    showNotification('Event added to calendar!', 'success');
    // In a real app, this would create a calendar event
}

function shareBooking(bookingId) {
    if (navigator.share) {
        navigator.share({
            title: 'My Flight Booking',
            text: 'Check out my upcoming flight!',
            url: window.location.href
        });
    } else {
        showNotification('Booking link copied to clipboard!', 'success');
    }
}

function showSeatMap(flightId) {
    showNotification('Seat map will open in a new window', 'info');
    // In a real app, this would show an interactive seat map
}

function showTerms() {
    showNotification('Terms and conditions would open here', 'info');
}

console.log('Flight booking system initialized!');
