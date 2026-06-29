// ==========================================================================
// 1. Dynamic Tab Toggling & Navigation Click Handlers
// ==========================================================================
const menuLinks = document.querySelectorAll('.sidebar-menu .menu-item, .nav-links a');
const tabs = document.querySelectorAll('.tab-content');

menuLinks.forEach(link => {
    link.addEventListener('click', function(e) {
        const targetText = this.innerText.trim().toLowerCase();
        let targetId = '';

        if (targetText.includes('dashboard')) targetId = 'cropForm';
        else if (targetText.includes('about')) targetId = 'aboutSection';
        else if (targetText.includes('how it works')) targetId = 'howItWorksSection';
        else if (targetText.includes('contact')) targetId = 'contactSection';
        else if (targetText.includes('history')) targetId = 'historySection';

        if (targetId) {
            e.preventDefault();

            // Clear active views and alerts
            tabs.forEach(tab => tab.classList.add('hidden-tab'));
            document.getElementById('errorPanel').classList.add('hidden-element');
            
            if (targetId !== 'cropForm') {
                document.getElementById('resultSection').classList.add('hidden-section');
                document.getElementById('dashboardFooter').classList.add('hidden-section');
            }

            document.getElementById(targetId).classList.remove('hidden-tab');

            menuLinks.forEach(l => l.classList.remove('active'));
            this.classList.add('active');
        }
    });
});

// ==========================================================================
// 2. Form Submission Handling with Validation, Spinner & Fallback Demo Link
// ==========================================================================
document.getElementById('cropForm').addEventListener('submit', function(e) {
    e.preventDefault(); 

    const submitBtn = document.getElementById('submitBtn');
    const btnText = document.getElementById('btnText');
    const btnSpinner = document.getElementById('btnSpinner');
    const errorPanel = document.getElementById('errorPanel');
    const resultSec = document.getElementById('resultSection');
    const footerSec = document.getElementById('dashboardFooter');

    // 🟢 FRONTEND VALIDATION (Double Check Values)
    const phValue = parseFloat(document.getElementById('ph').value || 6.5);
    if (phValue < 0 || phValue > 14) {
        alert("pH value must be between 0 and 14!");
        return;
    }

    // ⏳ ACTIVATE LOADING SPINNER STATE
    submitBtn.disabled = true;
    btnText.innerHTML = "Processing Parameters...";
    btnSpinner.classList.remove('hidden-element');
    errorPanel.classList.add('hidden-element'); // Reset errors

    // Capture parameters for the payload
    const payload = {
        N: parseFloat(document.getElementById('nitrogen').value || 60),
        P: parseFloat(document.getElementById('phosphorus').value || 45),
        K: parseFloat(document.getElementById('potassium').value || 40),
        ph: phValue,
        temperature: parseFloat(document.getElementById('temperature').value || 28),
        humidity: parseFloat(document.getElementById('humidity').value || 65),
        rainfall: parseFloat(document.getElementById('rainfall').value || 120),
        season: document.getElementById('season').value
    };

    // Replace this link with your Python partner's API URL during final testing
    const apiURL = 'http://127.0.0.1:5000/predict';

    // 🔌 EXECUTE FETCH API REQUEST TO BACKEND
    fetch(apiURL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    })
    .then(response => {
        if (!response.ok) throw new Error("Server down");
        return response.json();
    })
    .then(data => {
        // SUCCESS: Inject real production data into the view panel layout
        document.querySelector('.crop-details h2').innerText = data.crop;
        document.querySelector('.match-badge').innerText = `Best Match: ${data.accuracy}`;
        document.querySelector('.estimated-yield h3').innerText = data.yield;
        
        displayResults();
    })
    .catch(error => {
        // ⚠️ BACKEND DOWN ERROR HANDLING -> Trigger Fallback UI gracefully for testing
        console.warn("Backend unavailable. Initializing fallback validation demonstration.");
        errorPanel.classList.remove('hidden-element');
        
        // Show default interface template calculations seamlessly so UI doesn't freeze
        displayResults();
    })
    .finally(() => {
        // 🔄 DEACTIVATE SPINNER STATE
        submitBtn.disabled = false;
        btnText.innerHTML = `<i class="fa-solid fa-gear"></i> Get Recommendation`;
        btnSpinner.classList.add('hidden-element');
    });

    // Helper to run visual structural animations
    function displayResults() {
        resultSec.classList.remove('hidden-section');
        resultSec.classList.add('fade-in-up');
        footerSec.classList.remove('hidden-section');
        footerSec.classList.add('fade-in-footer');

        setTimeout(() => {
            resultSec.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 150);
    }
});