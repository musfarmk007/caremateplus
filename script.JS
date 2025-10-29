// Main JavaScript for CareMate+ functionality

// DOM Content Loaded
document.addEventListener('DOMContentLoaded', function() {
    console.log('CareMate+ initializing...');
    
    // Initialize all components
    initNavigation();
    initMoodTracker();
    initBreathingExercise();
    initQuoteGenerator();
    initActivityTracker();
    initNutritionTips();
    initProgressChart();
    initProfileForm();
    initMindBotToggle();
    initWorkoutButtons();
    
    // Load saved data
    loadSavedData();
    updateStats();
    
    console.log('CareMate+ initialized successfully!');
});

// Navigation
function initNavigation() {
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    
    if (hamburger) {
        hamburger.addEventListener('click', function() {
            hamburger.classList.toggle('active');
            navMenu.classList.toggle('active');
        });
    }
    
    // Close mobile menu when clicking on a link
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', function() {
            if (hamburger) hamburger.classList.remove('active');
            if (navMenu) navMenu.classList.remove('active');
        });
    });
}

// MindBot Toggle - Fixed for all pages
function initMindBotToggle() {
    const mindbotToggle = document.getElementById('mindbot-toggle');
    const mindbotFloat = document.getElementById('mindbot-float');
    const mindbotClose = document.getElementById('mindbot-close');
    const mindbotPopup = document.getElementById('mindbot-popup');
    
    function toggleMindBot() {
        if (mindbotPopup) {
            mindbotPopup.classList.toggle('active');
            console.log('MindBot toggled:', mindbotPopup.classList.contains('active'));
            
            // Focus input when opening
            if (mindbotPopup.classList.contains('active')) {
                setTimeout(() => {
                    const inputField = document.getElementById('mindbot-input');
                    if (inputField) {
                        inputField.focus();
                        // Scroll to bottom of messages
                        const messagesContainer = document.getElementById('mindbot-messages');
                        if (messagesContainer) {
                            messagesContainer.scrollTop = messagesContainer.scrollHeight;
                        }
                    }
                }, 100);
            }
        }
    }
    
    // Add event listeners if elements exist
    if (mindbotToggle) {
        mindbotToggle.addEventListener('click', toggleMindBot);
        console.log('MindBot toggle button event bound');
    }
    
    if (mindbotFloat) {
        mindbotFloat.addEventListener('click', toggleMindBot);
        console.log('MindBot floating button event bound');
    }
    
    if (mindbotClose) {
        mindbotClose.addEventListener('click', toggleMindBot);
        console.log('MindBot close button event bound');
    }
    
    // Close MindBot when clicking outside
    document.addEventListener('click', function(e) {
        if (mindbotPopup && mindbotPopup.classList.contains('active')) {
            const isMindBotButton = 
                (mindbotToggle && (e.target === mindbotToggle || mindbotToggle.contains(e.target))) ||
                (mindbotFloat && (e.target === mindbotFloat || mindbotFloat.contains(e.target)));
            
            const isMindBotPopup = mindbotPopup.contains(e.target);
            
            if (!isMindBotPopup && !isMindBotButton) {
                mindbotPopup.classList.remove('active');
            }
        }
    });
    
    // Close MindBot with Escape key
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && mindbotPopup && mindbotPopup.classList.contains('active')) {
            mindbotPopup.classList.remove('active');
        }
    });
    
    console.log('MindBot toggle system initialized');
}

// Mood Tracker
function initMoodTracker() {
    const moodOptions = document.querySelectorAll('.mood-option');
    
    moodOptions.forEach(option => {
        option.addEventListener('click', function() {
            const mood = this.getAttribute('data-mood');
            saveMood(mood);
        });
    });
    
    // Load mood history
    loadMoodHistory();
}

