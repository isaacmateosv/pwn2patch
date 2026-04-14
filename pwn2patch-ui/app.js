document.addEventListener('DOMContentLoaded', () => {
    const btnTriage = document.getElementById('btn-triage');
    const btnDemo = document.getElementById('btn-demo');
    const btnScan = document.getElementById('btn-scan');

    const rawLogTextarea = document.getElementById('raw-log');
    const targetUrlInput = document.getElementById('target-url');

    const loadingState = document.getElementById('loading');
    const emptyState = document.getElementById('empty-state');
    const resultCard = document.getElementById('result-card');
    const logPreviewContainer = document.getElementById('log-preview-container');

    const resTitle = document.getElementById('res-title');
    const resSeverity = document.getElementById('res-severity');
    const resSourceLog = document.getElementById('res-source-log');
    const resActionPlan = document.getElementById('res-action-plan');
    const resGrowth = document.getElementById('res-growth');

    // Base URL for the FastAPI backend (adjust if deployed differently)
    const BASE_URL = 'http://localhost:8000';

    function showLoading() {
        emptyState.classList.add('hidden');
        resultCard.classList.add('hidden');
        loadingState.classList.remove('hidden');
    }

    function hideLoading() {
        loadingState.classList.add('hidden');
    }

    function displayError(message) {
        hideLoading();
        emptyState.classList.remove('hidden');

        // Just reusing the empty state div for error display
        emptyState.innerHTML = `
            <div class="radar" style="border-color: #ff2a2a;"></div>
            <p style="color: #ff2a2a; font-family: var(--font-mono); font-weight: bold;">[ERROR] ${message}</p>
            <p style="font-size: 0.8rem; color: var(--text-muted);">Ensure the backend server is running on ${BASE_URL}</p>
        `;
    }

    function formatText(textParam) {
        if (!textParam) return '<p>No content provided.</p>';

        // Recursively extract strings to prevent [object Object] rendering
        function extractStrings(item) {
            if (typeof item === 'string') return item;
            if (typeof item === 'number' || typeof item === 'boolean') return String(item);
            if (Array.isArray(item)) {
                return item.map(subItem => {
                    let str = extractStrings(subItem).trim();
                    // Auto-bullet items if they aren't already formatted as list items
                    if (str && !str.startsWith('-') && !str.startsWith('*') && !/^\d+\.\s/.test(str)) {
                        return '- ' + str;
                    }
                    return str;
                }).filter(Boolean).join('\n');
            }
            if (typeof item === 'object' && item !== null) {
                // Extract all values from the object
                return Object.values(item).map(val => extractStrings(val)).filter(Boolean).join(' ');
            }
            return '';
        }

        let text = extractStrings(textParam);

        let formattedText = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        let lines = formattedText.split('\n');
        let html = '';
        let inList = false;

        lines.forEach(line => {
            line = line.trim();
            if (!line) {
                if (inList) { html += '</ul>'; inList = false; }
                return;
            }

            if (line.startsWith('- ') || line.startsWith('* ')) {
                if (!inList) { html += '<ul>'; inList = true; }
                html += `<li>${line.substring(2)}</li>`;
            } else if (/^\d+\.\s/.test(line)) {
                if (!inList) { html += '<ul style="list-style-type: decimal;">'; inList = true; }
                html += `<li><strong>${line.split(' ')[0]}</strong> ${line.substring(line.indexOf(' ') + 1)}</li>`;
            } else {
                if (inList) { html += '</ul>'; inList = false; }
                html += `<p>${line}</p>`;
            }
        });

        if (inList) html += '</ul>';
        return html;
    }

    function renderResults(data, sourceLog = null) {
        hideLoading();
        emptyState.classList.add('hidden'); // Clear any previous error states

        if (data.status === 'info') {
            displayError(data.message);
            return;
        }

        resultCard.classList.remove('hidden');

        const threatData = data.data || {};

        resTitle.textContent = threatData.title || 'Unknown Threat Detected';

        const severity = (threatData.severity || 'INFO').toUpperCase();
        resSeverity.textContent = severity;

        // Reset classes
        resSeverity.className = 'severity-badge';

        if (severity.includes('CRITICAL')) resSeverity.classList.add('severity-critical');
        else if (severity.includes('HIGH')) resSeverity.classList.add('severity-high');
        else if (severity.includes('MEDIUM')) resSeverity.classList.add('severity-medium');
        else if (severity.includes('LOW')) resSeverity.classList.add('severity-low');
        else resSeverity.classList.add('severity-info');

        resActionPlan.innerHTML = formatText(threatData.dev_action_plan || 'No actions recommended.');
        resGrowth.innerHTML = formatText(threatData.growth_habit || 'No long-term advice generated.');

        if (sourceLog) {
            logPreviewContainer.classList.remove('hidden');
            resSourceLog.textContent = sourceLog;
        } else {
            logPreviewContainer.classList.add('hidden');
        }

        // Scroll to results seamlessly
        resultCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    // --- API Interactions ---

    btnTriage.addEventListener('click', async () => {
        const rawLog = rawLogTextarea.value.trim();
        if (!rawLog) {
            alert("Please paste some logs into the text area first.");
            return;
        }

        showLoading();
        try {
            const res = await fetch(`${BASE_URL}/api/triage`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ raw_log: rawLog })
            });

            if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);

            const data = await res.json();
            renderResults(data); // standard triage doesn't echo source log back in the endpoint, just use textarea
        } catch (error) {
            console.error('Triage Error:', error);
            displayError('Failed to contact Pwn2Patch API backend.');
        }
    });

    btnDemo.addEventListener('click', async () => {
        showLoading();
        try {
            const res = await fetch(`${BASE_URL}/api/demo-mock`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' }
            });

            if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);

            const data = await res.json();

            if (data.source_log) {
                rawLogTextarea.value = data.source_log;
            }

            renderResults(data, data.source_log);
        } catch (error) {
            console.error('Demo Error:', error);
            displayError('Failed to run Simulate Live Pentest. Is the backend running?');
        }
    });

    btnScan.addEventListener('click', async () => {
        const url = targetUrlInput.value.trim();
        if (!url) {
            alert("Please enter a target URL or IP.");
            return;
        }

        showLoading();
        try {
            const res = await fetch(`${BASE_URL}/api/scan-url`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ target_url: url })
            });

            if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);

            const data = await res.json();

            if (data.status === 'info') {
                hideLoading();
                alert(data.message); // Handling the local subnet logic from API
                return;
            }

            if (data.source_log) {
                rawLogTextarea.value = data.source_log;
            }

            renderResults(data, data.source_log);
        } catch (error) {
            console.error('Scan Error:', error);
            displayError('Failed to scan target URL. Is the backend running?');
        }
    });
});
