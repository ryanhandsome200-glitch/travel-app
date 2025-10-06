// Insurance-specific JavaScript functionality

let selectedPlan = null;

// Initialize insurance page
document.addEventListener('DOMContentLoaded', function() {
    initializeInsurancePage();
    setupInsuranceEventListeners();
});

function initializeInsurancePage() {
    // Setup coverage tabs
    setupCoverageTabs();
}

function setupInsuranceEventListeners() {
    // Coverage tab switching
    document.querySelectorAll('.coverage-tab').forEach(tab => {
        tab.addEventListener('click', function() {
            switchCoverageTab(this.dataset.tab);
        });
    });
}

function setupCoverageTabs() {
    // Initial tab setup is already done in HTML
}

function switchCoverageTab(tabName) {
    // Update tab buttons
    document.querySelectorAll('.coverage-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
    
    // Update content panels
    document.querySelectorAll('.coverage-panel').forEach(panel => {
        panel.classList.remove('active');
    });
    document.getElementById(tabName).classList.add('active');
}

function selectInsurancePlan(planType) {
    selectedPlan = planType;
    
    if (!currentUser) {
        showLogin();
        return;
    }
    
    showInsuranceForm(planType);
}

function showInsuranceForm(planType) {
    const plans = {
        basic: {
            name: 'Basic Coverage',
            price: 29,
            features: [
                'Trip Cancellation up to $5,000',
                'Medical Emergency up to $50,000',
                'Lost Baggage up to $1,000',
                'Trip Delay Coverage',
                '24/7 Emergency Assistance'
            ]
        },
        premium: {
            name: 'Premium Coverage',
            price: 59,
            features: [
                'Trip Cancellation up to $10,000',
                'Medical Emergency up to $100,000',
                'Adventure Sports Coverage',
                'Rental Car Coverage',
                'Trip Interruption Coverage',
                'Pre-existing Medical Conditions'
            ]
        },
        comprehensive: {
            name: 'Comprehensive Coverage',
            price: 99,
            features: [
                'Cancel for Any Reason (75% refund)',
                'Medical Emergency up to $250,000',
                'Business Equipment Coverage',
                'Identity Theft Protection',
                'Concierge Services',
                'Pet Coverage'
            ]
        }
    };
    
    const plan = plans[planType];
    
    const formHTML = `
        <div class="insurance-form">
            <h2>Purchase ${plan.name}</h2>
            
            <div class="plan-summary">
                <h3>Plan Summary</h3>
                <div class="summary-item">
                    <strong>${plan.name}</strong>
                </div>
                <div class="summary-features">
                    ${plan.features.slice(0, 3).map(feature => `
                        <div class="feature-item">
                            <i class="fas fa-check"></i>
                            <span>${feature}</span>
                        </div>
                    `).join('')}
                    ${plan.features.length > 3 ? `<div class="more-features">+${plan.features.length - 3} more features</div>` : ''}
                </div>
                <div class="summary-price">
                    <strong>Total: $${plan.price}</strong>
                </div>
            </div>
            
            <form id="insurance-purchase-form">
                <h3>Trip Information</h3>
                <div class="form-row">
                    <div class="form-group">
                        <label>Trip Destination</label>
                        <input type="text" id="trip-destination" placeholder="Where are you traveling?" required>
                    </div>
                    <div class="form-group">
                        <label>Trip Cost</label>
                        <input type="number" id="trip-cost" placeholder="Total trip cost ($)" required>
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>Departure Date</label>
                        <input type="date" id="departure-date" required>
                    </div>
                    <div class="form-group">
                        <label>Return Date</label>
                        <input type="date" id="return-date" required>
                    </div>
                </div>
                <div class="form-group">
                    <label>Number of Travelers</label>
                    <select id="traveler-count" required>
                        <option value="1">1 Traveler</option>
                        <option value="2">2 Travelers</option>
                        <option value="3">3 Travelers</option>
                        <option value="4">4 Travelers</option>
                        <option value="5">5+ Travelers</option>
                    </select>
                </div>
                
                <h3>Primary Traveler Information</h3>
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
                        <label>Date of Birth</label>
                        <input type="date" id="traveler-dob" required>
                    </div>
                    <div class="form-group">
                        <label>Email</label>
                        <input type="email" id="traveler-email" value="${currentUser.email}" required>
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>Phone</label>
                        <input type="tel" id="traveler-phone" required>
                    </div>
                    <div class="form-group">
                        <label>Address</label>
                        <input type="text" id="traveler-address" required>
                    </div>
                </div>
                
                <h3>Medical Information</h3>
                <div class="form-group">
                    <label>
                        <input type="checkbox" id="pre-existing-conditions">
                        I have pre-existing medical conditions that I want covered
                    </label>
                </div>
                <div class="form-group">
                    <label>Emergency Contact Name</label>
                    <input type="text" id="emergency-contact-name" required>
                </div>
                <div class="form-group">
                    <label>Emergency Contact Phone</label>
                    <input type="tel" id="emergency-contact-phone" required>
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
                
                <div class="terms-section">
                    <label>
                        <input type="checkbox" required>
                        I agree to the <a href="#" onclick="showInsuranceTerms()">terms and conditions</a> and <a href="#" onclick="showPolicyDetails()">policy details</a>
                    </label>
                </div>
                
                <button type="submit" class="btn-primary purchase-btn">
                    Purchase Insurance - $${plan.price}
                </button>
            </form>
        </div>
    `;
    
    document.getElementById('insurance-form-content').innerHTML = formHTML;
    document.getElementById('insurance-form-modal').style.display = 'block';
    
    // Handle form submission
    document.getElementById('insurance-purchase-form').addEventListener('submit', function(e) {
        e.preventDefault();
        processInsurancePurchase(plan);
    });
    
    // Handle payment method changes
    document.querySelectorAll('input[name="payment-method"]').forEach(radio => {
        radio.addEventListener('change', function() {
            const cardDetails = document.querySelector('.card-details');
            if (this.value === 'card') {
                cardDetails.style.display = 'block';
            } else {
                cardDetails.style.display = 'none';
            }
        });
    });
}

function processInsurancePurchase(plan) {
    showNotification('Processing your insurance purchase...', 'info');
    
    // Simulate payment processing
    setTimeout(() => {
        const purchase = {
            id: 'INS' + Date.now(),
            type: 'insurance',
            plan: plan,
            destination: document.getElementById('trip-destination').value,
            tripCost: document.getElementById('trip-cost').value,
            departureDate: document.getElementById('departure-date').value,
            returnDate: document.getElementById('return-date').value,
            travelers: document.getElementById('traveler-count').value,
            userId: currentUser.id,
            status: 'active',
            purchaseDate: new Date().toISOString(),
            policyNumber: generatePolicyNumber()
        };
        
        // Save purchase
        let insurancePolicies = JSON.parse(localStorage.getItem('insurancePolicies') || '[]');
        insurancePolicies.push(purchase);
        localStorage.setItem('insurancePolicies', JSON.stringify(insurancePolicies));
        
        closeModal('insurance-form-modal');
        showInsuranceConfirmation(purchase);
        
    }, 3000);
}

function showInsuranceConfirmation(purchase) {
    const confirmationHTML = `
        <div class="insurance-confirmation">
            <div class="confirmation-header">
                <i class="fas fa-shield-check"></i>
                <h2>Insurance Purchased!</h2>
                <p>Your travel insurance is now active</p>
            </div>
            
            <div class="confirmation-details">
                <div class="policy-number">
                    <strong>Policy Number: ${purchase.policyNumber}</strong>
                </div>
                
                <div class="insurance-summary">
                    <h3>Policy Details</h3>
                    <p><strong>Plan:</strong> ${purchase.plan.name}</p>
                    <p><strong>Destination:</strong> ${purchase.destination}</p>
                    <p><strong>Coverage Period:</strong> ${new Date(purchase.departureDate).toDateString()} - ${new Date(purchase.returnDate).toDateString()}</p>
                    <p><strong>Travelers:</strong> ${purchase.travelers} person(s)</p>
                    <p><strong>Trip Cost Covered:</strong> $${purchase.tripCost}</p>
                </div>
                
                <div class="important-info">
                    <h3>Important Information</h3>
                    <ul>
                        <li>Keep your policy number handy during travel</li>
                        <li>Emergency assistance: +1-800-TRAVEL-HELP</li>
                        <li>Coverage begins on your departure date</li>
                        <li>Download our mobile app for easy claims</li>
                    </ul>
                </div>
            </div>
            
            <div class="confirmation-actions">
                <button class="btn-primary" onclick="downloadPolicy('${purchase.id}')">Download Policy</button>
                <button class="btn-secondary" onclick="emailPolicy('${purchase.id}')">Email Policy</button>
                <button class="btn-secondary" onclick="addToWallet('${purchase.id}')">Add to Wallet</button>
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
        showNotification(`Insurance policy ${purchase.policyNumber} is now active!`, 'success');
    }, 1000);
}

function generatePolicyNumber() {
    return 'LT' + Date.now().toString().slice(-8);
}

function downloadPolicy(purchaseId) {
    showNotification('Policy document download started...', 'info');
    // In a real app, this would generate and download a PDF policy
}

function emailPolicy(purchaseId) {
    showNotification('Policy document sent to your email!', 'success');
}

function addToWallet(purchaseId) {
    showNotification('Policy added to your digital wallet!', 'success');
}

function showInsuranceTerms() {
    showNotification('Insurance terms and conditions would open here', 'info');
}

function showPolicyDetails() {
    showNotification('Detailed policy information would open here', 'info');
}

console.log('Insurance system initialized!');