function saveMood(mood) {
    // Get existing moods or initialize empty array
    let moods = JSON.parse(localStorage.getItem('caremate_moods')) || [];
    
    // Add new mood with timestamp
    const today = new Date().toDateString();
    const existingIndex = moods.findIndex(entry => 
        new Date(entry.date).toDateString() === today
    );
    
    const moodEntry = {
        mood: mood,
        date: new Date().toISOString(),
        timestamp: Date.now()
    };
    
    if (existingIndex !== -1) {
        // Update existing entry for today
        moods[existingIndex] = moodEntry;
    } else {
        // Add new entry
        moods.push(moodEntry);
    }
    
    // Keep only last 30 entries
    if (moods.length > 30) {
        moods = moods.slice(-30);
    }
    
    // Save to localStorage
    localStorage.setItem('caremate_moods', JSON.stringify(moods));
    
    // Update display
    updateMoodDisplay(mood);
    loadMoodHistory();
    updateStats();
    
    // Show confirmation
    showNotification(`Mood saved: ${mood.charAt(0).toUpperCase() + mood.slice(1)}`, 'success');
}

function updateMoodDisplay(mood) {
    // Highlight selected mood
    const moodOptions = document.querySelectorAll('.mood-option');
    moodOptions.forEach(option => {
        option.classList.remove('selected');
        if (option.getAttribute('data-mood') === mood) {
            option.classList.add('selected');
        }
    });
}

