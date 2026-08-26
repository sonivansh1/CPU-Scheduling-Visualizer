const colors = [
    '#3B82F6', '#EF4444', '#10B981', '#F59E0B', '#8B5CF6', 
    '#EC4899', '#14B8A6', '#F97316', '#6366F1', '#84CC16'
];

let processes = [];
let processCount = 0;

const processForm = document.getElementById('process-form');
const arrivalTimeInput = document.getElementById('arrival-time');
const burstTimeInput = document.getElementById('burst-time');
const priorityInput = document.getElementById('priority');
const processIdInput = document.getElementById('process-id');
const processTableBody = document.getElementById('process-table-body');
const emptyState = document.getElementById('empty-state');
const btnClear = document.getElementById('btn-clear');
const btnRandom = document.getElementById('btn-random');
const btnSimulate = document.getElementById('btn-simulate');
const algorithmSelect = document.getElementById('algorithm');
const quantumContainer = document.getElementById('quantum-container');
const timeQuantumInput = document.getElementById('time-quantum');
const outputSection = document.getElementById('output-section');
const ganttContainer = document.getElementById('gantt-container');
const ganttTimeline = document.getElementById('gantt-timeline');
const resultsTableBody = document.getElementById('results-table-body');
const avgTatEl = document.getElementById('avg-tat');
const avgWtEl = document.getElementById('avg-wt');

document.getElementById('current-year').textContent = '2025';

function updateProcessIdField() {
    processIdInput.value = `P${processCount + 1}`;
}

function renderProcessTable() {
    processTableBody.innerHTML = '';
    if (processes.length === 0) {
        emptyState.classList.remove('hidden');
        processTableBody.parentElement.classList.add('hidden');
    } else {
        emptyState.classList.add('hidden');
        processTableBody.parentElement.classList.remove('hidden');
        
        processes.forEach((p) => {
            const tr = document.createElement('tr');
            tr.className = 'hover:bg-slate-50 transition-colors';
            
            const colorDot = `<span class="inline-block w-3 h-3 rounded-full mr-2" style="background-color: ${p.color}"></span>`;
            
            tr.innerHTML = `
                <td class="px-4 py-3 font-medium text-slate-800 flex items-center">${colorDot}${p.id}</td>
                <td class="px-4 py-3 text-slate-600">${p.at}</td>
                <td class="px-4 py-3 text-slate-600">${p.bt}</td>
                <td class="px-4 py-3 text-slate-600">${p.priority}</td>
                <td class="px-4 py-3 text-right">
                    <button onclick="removeProcess('${p.id}')" class="text-red-500 hover:text-red-700 transition-colors bg-red-50 hover:bg-red-100 p-1.5 rounded-md">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                    </button>
                </td>
            `;
            processTableBody.appendChild(tr);
        });
    }
}

processForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const at = parseInt(arrivalTimeInput.value);
    const bt = parseInt(burstTimeInput.value);
    const priority = parseInt(priorityInput.value);
    
    if (at < 0 || bt <= 0) return;
    
    processCount++;
    const id = `P${processCount}`;
    const color = colors[(processCount - 1) % colors.length];
    
    processes.push({
        id,
        at,
        bt,
        priority,
        color,
        rt: bt, 
        ct: 0,
        tat: 0,
        wt: 0
    });
    
    arrivalTimeInput.value = '';
    burstTimeInput.value = '';
    priorityInput.value = '1';
    
    updateProcessIdField();
    renderProcessTable();
    outputSection.classList.add('hidden');
    arrivalTimeInput.focus();
});

window.removeProcess = (id) => {
    processes = processes.filter(p => p.id !== id);
    renderProcessTable();
    outputSection.classList.add('hidden');
};

btnClear.addEventListener('click', () => {
    processes = [];
    processCount = 0;
    updateProcessIdField();
    renderProcessTable();
    outputSection.classList.add('hidden');
});

