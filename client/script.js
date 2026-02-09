document.addEventListener('DOMContentLoaded', () => {
    // Check which page we are on
    const isDashboard = document.getElementById('totalStudents') !== null;
    const isEntryForm = document.getElementById('studentForm') !== null;

    if (isEntryForm) {
        setupEntryForm();
    }

    if (isDashboard) {
        setupDashboard();
    }
});

// --- Entry Form Logic ---
function setupEntryForm() {
    const form = document.getElementById('studentForm');
    const resultCard = document.getElementById('resultCard');

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        // 1. Get Values
        const name = document.getElementById('name').value;
        const rollNo = document.getElementById('rollNo').value;
        
        const marks = {
            math: parseInt(document.getElementById('math').value),
            english: parseInt(document.getElementById('english').value),
            science: parseInt(document.getElementById('science').value),
            history: parseInt(document.getElementById('history').value),
            computer: parseInt(document.getElementById('computer').value)
        };

        // 2. Calculate
        const total = Object.values(marks).reduce((a, b) => a + b, 0);
        const percentage = (total / 500) * 100;
        
        // Pass if percentage >= 40
        const status = percentage >= 40 ? 'Pass' : 'Fail';
        
        let grade = 'F';
        if (percentage >= 90) grade = 'A+';
        else if (percentage >= 80) grade = 'A';
        else if (percentage >= 70) grade = 'B';
        else if (percentage >= 60) grade = 'C';
        else if (percentage >= 50) grade = 'D';
        else if (percentage >= 40) grade = 'E';

        const studentData = {
            id: Date.now(),
            name,
            rollNo,
            marks,
            total,
            percentage: percentage.toFixed(2),
            grade,
            status
        };

        // 3. Save to LocalStorage
        saveStudent(studentData);

        // 4. Show Result
        showResultCard(studentData);
        
        // 5. Reset Form (optional, keeping values for review is mostly better, but let's clear inputs to allow next student)
        form.reset();
        // Wait a bit before scrolling to result so user sees it
        resultCard.scrollIntoView({ behavior: 'smooth' });
    });
}

function saveStudent(student) {
    let students = JSON.parse(localStorage.getItem('students') || '[]');
    students.push(student);
    localStorage.setItem('students', JSON.stringify(students));
}

function showResultCard(data) {
    const card = document.getElementById('resultCard');
    document.getElementById('resTotal').textContent = `${data.total} / 500`;
    document.getElementById('resPercentage').textContent = `${data.percentage}%`;
    document.getElementById('resGrade').textContent = data.grade;
    
    const statusEl = document.getElementById('resStatus');
    statusEl.textContent = data.status;
    statusEl.className = data.status === 'Pass' ? 'value status-pass' : 'value status-fail';
    
    card.classList.remove('hidden');
}

// --- Dashboard Logic ---
function setupDashboard() {
    const students = JSON.parse(localStorage.getItem('students') || '[]');
    
    renderStats(students);
    renderCharts(students);
    renderTable(students);

    // Filter & Search Listeners
    const searchInput = document.getElementById('searchName');
    const filterSelect = document.getElementById('filterStatus');

    const filterHandler = () => {
        const query = searchInput.value.toLowerCase();
        const status = filterSelect.value;

        const filtered = students.filter(s => {
            const matchesName = s.name.toLowerCase().includes(query);
            const matchesStatus = status === 'all' || s.status === status;
            return matchesName && matchesStatus;
        });

        renderTable(filtered);
    };

    searchInput.addEventListener('input', filterHandler);
    filterSelect.addEventListener('change', filterHandler);
}

function renderStats(students) {
    const total = students.length;
    const avg = total > 0 
        ? (students.reduce((sum, s) => sum + parseFloat(s.percentage), 0) / total).toFixed(2) 
        : 0;
    
    let highest = '-';
    let lowest = '-';
    
    if (total > 0) {
        const sorted = [...students].sort((a, b) => b.percentage - a.percentage);
        highest = `${sorted[0].name} (${sorted[0].percentage}%)`;
        lowest = `${sorted[total - 1].name} (${sorted[total - 1].percentage}%)`;
    }

    document.getElementById('totalStudents').textContent = total;
    document.getElementById('classAverage').textContent = `${avg}%`;
    document.getElementById('highestScore').textContent = highest;
    document.getElementById('lowestScore').textContent = lowest;
}

function renderTable(students) {
    const tbody = document.getElementById('studentsTableBody');
    tbody.innerHTML = '';

    if (students.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center">No records found</td></tr>';
        return;
    }

    students.forEach(s => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${s.rollNo}</td>
            <td>${s.name}</td>
            <td>${s.total}</td>
            <td>${s.percentage}%</td>
            <td>${s.grade}</td>
            <td class="${s.status === 'Pass' ? 'status-pass' : 'status-fail'}">${s.status}</td>
        `;
        tbody.appendChild(row);
    });
}

function renderCharts(students) {
    if (students.length === 0) return;

    // 1. Subject Wise Average (Bar Chart)
    const subjects = ['math', 'english', 'science', 'history', 'computer'];
    const subjectAvgs = subjects.map(sub => {
        const sum = students.reduce((acc, curr) => acc + curr.marks[sub], 0);
        return (sum / students.length).toFixed(1);
    });

    const barCtx = document.getElementById('barChart').getContext('2d');
    new Chart(barCtx, {
        type: 'bar',
        data: {
            labels: ['Math', 'English', 'Science', 'History', 'Computer'],
            datasets: [{
                label: 'Average Marks',
                data: subjectAvgs,
                backgroundColor: 'rgba(79, 70, 229, 0.7)',
                borderColor: '#4f46e5',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: { beginAtZero: true, max: 100 }
            }
        }
    });

    // 2. Pass vs Fail (Pie Chart)
    const passed = students.filter(s => s.status === 'Pass').length;
    const failed = students.length - passed;

    const pieCtx = document.getElementById('pieChart').getContext('2d');
    new Chart(pieCtx, {
        type: 'doughnut',
        data: {
            labels: ['Pass', 'Fail'],
            datasets: [{
                data: [passed, failed],
                backgroundColor: ['#10b981', '#ef4444'],
                hoverOffset: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false
        }
    });
}