function loadMoodHistory() {
    const moods = JSON.parse(localStorage.getItem('caremate_moods')) || [];
    const historyContainer = document.getElementById('mood-history-container');
    
    if (!historyContainer) return;
    
    if (moods.length === 0) {
        historyContainer.innerHTML = '<p class="no-data">No mood data yet. Track your first mood!</p>';
        return;
    }
    
    // Get last 5 moods
    const recentMoods = moods.slice(-5).reverse();
    
    let html = '';
    recentMoods.forEach(entry => {
        const date = new Date(entry.date);
        const formattedDate = date.toLocaleDateString('en-US', { 
            month: 'short', 
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
        
        html += `
            <div class="mood-history-item">
                <span class="mood-history-date">${formattedDate}</span>
                <span class="mood-history-mood">${entry.mood.charAt(0).toUpperCase() + entry.mood.slice(1)}</span>
            </div>
        `;
    });
    
    historyContainer.innerHTML = html;
}

// Breathing Exercise
function initBreathingExercise() {
    const startBtn = document.getElementById('start-breathing');
    const stopBtn = document.getElementById('stop-breathing');
    const circle = document.getElementById('breathing-circle');
    const text = document.getElementById('breathing-text');
    
    let breathingInterval;
    let isBreathing = false;
    
    if (startBtn) {
        startBtn.addEventListener('click', function() {
            startBreathing();
            startBtn.disabled = true;
            stopBtn.disabled = false;
        });
    }
    
    if (stopBtn) {
        stopBtn.addEventListener('click', function() {
            stopBreathing();
            startBtn.disabled = false;
            stopBtn.disabled = true;
        });
    }
    
    function startBreathing() {
        if (isBreathing) return;
        
        isBreathing = true;
        let cycleCount = 0;
        const maxCycles = 5; // Stop after 5 cycles
        
        function breathingCycle() {
            if (!isBreathing || cycleCount >= maxCycles) {
                stopBreathing();
                return;
            }
            
            // Inhale (4 seconds)
            text.textContent = 'Breathe In';
            circle.classList.add('breathing-in');
            circle.classList.remove('breathing-hold', 'breathing-out');
            
            setTimeout(() => {
                if (!isBreathing) return;
                
                // Hold (7 seconds)
                text.textContent = 'Hold';
                circle.classList.remove('breathing-in');
                circle.classList.add('breathing-hold');
                
                setTimeout(() => {
                    if (!isBreathing) return;
                    
                    // Exhale (8 seconds)
                    text.textContent = 'Breathe Out';
                    circle.classList.remove('breathing-hold');
                    circle.classList.add('breathing-out');
                    
                    setTimeout(() => {
                        if (!isBreathing) return;
                        cycleCount++;
                        if (cycleCount < maxCycles) {
                            breathingCycle();
                        } else {
                            stopBreathing();
                            showNotification('Breathing exercise completed!', 'success');
                        }
                    }, 8000);
                }, 7000);
            }, 4000);
        }
        
        breathingCycle();
    }
    
    function stopBreathing() {
        isBreathing = false;
        circle.classList.remove('breathing-in', 'breathing-hold', 'breathing-out');
        text.textContent = 'Click Start';
        
        if (startBtn) startBtn.disabled = false;
        if (stopBtn) stopBtn.disabled = true;
    }
}

// Quote Generator
function initQuoteGenerator() {
    const getQuoteBtn = document.getElementById('get-quote');
    const quoteText = document.getElementById('quote-text');
    
    if (getQuoteBtn) {
        getQuoteBtn.addEventListener('click', fetchRandomQuote);
    }
    
    // Fetch a quote on page load if on mental.html
    if (quoteText && window.location.pathname.includes('mental.html')) {
        fetchRandomQuote();
    }
}

async function fetchRandomQuote() {
    const quoteText = document.getElementById('quote-text');
    const getQuoteBtn = document.getElementById('get-quote');
    
    if (!quoteText) return;
    
    // Disable button during fetch
    if (getQuoteBtn) getQuoteBtn.disabled = true;
    quoteText.textContent = 'Loading inspirational quote...';
    
    try {
        // Using a free quotes API
        const response = await fetch('https://api.quotable.io/random');
        const data = await response.json();
        
        quoteText.textContent = `"${data.content}" - ${data.author}`;
    } catch (error) {
        console.error('Error fetching quote:', error);
        // Fallback quotes
        const fallbackQuotes = [
            "The greatest glory in living lies not in never falling, but in rising every time we fall. - Nelson Mandela",
            "The way to get started is to quit talking and begin doing. - Walt Disney",
            "Your time is limited, so don't waste it living someone else's life. - Steve Jobs",
            "If life were predictable it would cease to be life, and be without flavor. - Eleanor Roosevelt",
            "Life is what happens when you're busy making other plans. - John Lennon"
        ];
        
        const randomIndex = Math.floor(Math.random() * fallbackQuotes.length);
        quoteText.textContent = fallbackQuotes[randomIndex];
    } finally {
        // Re-enable button
        if (getQuoteBtn) getQuoteBtn.disabled = false;
    }
}

// Activity Tracker
function initActivityTracker() {
    const saveActivityBtn = document.getElementById('save-activity');
    
    if (saveActivityBtn) {
        saveActivityBtn.addEventListener('click', saveActivity);
    }
    
    // Load today's activity if exists
    loadTodaysActivity();
}

function saveActivity() {
    const steps = document.getElementById('steps').value || 0;
    const calories = document.getElementById('calories').value || 0;
    const sleep = document.getElementById('sleep').value || 0;
    const water = document.getElementById('water').value || 0;
    
    // Validate inputs
    if (steps < 0 || calories < 0 || sleep < 0 || water < 0) {
        showNotification('Please enter valid positive numbers', 'error');
        return;
    }
    
    // Get existing activities or initialize empty array
    let activities = JSON.parse(localStorage.getItem('caremate_activities')) || [];
    
    // Check if we already have an entry for today
    const today = new Date().toDateString();
    const existingIndex = activities.findIndex(activity => 
        new Date(activity.date).toDateString() === today
    );
    
    const activityEntry = {
        steps: parseInt(steps),
        calories: parseInt(calories),
        sleep: parseFloat(sleep),
        water: parseInt(water),
        date: new Date().toISOString(),
        timestamp: Date.now()
    };
    
    if (existingIndex !== -1) {
        // Update existing entry
        activities[existingIndex] = activityEntry;
    } else {
        // Add new entry
        activities.push(activityEntry);
    }
    
    // Keep only last 30 entries
    if (activities.length > 30) {
        activities = activities.slice(-30);
    }
    
    // Save to localStorage
    localStorage.setItem('caremate_activities', JSON.stringify(activities));
    
    // Update display
    updateActivityDisplay(activityEntry);
    updateStats();
    
    // Show confirmation
    showNotification('Activity saved successfully!', 'success');
}

function loadTodaysActivity() {
    const activities = JSON.parse(localStorage.getItem('caremate_activities')) || [];
    const today = new Date().toDateString();
    
    const todaysActivity = activities.find(activity => 
        new Date(activity.date).toDateString() === today
    );
    
    if (todaysActivity) {
        updateActivityDisplay(todaysActivity);
        
        // Fill form with existing values
        document.getElementById('steps').value = todaysActivity.steps;
        document.getElementById('calories').value = todaysActivity.calories;
        document.getElementById('sleep').value = todaysActivity.sleep;
        document.getElementById('water').value = todaysActivity.water;
    }
}

function updateActivityDisplay(activity) {
    const stepsDisplay = document.getElementById('steps-display');
    const caloriesDisplay = document.getElementById('calories-display');
    const sleepDisplay = document.getElementById('sleep-display');
    const waterDisplay = document.getElementById('water-display');
    
    if (stepsDisplay) stepsDisplay.textContent = activity.steps.toLocaleString();
    if (caloriesDisplay) caloriesDisplay.textContent = activity.calories.toLocaleString();
    if (sleepDisplay) sleepDisplay.textContent = activity.sleep;
    if (waterDisplay) waterDisplay.textContent = activity.water;
}

// Nutrition Tips
function initNutritionTips() {
    const tipToggles = document.querySelectorAll('.tip-toggle');
    
    tipToggles.forEach(toggle => {
        toggle.addEventListener('click', function() {
            const tipCard = this.closest('.tip-card');
            tipCard.classList.toggle('active');
        });
    });
}

// Progress Chart
function initProgressChart() {
    const chartCanvas = document.getElementById('activity-chart');
    
    if (chartCanvas && window.Chart) {
        const activities = JSON.parse(localStorage.getItem('caremate_activities')) || [];
        
        // Get last 7 days of activities
        const last7Days = activities.slice(-7);
        
        // If we have data, create the chart
        if (last7Days.length > 0) {
            const ctx = chartCanvas.getContext('2d');
            
            // Prepare data for chart
            const labels = last7Days.map(activity => {
                const date = new Date(activity.date);
                return date.toLocaleDateString('en-US', { weekday: 'short' });
            });
            
            const stepsData = last7Days.map(activity => activity.steps);
            const caloriesData = last7Days.map(activity => activity.calories);
            
            new Chart(ctx, {
                type: 'bar',
                data: {
                    labels: labels,
                    datasets: [
                        {
                            label: 'Steps',
                            data: stepsData,
                            backgroundColor: 'rgba(110, 231, 183, 0.7)',
                            borderColor: 'rgba(110, 231, 183, 1)',
                            borderWidth: 1
                        },
                        {
                            label: 'Calories',
                            data: caloriesData,
                            backgroundColor: 'rgba(59, 130, 246, 0.7)',
                            borderColor: 'rgba(59, 130, 246, 1)',
                            borderWidth: 1
                        }
                    ]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        y: {
                            beginAtZero: true
                        }
                    }
                }
            });
        } else {
            // Show message if no data
            chartCanvas.parentElement.innerHTML = '<p class="no-data">No activity data yet. Start tracking to see your progress!</p>';
        }
    }
}

// Workout Buttons
function initWorkoutButtons() {
    const workoutButtons = document.querySelectorAll('.start-workout');
    
    workoutButtons.forEach(button => {
        button.addEventListener('click', function() {
            const workout = this.getAttribute('data-workout');
            startWorkout(workout);
        });
    });
}

function startWorkout(workout) {
    const workoutNames = {
        yoga: 'Yoga Session',
        walking: 'Walking Session', 
        stretching: 'Stretching Session'
    };
    
    showNotification(`Starting ${workoutNames[workout]}!`, 'success');
    
    // In a real app, this would start a timer or redirect to a workout page
    setTimeout(() => {
        showNotification(`${workoutNames[workout]} completed! Great job!`, 'success');
    }, 3000);
}

// Profile Form
function initProfileForm() {
    const profileForm = document.getElementById('profile-form');
    
    if (profileForm) {
        profileForm.addEventListener('submit', function(e) {
            e.preventDefault();
            saveProfile();
        });
        
        // Load saved profile
        loadProfile();
        
        // Load profile stats
        loadProfileStats();
    }
}

function saveProfile() {
    const name = document.getElementById('name').value;
    const age = document.getElementById('age').value;
    const gender = document.getElementById('gender').value;
    const email = document.getElementById('email').value;
    const goals = document.getElementById('goals').value;
    
    if (!name.trim()) {
        showNotification('Please enter your name', 'error');
        return;
    }
    
    const profile = {
        name: name,
        age: age,
        gender: gender,
        email: email,
        goals: goals,
        updated: new Date().toISOString()
    };
    
    // Save to localStorage
    localStorage.setItem('caremate_profile', JSON.stringify(profile));
    
    // Update display
    updateProfileDisplay(profile);
    updateStats();
    
    // Show confirmation
    showNotification('Profile saved successfully!', 'success');
}

function loadProfile() {
    const profile = JSON.parse(localStorage.getItem('caremate_profile'));
    
    if (profile) {
        document.getElementById('name').value = profile.name || '';
        document.getElementById('age').value = profile.age || '';
        document.getElementById('gender').value = profile.gender || '';
        document.getElementById('email').value = profile.email || '';
        document.getElementById('goals').value = profile.goals || '';
        
        updateProfileDisplay(profile);
    }
}

function updateProfileDisplay(profile) {
    const profileName = document.getElementById('profile-name');
    const profileEmail = document.getElementById('profile-email');
    
    if (profileName) profileName.textContent = profile.name || 'User Name';
    if (profileEmail) profileEmail.textContent = profile.email || 'user@example.com';
}

function loadProfileStats() {
    // Load mood stats
    const moods = JSON.parse(localStorage.getItem('caremate_moods')) || [];
    const moodEntries = document.getElementById('mood-entries');
    const commonMood = document.getElementById('common-mood');
    const avgMood = document.getElementById('avg-mood');
    
    if (moodEntries) moodEntries.textContent = moods.length;
    
    if (moods.length > 0) {
        // Calculate most common mood
        const moodCounts = {};
        moods.forEach(entry => {
            moodCounts[entry.mood] = (moodCounts[entry.mood] || 0) + 1;
        });
        
        let mostCommon = '';
        let maxCount = 0;
        
        for (const mood in moodCounts) {
            if (moodCounts[mood] > maxCount) {
                mostCommon = mood;
                maxCount = moodCounts[mood];
            }
        }
        
        if (commonMood) commonMood.textContent = mostCommon.charAt(0).toUpperCase() + mostCommon.slice(1);
        
        // Calculate average mood score (simplified)
        const moodScores = {
            'happy': 5,
            'calm': 4,
            'sad': 2,
            'stressed': 1
        };
        
        const totalScore = moods.reduce((sum, entry) => sum + (moodScores[entry.mood] || 3), 0);
        const averageScore = (totalScore / moods.length).toFixed(1);
        
        if (avgMood) avgMood.textContent = `${averageScore}/5`;
    }
    
    // Load activity stats
    const activities = JSON.parse(localStorage.getItem('caremate_activities')) || [];
    const avgSteps = document.getElementById('avg-steps');
    const avgCalories = document.getElementById('avg-calories');
    const avgSleep = document.getElementById('avg-sleep');
    
    if (activities.length > 0) {
        const totalSteps = activities.reduce((sum, activity) => sum + activity.steps, 0);
        const totalCalories = activities.reduce((sum, activity) => sum + activity.calories, 0);
        const totalSleep = activities.reduce((sum, activity) => sum + activity.sleep, 0);
        
        const averageSteps = Math.round(totalSteps / activities.length);
        const averageCalories = Math.round(totalCalories / activities.length);
        const averageSleep = (totalSleep / activities.length).toFixed(1);
        
        if (avgSteps) avgSteps.textContent = `${averageSteps.toLocaleString()} steps/day`;
        if (avgCalories) avgCalories.textContent = `${averageCalories.toLocaleString()} cal/day`;
        if (avgSleep) avgSleep.textContent = `${averageSleep} hrs/night`;
    }
    
    // Load mood history for profile page
    loadMoodHistory();
}

// Stats Calculation
function updateStats() {
    updateStreak();
    updateMoodCount();
    updateActivityCount();
}

function updateStreak() {
    const streakElements = document.querySelectorAll('#streak-count');
    
    if (streakElements.length === 0) return;
    
    const activities = JSON.parse(localStorage.getItem('caremate_activities')) || [];
    const moods = JSON.parse(localStorage.getItem('caremate_moods')) || [];
    
    // Combine both activity and mood entries
    const allEntries = [...activities, ...moods];
    
    if (allEntries.length === 0) {
        streakElements.forEach(el => el.textContent = '0');
        return;
    }
    
    // Calculate streak
    let streak = 0;
    let currentDate = new Date();
    
    // Check consecutive days backwards
    for (let i = 0; i < 30; i++) { // Check up to 30 days
        const dateString = currentDate.toDateString();
        const hasEntry = allEntries.some(entry => 
            new Date(entry.date).toDateString() === dateString
        );
        
        if (hasEntry) {
            streak++;
            currentDate.setDate(currentDate.getDate() - 1);
        } else {
            break;
        }
    }
    
    streakElements.forEach(el => el.textContent = streak);
}

function updateMoodCount() {
    const moodCount = document.getElementById('mood-count');
    
    if (moodCount) {
        const moods = JSON.parse(localStorage.getItem('caremate_moods')) || [];
        moodCount.textContent = moods.length;
    }
}

function updateActivityCount() {
    const activityCount = document.getElementById('activity-count');
    
    if (activityCount) {
        const activities = JSON.parse(localStorage.getItem('caremate_activities')) || [];
        activityCount.textContent = activities.length;
    }
}

// Load All Saved Data
function loadSavedData() {
    // This function ensures all data is loaded properly
    updateStats();
}

// Notification System
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <span>${message}</span>
        </div>
    `;
    
    // Add to page
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
        notification.classList.add('active');
    }, 10);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.classList.remove('active');
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

// Export functions for use in other files
window.CareMate = {
    saveMood,
    saveActivity,
    saveProfile,
    showNotification,
    updateStats,
    loadMoodHistory,
    loadProfileStats
};

// Utility function to format dates
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Utility function to validate email
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Utility function to debounce function calls
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Add some sample data if localStorage is empty (for demo purposes)
function initializeSampleData() {
    // Only initialize if no data exists
    if (!localStorage.getItem('caremate_profile') && 
        !localStorage.getItem('caremate_moods') && 
        !localStorage.getItem('caremate_activities')) {
        
        console.log('Initializing sample data for demo...');
        
        // Sample profile
        const sampleProfile = {
            name: "Wellness User",
            age: "28",
            gender: "prefer-not-to-say",
            email: "user@caremateplus.com",
            goals: "Improve mental wellness and maintain consistent physical activity",
            updated: new Date().toISOString()
        };
        localStorage.setItem('caremate_profile', JSON.stringify(sampleProfile));
        
        // Sample moods (last 5 days)
        const sampleMoods = [];
        for (let i = 4; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const moods = ['happy', 'calm', 'stressed', 'sad', 'happy'];
            sampleMoods.push({
                mood: moods[i],
                date: date.toISOString(),
                timestamp: date.getTime()
            });
        }
        localStorage.setItem('caremate_moods', JSON.stringify(sampleMoods));
        
        // Sample activities (last 3 days)
        const sampleActivities = [];
        for (let i = 2; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            sampleActivities.push({
                steps: Math.floor(Math.random() * 5000) + 3000,
                calories: Math.floor(Math.random() * 400) + 200,
                sleep: (Math.random() * 2 + 6).toFixed(1),
                water: Math.floor(Math.random() * 4) + 4,
                date: date.toISOString(),
                timestamp: date.getTime()
            });
        }
        localStorage.setItem('caremate_activities', JSON.stringify(sampleActivities));
        
        console.log('Sample data initialized');
        
        // Reload the page to show sample data
        setTimeout(() => {
            window.location.reload();
        }, 1000);
    }
}

// Initialize sample data on first load
setTimeout(initializeSampleData, 2000);