btnRandom.addEventListener('click', () => {
    processes = [];
    processCount = 0;
    const numProcesses = Math.floor(Math.random() * 4) + 4; 
    
    for (let i = 0; i < numProcesses; i++) {
        processCount++;
        processes.push({
            id: `P${processCount}`,
            at: Math.floor(Math.random() * 10),
            bt: Math.floor(Math.random() * 10) + 1,
            priority: Math.floor(Math.random() * 5) + 1,
            color: colors[(processCount - 1) % colors.length],
            rt: 0,
            ct: 0,
            tat: 0,
            wt: 0
        });
    }
    processes.forEach(p => p.rt = p.bt);
    
    updateProcessIdField();
    renderProcessTable();
    outputSection.classList.add('hidden');
});

algorithmSelect.addEventListener('change', (e) => {
    if (e.target.value === 'rr') {
        quantumContainer.classList.remove('hidden');
    } else {
        quantumContainer.classList.add('hidden');
    }
});

btnSimulate.addEventListener('click', () => {
    if (processes.length === 0) return;
    
    let clonedProcesses = processes.map(p => ({...p, rt: p.bt}));
    const algorithm = algorithmSelect.value;
    let ganttChart = [];
    
    if (algorithm === 'fcfs') ganttChart = simulateFCFS(clonedProcesses);
    else if (algorithm === 'sjf') ganttChart = simulateSJF(clonedProcesses);
    else if (algorithm === 'srtf') ganttChart = simulateSRTF(clonedProcesses);
    else if (algorithm === 'rr') ganttChart = simulateRR(clonedProcesses, parseInt(timeQuantumInput.value));
    else if (algorithm === 'priority') ganttChart = simulatePriority(clonedProcesses);
    
    clonedProcesses.forEach(p => {
        p.tat = p.ct - p.at;
        p.wt = p.tat - p.bt;
    });
    
    renderOutput(clonedProcesses, ganttChart);
});

function mergeGanttBlocks(blocks) {
    const merged = [];
    for (const block of blocks) {
        if (merged.length > 0 && merged[merged.length - 1].id === block.id && block.id !== 'IDLE') {
            merged[merged.length - 1].end = block.end;
        } else {
            merged.push({...block});
        }
    }
    return merged;
}

function simulateFCFS(procs) {
    let time = 0;
    const blocks = [];
    const sorted = [...procs].sort((a, b) => a.at - b.at || parseInt(a.id.substring(1)) - parseInt(b.id.substring(1)));
    
    for (const p of sorted) {
        if (time < p.at) {
            blocks.push({ id: 'IDLE', start: time, end: p.at, color: '#e2e8f0' });
            time = p.at;
        }
        blocks.push({ id: p.id, start: time, end: time + p.bt, color: p.color });
        time += p.bt;
        p.ct = time;
    }
    return blocks;
}

function simulateSJF(procs) {
    let time = 0;
    let completed = 0;
    const blocks = [];
    const n = procs.length;
    let isCompleted = new Array(n).fill(false);
    
    while (completed < n) {
        let available = [];
        for (let i = 0; i < n; i++) {
            if (procs[i].at <= time && !isCompleted[i]) {
                available.push({process: procs[i], index: i});
            }
        }
        
        if (available.length > 0) {
            available.sort((a, b) => {
                if (a.process.bt !== b.process.bt) return a.process.bt - b.process.bt;
                if (a.process.at !== b.process.at) return a.process.at - b.process.at;
                return parseInt(a.process.id.substring(1)) - parseInt(b.process.id.substring(1));
            });
            
            const selected = available[0];
            const p = selected.process;
            
            blocks.push({ id: p.id, start: time, end: time + p.bt, color: p.color });
            time += p.bt;
            p.ct = time;
            isCompleted[selected.index] = true;
            completed++;
        } else {
            let nextArrival = Number.MAX_VALUE;
            for (let i = 0; i < n; i++) {
                if (!isCompleted[i] && procs[i].at > time) {
                    nextArrival = Math.min(nextArrival, procs[i].at);
                }
            }
            blocks.push({ id: 'IDLE', start: time, end: nextArrival, color: '#e2e8f0' });
            time = nextArrival;
        }
    }
    return blocks;
}

