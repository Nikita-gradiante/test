// Add missing IDs to case study sections
document.addEventListener('DOMContentLoaded', function() {
    const sections = document.querySelectorAll('.container.coaching-section');
    const headings = [
        'Leadership Assessment for Future Growth',
        'Optimizing Org Structure & Reporting Efficiency',
        'Driving Talent Insights through Comprehensive Employee Assessment',
        'Driving Sales Leadership Excellence for a Safety and Productivity Solutions',
        'Enhancing Executive Presence for Leadership Impact',
        'Strengthening Team Mgmt. for Excellence',
        'Fostering a Culture of Inclusivity'
    ];
    
    let idCounter = 6;
    sections.forEach(section => {
        if (!section.id) {
            const heading = section.querySelector('.coaching-heading');
            if (heading) {
                const headingText = heading.textContent.trim();
                for (let i = 0; i < headings.length; i++) {
                    if (headingText.includes(headings[i])) {
                        section.id = `case-study-${idCounter + i}`;
                        break;
                    }
                }
            }
        }
    });
});