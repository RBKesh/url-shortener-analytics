document.addEventListener('DOMContentLoaded', () => {
    loadLinks();

    const form = document.getElementById('shorten-form');
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const url = document.getElementById('url-input').value;
        const alias = document.getElementById('alias-input').value;
        const expiry = document.getElementById('expiry-input').value;

        try {
            const res = await fetch('/api/shorten', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ url, alias, expiry })
            });
            
            const data = await res.json();
            
            if (res.ok) {
                const resultDiv = document.getElementById('shorten-result');
                const resultLink = document.getElementById('result-link');
                
                resultLink.href = data.shortUrl;
                resultLink.textContent = data.shortUrl;
                resultDiv.classList.remove('hidden');
                
                form.reset();
                loadLinks();
            } else {
                alert(data.error || 'Something went wrong');
            }
        } catch (err) {
            console.error(err);
            alert('Failed to shorten URL');
        }
    });

    // Modal close
    document.querySelector('.close-btn').addEventListener('click', () => {
        document.getElementById('analytics-modal').classList.add('hidden');
    });
});

async function loadLinks() {
    try {
        const res = await fetch('/api/links');
        const links = await res.json();
        
        const tbody = document.getElementById('links-tbody');
        tbody.innerHTML = '';
        
        links.forEach(link => {
            const tr = document.createElement('tr');
            
            const shortUrl = `${window.location.origin}/${link.code}`;
            const date = new Date(link.created_at).toLocaleDateString();
            
            tr.innerHTML = `
                <td><a href="${shortUrl}" target="_blank">/${link.code}</a></td>
                <td style="max-width: 200px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" title="${link.original_url}">${link.original_url}</td>
                <td>${link.clicks}</td>
                <td>${date}</td>
                <td>
                    <button class="btn small" onclick="showAnalytics('${link.code}')">Stats</button>
                </td>
            `;
            tbody.appendChild(tr);
        });
    } catch (err) {
        console.error('Failed to load links:', err);
    }
}

let browserChartInstance = null;
let osChartInstance = null;

async function showAnalytics(code) {
    try {
        const res = await fetch(`/api/stats/${code}`);
        if (!res.ok) throw new Error('Failed to load stats');
        
        const data = await res.json();
        
        document.getElementById('modal-title').textContent = `Analytics for: /${code}`;
        document.getElementById('total-clicks').textContent = data.link.clicks;
        
        // Populate recent clicks
        const tbody = document.getElementById('recent-clicks-tbody');
        tbody.innerHTML = '';
        
        const browserCounts = {};
        const osCounts = {};

        data.clicks.forEach(click => {
            const tr = document.createElement('tr');
            const time = new Date(click.timestamp).toLocaleString();
            tr.innerHTML = `
                <td>${time}</td>
                <td>${click.browser}</td>
                <td>${click.os}</td>
                <td>${click.referrer}</td>
            `;
            tbody.appendChild(tr);

            browserCounts[click.browser] = (browserCounts[click.browser] || 0) + 1;
            osCounts[click.os] = (osCounts[click.os] || 0) + 1;
        });

        // Charts
        renderCharts(browserCounts, osCounts);
        
        document.getElementById('analytics-modal').classList.remove('hidden');
    } catch (err) {
        console.error(err);
        alert('Could not load analytics');
    }
}

function renderCharts(browserData, osData) {
    const ctxBrowser = document.getElementById('browserChart').getContext('2d');
    const ctxOs = document.getElementById('osChart').getContext('2d');

    if (browserChartInstance) browserChartInstance.destroy();
    if (osChartInstance) osChartInstance.destroy();

    const commonOptions = {
        responsive: true,
        plugins: {
            legend: { position: 'right', labels: { color: '#e0e0e0' } }
        }
    };

    browserChartInstance = new Chart(ctxBrowser, {
        type: 'doughnut',
        data: {
            labels: Object.keys(browserData),
            datasets: [{
                data: Object.values(browserData),
                backgroundColor: ['#bb86fc', '#03dac6', '#cf6679', '#ffb74d']
            }]
        },
        options: { ...commonOptions, plugins: { ...commonOptions.plugins, title: { display: true, text: 'Browsers', color: '#e0e0e0' } } }
    });

    osChartInstance = new Chart(ctxOs, {
        type: 'pie',
        data: {
            labels: Object.keys(osData),
            datasets: [{
                data: Object.values(osData),
                backgroundColor: ['#4fc3f7', '#81c784', '#e57373', '#ba68c8']
            }]
        },
        options: { ...commonOptions, plugins: { ...commonOptions.plugins, title: { display: true, text: 'Operating Systems', color: '#e0e0e0' } } }
    });
}