function simulateSRTF(procs) {
    let time = 0;
    let completed = 0;
    const blocks = [];
    const n = procs.length;
    
    while (completed < n) {
        let available = [];
        for (let i = 0; i < n; i++) {
            if (procs[i].at <= time && procs[i].rt > 0) {
                available.push(procs[i]);
            }
        }
        
        if (available.length > 0) {
            available.sort((a, b) => {
                if (a.rt !== b.rt) return a.rt - b.rt;
                if (a.at !== b.at) return a.at - b.at;
                return parseInt(a.id.substring(1)) - parseInt(b.id.substring(1));
            });
            
            const p = available[0];
            
            let nextArrival = Number.MAX_VALUE;
            for (let i = 0; i < n; i++) {
                if (procs[i].at > time && procs[i].rt > 0) {
                    nextArrival = Math.min(nextArrival, procs[i].at);
                }
            }
            
            const duration = Math.min(p.rt, nextArrival - time);
            
            blocks.push({ id: p.id, start: time, end: time + duration, color: p.color });
            time += duration;
            p.rt -= duration;
            
            if (p.rt === 0) {
                p.ct = time;
                completed++;
            }
        } else {
            let nextArrival = Number.MAX_VALUE;
            for (let i = 0; i < n; i++) {
                if (procs[i].rt > 0 && procs[i].at > time) {
                    nextArrival = Math.min(nextArrival, procs[i].at);
                }
            }
            blocks.push({ id: 'IDLE', start: time, end: nextArrival, color: '#e2e8f0' });
            time = nextArrival;
        }
    }
    return mergeGanttBlocks(blocks);
}

function simulateRR(procs, quantum) {
    if (!quantum || quantum <= 0) quantum = 1;
    let time = 0;
    let completed = 0;
    const blocks = [];
    const n = procs.length;
    
    let unstarted = [...procs].sort((a, b) => a.at - b.at || parseInt(a.id.substring(1)) - parseInt(b.id.substring(1)));
    let readyQueue = [];
    
    if (unstarted.length > 0 && unstarted[0].at > time) {
        time = unstarted[0].at;
        blocks.push({ id: 'IDLE', start: 0, end: time, color: '#e2e8f0' });
    }
    
    while (unstarted.length > 0 && unstarted[0].at <= time) {
        readyQueue.push(unstarted.shift());
    }
    
    while (completed < n) {
        if (readyQueue.length > 0) {
            const p = readyQueue.shift();
            const duration = Math.min(p.rt, quantum);
            
            blocks.push({ id: p.id, start: time, end: time + duration, color: p.color });
            time += duration;
            p.rt -= duration;
            
            while (unstarted.length > 0 && unstarted[0].at <= time) {
                readyQueue.push(unstarted.shift());
            }
            
            if (p.rt > 0) {
                readyQueue.push(p);
            } else {
                p.ct = time;
                completed++;
            }
        } else {
            if (unstarted.length > 0) {
                const nextAt = unstarted[0].at;
                blocks.push({ id: 'IDLE', start: time, end: nextAt, color: '#e2e8f0' });
                time = nextAt;
                while (unstarted.length > 0 && unstarted[0].at <= time) {
                    readyQueue.push(unstarted.shift());
                }
            }
        }
    }
    return mergeGanttBlocks(blocks);
}

function simulatePriority(procs) {
    let time = 0;
    let completed = 0;
    const blocks = [];
    const n = procs.length;
    let isCompleted = new Array(n).fill(false);
    
    while (completed < n) {
        let available = [];
        for (let i = 0; i < n; i++) {
            if (procs[i].at <= time && !isCompleted[i]) {
                available.push({process: procs[i], index: i});
            }
        }
        
        if (available.length > 0) {
            available.sort((a, b) => {
                if (a.process.priority !== b.process.priority) return a.process.priority - b.process.priority;
                if (a.process.at !== b.process.at) return a.process.at - b.process.at;
                return parseInt(a.process.id.substring(1)) - parseInt(b.process.id.substring(1));
            });
            
            const selected = available[0];
            const p = selected.process;
            
            blocks.push({ id: p.id, start: time, end: time + p.bt, color: p.color });
            time += p.bt;
            p.ct = time;
            isCompleted[selected.index] = true;
            completed++;
        } else {
            let nextArrival = Number.MAX_VALUE;
            for (let i = 0; i < n; i++) {
                if (!isCompleted[i] && procs[i].at > time) {
                    nextArrival = Math.min(nextArrival, procs[i].at);
                }
            }
            blocks.push({ id: 'IDLE', start: time, end: nextArrival, color: '#e2e8f0' });
            time = nextArrival;
        }
    }
    return blocks;
}

function renderOutput(procs, ganttChart) {
    resultsTableBody.innerHTML = '';
    
    const sortedProcs = [...procs].sort((a, b) => parseInt(a.id.substring(1)) - parseInt(b.id.substring(1)));
    
    let totalTat = 0;
    let totalWt = 0;
    
    sortedProcs.forEach(p => {
        totalTat += p.tat;
        totalWt += p.wt;
        
        const tr = document.createElement('tr');
        tr.className = 'hover:bg-slate-50 transition-colors';
        const colorDot = `<span class="inline-block w-3 h-3 rounded-full mr-2" style="background-color: ${p.color}"></span>`;
        
        tr.innerHTML = `
            <td class="px-4 py-3 font-medium text-slate-800 flex items-center">${colorDot}${p.id}</td>
            <td class="px-4 py-3 text-slate-600">${p.at}</td>
            <td class="px-4 py-3 text-slate-600">${p.bt}</td>
            <td class="px-4 py-3 text-slate-900 font-medium">${p.ct}</td>
            <td class="px-4 py-3 text-blue-600 font-medium">${p.tat}</td>
            <td class="px-4 py-3 text-emerald-600 font-medium">${p.wt}</td>
        `;
        resultsTableBody.appendChild(tr);
    });
    
    avgTatEl.textContent = (totalTat / procs.length).toFixed(2);
    avgWtEl.textContent = (totalWt / procs.length).toFixed(2);
    
    const totalTime = ganttChart.length > 0 ? ganttChart[ganttChart.length - 1].end : 0;
    
    ganttContainer.innerHTML = '';
    ganttTimeline.innerHTML = '';
    
    let timelineHTML = '';
    
    if (ganttChart.length > 0) {
        timelineHTML += `<div class="gantt-marker" style="left: 0%;">0</div>`;
    }
    
    ganttChart.forEach((block, index) => {
        const widthPercent = ((block.end - block.start) / totalTime) * 100;
        const textColor = block.id === 'IDLE' ? 'text-slate-500' : 'text-white';
        
        const blockEl = document.createElement('div');
        blockEl.className = `gantt-block flex-grow-0 flex-shrink-0 ${textColor}`;
        blockEl.style.width = `${widthPercent}%`;
        blockEl.style.backgroundColor = block.color;
        
        if (block.id !== 'IDLE' || widthPercent > 2) {
            blockEl.textContent = block.id;
            blockEl.title = `${block.id} (${block.start} - ${block.end})`;
        }
        
        ganttContainer.appendChild(blockEl);
        
        const endPercent = (block.end / totalTime) * 100;
        
        if (index === ganttChart.length - 1 || block.end !== ganttChart[index + 1].start) {
             timelineHTML += `<div class="gantt-marker" style="left: ${endPercent}%;">${block.end}</div>`;
        } else {
             timelineHTML += `<div class="gantt-marker" style="left: ${endPercent}%;">${block.end}</div>`;
        }
    });
    
    ganttTimeline.innerHTML = timelineHTML;
    outputSection.classList.remove('hidden');
    outputSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

updateProcessIdField();
renderProcessTable();
