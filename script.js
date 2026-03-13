function saveState() {
    const state = {
        players,
        groupA,
        groupB,
        matchesA,
        matchesB,
        submittedMatchesA,
        submittedMatchesB,
        knockoutMatches,
        currentRound,
        submittedKnockoutMatches,
        knockoutRoundStage
    };
    localStorage.setItem('tournamentState', JSON.stringify(state));
    console.log("state saved");
    updateUI();
}

function loadState() {
    const saved = localStorage.getItem('tournamentState');
    if (saved) {
        const state = JSON.parse(saved);
        players = state.players || [];
        groupA = state.groupA || [];
        groupB = state.groupB || [];
        matchesA = state.matchesA || [];
        matchesB = state.matchesB || [];
        submittedMatchesA = state.submittedMatchesA || 0;
        submittedMatchesB = state.submittedMatchesB || 0;
        knockoutMatches = state.knockoutMatches || [];
        currentRound = state.currentRound || 0;
        submittedKnockoutMatches = state.submittedKnockoutMatches || 0;
        knockoutRoundStage = state.knockoutRoundStage || 'quarterfinals';
    }
    updateUI();
}

function updateUI() {
    updatePlayerCount();
    updatePlayerList();
    if (groupA.length > 0) {
        updateLeaderboard(groupA, 'leaderboard-a-side-body');
        updateLeaderboard(groupB, 'leaderboard-b-side-body');
        displayGroups();
        document.getElementById('groups').style.display = 'block';
        document.getElementById('round-robin').style.display = 'block';
        document.getElementById('group-display-tab2').style.display = 'none';
        rebuildRoundRobin();
    }
    if (players.length >= 8 && players.length % 2 === 0) {
        document.getElementById('groups').style.display = 'block';
    }
    checkAllSubmitted();
}


let players = [];
let groupA = [];
let groupB = [];
let matchesA = [];
let matchesB = [];
let submittedMatchesA = 0;
let submittedMatchesB = 0;
let knockoutMatches = [];
let currentRound = 0; // 0: quarters, 1: semis, 2: final, 3: bronze
let submittedKnockoutMatches = 0;
let knockoutRoundStage = 'quarterfinals'; // quarterfinals, semifinals, finals, bronze

if (document.getElementById('add-player-btn')) document.getElementById('add-player-btn').addEventListener('click', addPlayers);
if (document.getElementById('generate-groups-btn')) document.getElementById('generate-groups-btn').addEventListener('click', generateGroups);
if (document.getElementById('generate-knockout-btn')) document.getElementById('generate-knockout-btn').addEventListener('click', generateKnockout);
if (document.getElementById('wipe-data-btn')) document.getElementById('wipe-data-btn').addEventListener('click', wipeData);
if (document.getElementById('confirm-knockout-btn')) document.getElementById('confirm-knockout-btn').addEventListener('click', generateKnockout);
if (document.getElementById('proceed-next-round-btn')) document.getElementById('proceed-next-round-btn').addEventListener('click', proceedToNextRound);

// Tab switching
document.querySelectorAll('.tab-button').forEach(button => {
    button.addEventListener('click', () => {
        const tabId = button.getAttribute('data-tab');
        switchTab(tabId);
    });
});

function switchTab(tabId) {
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    document.querySelectorAll('.tab-button').forEach(button => {
        button.classList.remove('active');
    });
    document.getElementById(tabId).classList.add('active');
    document.querySelector(`[data-tab="${tabId}"]`).classList.add('active');

    // Handle content visibility and messages
    if (tabId === 'tab2') {
        if (groupA.length === 0) {
            if (document.getElementById('round-robin')) document.getElementById('round-robin').style.display = 'none';
            if (document.getElementById('tab2-message')) document.getElementById('tab2-message').textContent = 'Please generate groups first.';
        } else {
            if (document.getElementById('round-robin')) document.getElementById('round-robin').style.display = 'block';
            if (document.getElementById('tab2-message')) document.getElementById('tab2-message').textContent = '';
        }
    } else if (tabId === 'tab3') {
        if (knockoutMatches.length === 0) {
            if (document.getElementById('knockout')) document.getElementById('knockout').style.display = 'none';
            if (document.getElementById('tab3-message')) document.getElementById('tab3-message').textContent = 'Please complete round-robin first.';
        } else {
            if (document.getElementById('knockout')) document.getElementById('knockout').style.display = 'block';
            if (document.getElementById('tab3-message')) document.getElementById('tab3-message').textContent = '';
        }
    } else {
        if (document.getElementById('tab1-message')) document.getElementById('tab1-message').textContent = '';
    }
}

function addPlayers() {
    const namesText = document.getElementById('player-names').value.trim();
    if (!namesText) return;
    const names = namesText.split('\n').map(name => name.trim()).filter(name => name);
    names.forEach(name => {
        players.push({ name, points: 0, goals: 0, conceded: 0, gd: 0 });
    });
    document.getElementById('player-names').value = '';
    updatePlayerCount();
    updatePlayerList();
    saveState();
    if (players.length >= 8 && players.length % 2 === 0) {
        document.getElementById('groups').style.display = 'block';
    }
}

function removePlayerFromList(name) {
    players = players.filter(p => p.name !== name);
    updatePlayerCount();
    updatePlayerList();
    saveState();
    if (players.length < 8 || players.length % 2 !== 0) {
        document.getElementById('groups').style.display = 'none';
    }
}

function wipeData() {
    if (!confirm('Are you sure you want to delete all data? This cannot be undone.')) {
        return;
    }
    
    // Clear localStorage
    localStorage.removeItem('tournamentState');
    
    // Reset all variables
    players = [];
    groupA = [];
    groupB = [];
    matchesA = [];
    matchesB = [];
    submittedMatchesA = 0;
    submittedMatchesB = 0;
    knockoutMatches = [];
    currentRound = 0;
    submittedKnockoutMatches = 0;
    knockoutRoundStage = 'quarterfinals';
    
    // Hide groups section
    document.getElementById('groups').style.display = 'none';
    document.getElementById('round-robin').style.display = 'none';
    document.getElementById('group-display-tab2').style.display = 'none';
    document.getElementById('knockout').style.display = 'none';
    
    // Reset confirmation button
    const confirmBtn = document.getElementById('confirm-knockout-btn');
    const readyMsg = document.getElementById('ready-message');
    if (confirmBtn) {
        confirmBtn.disabled = true;
        confirmBtn.style.cursor = 'not-allowed';
        confirmBtn.style.backgroundColor = '#ccc';
    }
    if (readyMsg) {
        readyMsg.textContent = 'Complete all matches to proceed to playoffs';
        readyMsg.style.color = '#666';
    }
    
    // Reset knockout confirmation button
    const proceedBtn = document.getElementById('proceed-next-round-btn');
    const knockoutMsg = document.getElementById('knockout-ready-message');
    if (proceedBtn) {
        proceedBtn.disabled = true;
        proceedBtn.style.cursor = 'not-allowed';
        proceedBtn.style.backgroundColor = '#ccc';
    }
    if (knockoutMsg) {
        knockoutMsg.textContent = 'Complete all matches in this round';
        knockoutMsg.style.color = '#666';
    }
    
    // Update UI
    updateUI();
    
    // Switch to first tab
    switchTab('tab1');
    
    alert('All data has been wiped. Starting fresh!');
}


function updatePlayerList() {
    const list = document.getElementById('player-list');
    list.innerHTML = '';
    players.forEach(player => {
        const li = document.createElement('li');
        li.textContent = player.name;

        const removeBtn = document.createElement('button');
        removeBtn.textContent = 'X';
        removeBtn.className = 'remove-player-btn';
        removeBtn.addEventListener('click', () => removePlayerFromList(player.name));

        li.appendChild(removeBtn);
        list.appendChild(li);
    });
}

function updatePlayerCount() {
    document.getElementById('player-count').textContent = `Total players: ${players.length}`;
}

function generateGroups() {
    if (players.length % 2 !== 0) {
        alert('Need even number of players');
        return;
    }
    if (players.length < 8) {
        alert('Need at least 8 players');
        return;
    }
    // Reset confirmation button when generating new groups
    const confirmBtn = document.getElementById('confirm-knockout-btn');
    const readyMsg = document.getElementById('ready-message');
    if (confirmBtn) {
        confirmBtn.disabled = true;
        confirmBtn.style.cursor = 'not-allowed';
        confirmBtn.style.backgroundColor = '#ccc';
    }
    if (readyMsg) {
        readyMsg.textContent = 'Complete all matches to proceed to playoffs';
        readyMsg.style.color = '#666';
    }
    
    // Reset knockout variables
    submittedKnockoutMatches = 0;
    knockoutRoundStage = 'quarterfinals';
    const proceedBtn = document.getElementById('proceed-next-round-btn');
    const knockoutMsg = document.getElementById('knockout-ready-message');
    if (proceedBtn) {
        proceedBtn.disabled = true;
        proceedBtn.style.cursor = 'not-allowed';
        proceedBtn.style.backgroundColor = '#ccc';
    }
    if (knockoutMsg) {
        knockoutMsg.textContent = 'Complete all matches in this round';
        knockoutMsg.style.color = '#666';
    }
    
    // Shuffle players
    for (let i = players.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [players[i], players[j]] = [players[j], players[i]];
    }
    const half = players.length / 2;
    groupA = players.slice(0, half);
    groupB = players.slice(half);
    displayGroups();
    //switchTab('tab2');
    document.getElementById('round-robin').style.display = 'block';
    document.getElementById('group-display-tab2').style.display = 'block';
    generateRoundRobin(groupA, 'group-a-matches-list', matchesA, 'A');
    generateRoundRobin(groupB, 'group-b-matches-list', matchesB, 'B');
    saveState();
}

function displayGroups() {
    const listA = document.getElementById('group-a-list');
    const listB = document.getElementById('group-b-list');
    const listA2 = document.getElementById('group-a-list-tab2');
    const listB2 = document.getElementById('group-b-list-tab2');
    [listA, listA2].forEach(list => {
        list.innerHTML = '';
        groupA.forEach(player => {
            const li = document.createElement('li');
            li.textContent = player.name;
            list.appendChild(li);
        });
    });
    [listB, listB2].forEach(list => {
        list.innerHTML = '';
        groupB.forEach(player => {
            const li = document.createElement('li');
            li.textContent = player.name;
            list.appendChild(li);
        });
    });
}

function generateRoundRobin(group, containerId, matchesArray, groupName) {
    const container = document.getElementById(containerId);
    container.innerHTML = '';
    matchesArray.length = 0;
    for (let i = 0; i < group.length; i++) {
        for (let j = i + 1; j < group.length; j++) {
            const match = { player1: group[i], player2: group[j], winner: null, overtime: false };
            matchesArray.push(match);
            const matchDiv = document.createElement('div');
            matchDiv.className = 'match';
            matchDiv.innerHTML = `
                <span>${group[i].name} vs ${group[j].name}</span>
                <div class="score-inputs">
                <input type="number" class="score-input" placeholder="${group[i].name} score" min="0">
                <input type="number" class="score-input" placeholder="${group[j].name} score" min="0">
                </div>
                <div class="overtime-container">
                <label><input type="checkbox" class="overtime-check"> Overtime</label>
                <button class="submit-match">Submit</button>
                </div>
            `;
            matchDiv.querySelector('.submit-match').addEventListener('click', () => submitMatch(match, matchDiv, groupName));
            container.appendChild(matchDiv);
        }
    }
    updateLeaderboard(group, groupName === 'A' ? 'leaderboard-a-side-body' : 'leaderboard-b-side-body');
}

function rebuildRoundRobin() {
    // Reset confirmation button at start of rebuild
    const confirmBtn = document.getElementById('confirm-knockout-btn');
    const readyMsg = document.getElementById('ready-message');
    if (confirmBtn) {
        confirmBtn.disabled = true;
        confirmBtn.style.cursor = 'not-allowed';
        confirmBtn.style.backgroundColor = '#ccc';
    }
    if (readyMsg) {
        readyMsg.textContent = 'Complete all matches to proceed to playoffs';
        readyMsg.style.color = '#666';
    }
    if (matchesA.length > 0) {
        const containerA = document.getElementById('group-a-matches-list');
        if (containerA) {
            containerA.innerHTML = '';
            matchesA.forEach((match) => {
                const matchDiv = document.createElement('div');
                matchDiv.className = 'match';
                
                if (match.winner) {
                    // Match already submitted - show result with Edit button
                    const score1 = match.score1 || 0;
                    const score2 = match.score2 || 0;
                    matchDiv.innerHTML = `
                        <span>${match.player1.name} ${score1} - ${score2} ${match.player2.name} - Winner: ${match.winner.name}${match.overtime ? ' (Overtime)' : ''}</span>
                        <button class="edit-match-btn">Edit</button>
                    `;
                    matchDiv.classList.add('completed');
                    matchDiv.querySelector('.edit-match-btn').addEventListener('click', () => startEditMatch(match, matchDiv, 'A'));
                } else {
                    // Match not played yet - show input fields
                    matchDiv.innerHTML = `
                        <span>${match.player1.name} vs ${match.player2.name}</span>
                        <div class="score-inputs">
                        <input type="number" class="score-input" placeholder="${match.player1.name} score" min="0">
                        <input type="number" class="score-input" placeholder="${match.player2.name} score" min="0">
                        </div>
                        <div class="overtime-container">
                        <label><input type="checkbox" class="overtime-check"> Overtime</label>
                        <button class="submit-match">Submit</button>
                        </div>
                    `;
                    matchDiv.querySelector('.submit-match').addEventListener('click', () => submitMatch(match, matchDiv, 'A'));
                }
                containerA.appendChild(matchDiv);
            });
            updateLeaderboard(groupA, 'leaderboard-a-side-body');
        }
    }
    
    if (matchesB.length > 0) {
        const containerB = document.getElementById('group-b-matches-list');
        if (containerB) {
            containerB.innerHTML = '';
            matchesB.forEach((match) => {
                const matchDiv = document.createElement('div');
                matchDiv.className = 'match';
                
                if (match.winner) {
                    // Match already submitted - show result with Edit button
                    const score1 = match.score1 || 0;
                    const score2 = match.score2 || 0;
                    matchDiv.innerHTML = `
                        <span>${match.player1.name} ${score1} - ${score2} ${match.player2.name} - Winner: ${match.winner.name}${match.overtime ? ' (Overtime)' : ''}</span>
                        <button class="edit-match-btn">Edit</button>
                    `;
                    matchDiv.classList.add('completed');
                    matchDiv.querySelector('.edit-match-btn').addEventListener('click', () => startEditMatch(match, matchDiv, 'B'));
                } else {
                    // Match not played yet - show input fields
                    matchDiv.innerHTML = `
                        <span>${match.player1.name} vs ${match.player2.name}</span>
                        <div class="score-inputs">
                        <input type="number" class="score-input" placeholder="${match.player1.name} score" min="0">
                        <input type="number" class="score-input" placeholder="${match.player2.name} score" min="0">
                        </div>
                        <div class="overtime-container">
                        <label><input type="checkbox" class="overtime-check"> Overtime</label>
                        <button class="submit-match">Submit</button>
                        </div>
                    `;
                    matchDiv.querySelector('.submit-match').addEventListener('click', () => submitMatch(match, matchDiv, 'B'));
                }
                containerB.appendChild(matchDiv);
            });
            updateLeaderboard(groupB, 'leaderboard-b-side-body');
        }
    }
}

function submitMatch(match, matchDiv, groupName) {
    const inputs = matchDiv.querySelectorAll('.score-input');
    const score1 = parseInt(inputs[0].value) || 0;
    const score2 = parseInt(inputs[1].value) || 0;
    if (score1 < 0 || score2 < 0) {
        alert('Scores cannot be negative.');
        return;
    }
    const overtime = matchDiv.querySelector('.overtime-check').checked;


    if (overtime) {
        if (Math.abs(score1 - score2) !== 1) {
            alert('Overtime games must have a score difference of exactly 1.');
            return;
        }
    } else {
        if (score1 === score2) {
            alert('Games cannot end in a draw. Check overtime if needed.');
            return;
        }
    }

    match.score1 = score1;
    match.score2 = score2;
    match.overtime = overtime;
    match.winner = score1 > score2 ? match.player1 : match.player2;

    // Update stats
    match.player1.goals += score1;
    match.player1.conceded += score2;
    match.player1.gd = match.player1.goals - match.player1.conceded;

    match.player2.goals += score2;
    match.player2.conceded += score1;
    match.player2.gd = match.player2.goals - match.player2.conceded;

    calculatePoints(match);
    matchDiv.innerHTML = `<span>${match.player1.name} ${score1} - ${score2} ${match.player2.name} - Winner: ${match.winner.name}${match.overtime ? ' (Overtime)' : ''}</span>`;
    matchDiv.classList.add('completed');
    updateLeaderboard(groupName === 'A' ? groupA : groupB, groupName === 'A' ? 'leaderboard-a-side-body' : 'leaderboard-b-side-body');
    if (groupName === 'A') {
        submittedMatchesA++;
        if (submittedMatchesA === matchesA.length) {
            checkAllSubmitted();
        }
    } else {
        submittedMatchesB++;
        if (submittedMatchesB === matchesB.length) {
            checkAllSubmitted();
        }
    }
    saveState();
}

function calculatePoints(match) {
    const winner = match.winner;
    const loser = match.winner === match.player1 ? match.player2 : match.player1;
    if (match.overtime) {
        winner.points += 2;
        loser.points += 1;
    } else {
        winner.points += 3;
        loser.points += 0;
    }
}

function checkAllSubmitted() {
    if (submittedMatchesA === matchesA.length && submittedMatchesB === matchesB.length) {
        // Enable the confirmation button
        const confirmBtn = document.getElementById('confirm-knockout-btn');
        const readyMsg = document.getElementById('ready-message');
        if (confirmBtn) {
            confirmBtn.disabled = false;
            confirmBtn.style.cursor = 'pointer';
            confirmBtn.style.backgroundColor = '#28a745';
        }
        if (readyMsg) {
            readyMsg.textContent = 'All matches completed! Ready to proceed to playoffs?';
            readyMsg.style.color = 'green';
        }
    }
}

function showLeaderboards() {
    groupA.sort((a, b) => b.points - a.points);
    groupB.sort((a, b) => b.points - a.points);
    displayLeaderboard(groupA, 'leaderboard-a-body');
    displayLeaderboard(groupB, 'leaderboard-b-body');
    document.getElementById('leaderboards').style.display = 'block';
}

function updateLeaderboard(group, tbodyId) {
    const sortedGroup = [...group].sort((a, b) => {
        if (b.points !== a.points) return b.points - a.points;
        if (b.gd !== a.gd) return b.gd - a.gd;
        return b.goals - a.goals;
    });
    let tbody = document.getElementById(tbodyId);
    if (!tbody) {
        const divId = tbodyId.replace('-body', '');
        const table = document.querySelector('#' + divId + ' table');
        if (table) {
            tbody = table.querySelector('tbody');
            if (!tbody) {
                tbody = document.createElement('tbody');
                tbody.id = tbodyId;
                table.appendChild(tbody);
            }
        } else {
            console.error('table not found for', tbodyId);
            return;
        }
    }
    // Only update if the tab is active
    //if (!document.getElementById('tab2').classList.contains('active')) return;
    tbody.innerHTML = '';
    sortedGroup.forEach(player => {
        const tr = document.createElement('tr');
        tr.innerHTML = `<td>${player.name}</td><td>${player.points}</td><td>${player.goals}</td><td>${player.gd}</td>`;
        tbody.appendChild(tr);
    });
}

function generateKnockout() {
    groupA.sort((a, b) => {
        if (b.points !== a.points) return b.points - a.points;
        if (b.gd !== a.gd) return b.gd - a.gd;
        return b.goals - a.goals;
    });
    groupB.sort((a, b) => {
        if (b.points !== a.points) return b.points - a.points;
        if (b.gd !== a.gd) return b.gd - a.gd;
        return b.goals - a.goals;
    });
    const topA = groupA.slice(0, 4);
    const topB = groupB.slice(0, 4);
    knockoutMatches = [
        { player1: topA[0], player2: topB[3], winner: null, overtime: false },
        { player1: topA[1], player2: topB[2], winner: null, overtime: false },
        { player1: topA[2], player2: topB[1], winner: null, overtime: false },
        { player1: topA[3], player2: topB[0], winner: null, overtime: false }
    ];
    displayRound('quarterfinals', knockoutMatches, 'quarterfinals-matches');
    document.getElementById('knockout').style.display = 'block';
    switchTab('tab3');
}

function displayRound(roundId, matches, containerId) {
    const container = document.getElementById(containerId);
    container.innerHTML = '';
    matches.forEach((match, index) => {
        const matchDiv = document.createElement('div');
        matchDiv.className = 'match';
        
        if (match.winner) {
            // Match already submitted - show result with Edit button
            const score1 = match.score1 || 0;
            const score2 = match.score2 || 0;
            matchDiv.innerHTML = `
                <span>${match.player1.name} ${score1} - ${score2} ${match.player2.name} - Winner: ${match.winner.name}${match.overtime ? ' (Overtime)' : ''}</span>
                <button class="edit-knockout-btn">Edit</button>
            `;
            matchDiv.classList.add('completed');
            matchDiv.querySelector('.edit-knockout-btn').addEventListener('click', () => startEditKnockoutMatch(match, matchDiv, roundId, index));
        } else {
            // Match not played yet - show input fields
            matchDiv.innerHTML = `
                <span>${match.player1.name} vs ${match.player2.name}</span>
                <div class="score-inputs">
                <input type="number" class="score-input" placeholder="${match.player1.name} score" min="0">
                <input type="number" class="score-input" placeholder="${match.player2.name} score" min="0">
                </div>
                <div class="overtime-container">
                <label><input type="checkbox" class="overtime-check"> Overtime</label>
                <button class="submit-knockout">Submit</button>
                </div>
            `;
            matchDiv.querySelector('.submit-knockout').addEventListener('click', () => submitKnockoutMatch(match, matchDiv, roundId, index));
        }
        container.appendChild(matchDiv);
    });
}

function submitKnockoutMatch(match, matchDiv, roundId, index) {
    const inputs = matchDiv.querySelectorAll('.score-input');
    const score1 = parseInt(inputs[0].value) || 0;
    const score2 = parseInt(inputs[1].value) || 0;
    const overtime = matchDiv.querySelector('.overtime-check').checked;

    if (overtime) {
        if (Math.abs(score1 - score2) !== 1) {
            alert('Overtime games must have a score difference of exactly 1.');
            return;
        }
    } else {
        if (score1 === score2) {
            alert('Games cannot end in a draw. Check overtime if needed.');
            return;
        }
    }

    match.score1 = score1;
    match.score2 = score2;
    match.overtime = overtime;
    match.winner = score1 > score2 ? match.player1 : match.player2;

    // Update stats for knockout? Maybe not necessary, but for consistency
    match.player1.goals += score1;
    match.player1.conceded += score2;
    match.player1.gd = match.player1.goals - match.player1.conceded;

    match.player2.goals += score2;
    match.player2.conceded += score1;
    match.player2.gd = match.player2.goals - match.player2.conceded;

    // Update display to show winner with Edit button
    matchDiv.innerHTML = `<span>${match.player1.name} ${score1} - ${score2} ${match.player2.name} - Winner: ${match.winner.name}${match.overtime ? ' (Overtime)' : ''}</span>
                          <button class="edit-knockout-btn">Edit</button>`;
    matchDiv.classList.add('completed');
    matchDiv.querySelector('.edit-knockout-btn').addEventListener('click', () => startEditKnockoutMatch(match, matchDiv, roundId, index));
    
    // Track submission and check if all matches in this round are done
    submittedKnockoutMatches++;
    checkRoundComplete(roundId);
    saveState();
}

function checkRoundComplete(roundId) {
    if (roundId === 'quarterfinals') {
        const allSubmitted = knockoutMatches.every(m => m.winner);
        if (allSubmitted) {
            // Enable the proceed button
            const proceedBtn = document.getElementById('proceed-next-round-btn');
            const knockoutMsg = document.getElementById('knockout-ready-message');
            if (proceedBtn) {
                proceedBtn.disabled = false;
                proceedBtn.style.cursor = 'pointer';
                proceedBtn.style.backgroundColor = '#28a745';
            }
            if (knockoutMsg) {
                knockoutMsg.textContent = 'All quarterfinal matches completed! Ready to proceed to semifinals?';
                knockoutMsg.style.color = 'green';
            }
        }
    } else if (roundId === 'semifinals') {
        const allSubmitted = knockoutMatches.every(m => m.winner);
        if (allSubmitted) {
            // Enable the proceed button
            const proceedBtn = document.getElementById('proceed-next-round-btn');
            const knockoutMsg = document.getElementById('knockout-ready-message');
            if (proceedBtn) {
                proceedBtn.disabled = false;
                proceedBtn.style.cursor = 'pointer';
                proceedBtn.style.backgroundColor = '#28a745';
            }
            if (knockoutMsg) {
                knockoutMsg.textContent = 'All semifinal matches completed! Ready to proceed to finals?';
                knockoutMsg.style.color = 'green';
            }
        }
    } else if (roundId === 'finals' || roundId === 'bronze') {
        const allSubmitted = knockoutMatches.every(m => m.winner);
        if (allSubmitted) {
            const proceedBtn = document.getElementById('proceed-next-round-btn');
            const knockoutMsg = document.getElementById('knockout-ready-message');
            if (proceedBtn) {
                proceedBtn.disabled = true;
                proceedBtn.style.cursor = 'not-allowed';
                proceedBtn.style.backgroundColor = '#ccc';
            }
            if (knockoutMsg) {
                knockoutMsg.textContent = 'Tournament Complete!';
                knockoutMsg.style.color = 'green';
            }
        }
    }
}

function proceedToNextRound() {
    if (knockoutRoundStage === 'quarterfinals') {
        const winners = knockoutMatches.map(m => m.winner);
        const losers = knockoutMatches.map(m => m.winner === m.player1 ? m.player2 : m.player1);
        const semis = [
            { player1: winners[0], player2: winners[3], winner: null, overtime: false },
            { player1: winners[1], player2: winners[2], winner: null, overtime: false }
        ];
        knockoutMatches = semis;
        knockoutRoundStage = 'semifinals';
        submittedKnockoutMatches = 0;
        
        // Reset proceed button
        const proceedBtn = document.getElementById('proceed-next-round-btn');
        const knockoutMsg = document.getElementById('knockout-ready-message');
        if (proceedBtn) {
            proceedBtn.disabled = true;
            proceedBtn.style.cursor = 'not-allowed';
            proceedBtn.style.backgroundColor = '#ccc';
        }
        if (knockoutMsg) {
            knockoutMsg.textContent = 'Complete all matches in this round';
            knockoutMsg.style.color = '#666';
        }
        
        document.getElementById('semifinals').style.display = 'block';
        displayRound('semifinals', semis, 'semifinals-matches');
        saveState();
    } else if (knockoutRoundStage === 'semifinals') {
        const winners = knockoutMatches.map(m => m.winner);
        const losers = knockoutMatches.map(m => m.winner === m.player1 ? m.player2 : m.player1);
        const final = { player1: winners[0], player2: winners[1], winner: null, overtime: false };
        const bronze = { player1: losers[0], player2: losers[1], winner: null, overtime: false };
        
        // Store finals and bronze for later
        knockoutMatches = [final, bronze];
        knockoutRoundStage = 'finals';
        submittedKnockoutMatches = 0;
        
        // Reset proceed button
        const proceedBtn = document.getElementById('proceed-next-round-btn');
        const knockoutMsg = document.getElementById('knockout-ready-message');
        if (proceedBtn) {
            proceedBtn.disabled = true;
            proceedBtn.style.cursor = 'not-allowed';
            proceedBtn.style.backgroundColor = '#ccc';
        }
        if (knockoutMsg) {
            knockoutMsg.textContent = 'Complete all matches in this round';
            knockoutMsg.style.color = '#666';
        }
        
        document.getElementById('finals').style.display = 'block';
        document.getElementById('bronze').style.display = 'block';
        displayRound('finals', [final], 'final-match');
        displayRound('bronze', [bronze], 'bronze-match');
        saveState();
    }
}

window.addEventListener('DOMContentLoaded',loadState);

function startEditMatch(match, matchDiv, groupName) {
    const score1 = match.score1 || 0;
    const score2 = match.score2 || 0;
    
    matchDiv.innerHTML = `
        <span>${match.player1.name} vs ${match.player2.name}</span>
        <div class="score-inputs">
        <input type="number" class="score-input" placeholder="${match.player1.name} score" min="0" value="${score1}">
        <input type="number" class="score-input" placeholder="${match.player2.name} score" min="0" value="${score2}">
        </div>
        <div class="overtime-container">
        <label><input type="checkbox" class="overtime-check" ${match.overtime ? 'checked' : ''}> Overtime</label>
        <button class="save-edit-match">Save</button>
        <button class="cancel-edit-match">Cancel</button>
        </div>
    `;
    matchDiv.classList.remove('completed');
    
    const oldScore1 = score1;
    const oldScore2 = score2;
    const oldOvertime = match.overtime;
    
    matchDiv.querySelector('.save-edit-match').addEventListener('click', () => 
        submitEditedMatch(match, matchDiv, groupName, oldScore1, oldScore2, oldOvertime)
    );
    
    matchDiv.querySelector('.cancel-edit-match').addEventListener('click', () => {
        // Rebuild the completed match display
        const group = groupName === 'A' ? groupA : groupB;
        const containerMatches = groupName === 'A' ? matchesA : matchesB;
        const matchIndex = containerMatches.indexOf(match);
        if (matchIndex !== -1) {
            rebuildRoundRobin();
        }
    });
}

function submitEditedMatch(match, matchDiv, groupName, oldScore1, oldScore2, oldOvertime) {
    const inputs = matchDiv.querySelectorAll('.score-input');
    const newScore1 = parseInt(inputs[0].value) || 0;
    const newScore2 = parseInt(inputs[1].value) || 0;
    if (newScore1 < 0 || newScore2 < 0) {
        alert('Scores cannot be negative.');
        return;
    }
    const newOvertime = matchDiv.querySelector('.overtime-check').checked;

    // Validation
    if (newOvertime) {
        if (Math.abs(newScore1 - newScore2) !== 1) {
            alert('Overtime games must have a score difference of exactly 1.');
            return;
        }
    } else {
        if (newScore1 === newScore2) {
            alert('Games cannot end in a draw. Check overtime if needed.');
            return;
        }
    }

    // Undo old stats
    match.player1.goals -= oldScore1;
    match.player1.conceded -= oldScore2;
    match.player2.goals -= oldScore2;
    match.player2.conceded -= oldScore1;

    // Undo old points
    const oldWinner = oldScore1 > oldScore2 ? match.player1 : match.player2;
    const oldLoser = oldScore1 > oldScore2 ? match.player2 : match.player1;
    
    if (oldOvertime) {
        oldWinner.points -= 2;
        oldLoser.points -= 1;
    } else {
        oldWinner.points -= 3;
    }

    // Apply new stats
    match.score1 = newScore1;
    match.score2 = newScore2;
    match.overtime = newOvertime;
    match.winner = newScore1 > newScore2 ? match.player1 : match.player2;

    match.player1.goals += newScore1;
    match.player1.conceded += newScore2;
    match.player1.gd = match.player1.goals - match.player1.conceded;

    match.player2.goals += newScore2;
    match.player2.conceded += newScore1;
    match.player2.gd = match.player2.goals - match.player2.conceded;

    // Calculate new points
    calculatePoints(match);

    // Update display
    matchDiv.innerHTML = `<span>${match.player1.name} ${newScore1} - ${newScore2} ${match.player2.name} - Winner: ${match.winner.name}${newOvertime ? ' (Overtime)' : ''}</span>
        <button class="edit-match-btn">Edit</button>`;
    matchDiv.classList.add('completed');
    matchDiv.querySelector('.edit-match-btn').addEventListener('click', () => startEditMatch(match, matchDiv, groupName));

    // Update leaderboard
    const group = groupName === 'A' ? groupA : groupB;
    const tbodyId = groupName === 'A' ? 'leaderboard-a-side-body' : 'leaderboard-b-side-body';
    updateLeaderboard(group, tbodyId);

    saveState();
}

function startEditKnockoutMatch(match, matchDiv, roundId, index) {
    const score1 = match.score1 || 0;
    const score2 = match.score2 || 0;
    
    matchDiv.innerHTML = `
        <span>${match.player1.name} vs ${match.player2.name}</span>
        <div class="score-inputs">
        <input type="number" class="score-input" placeholder="${match.player1.name} score" min="0" value="${score1}">
        <input type="number" class="score-input" placeholder="${match.player2.name} score" min="0" value="${score2}">
        </div>
        <div class="overtime-container">
        <label><input type="checkbox" class="overtime-check" ${match.overtime ? 'checked' : ''}> Overtime</label>
        <button class="save-edit-knockout">Save</button>
        <button class="cancel-edit-knockout">Cancel</button>
        </div>
    `;
    matchDiv.classList.remove('completed');
    
    const oldScore1 = score1;
    const oldScore2 = score2;
    const oldOvertime = match.overtime;
    
    matchDiv.querySelector('.save-edit-knockout').addEventListener('click', () => 
        submitEditedKnockoutMatch(match, matchDiv, roundId, index, oldScore1, oldScore2, oldOvertime)
    );
    
    matchDiv.querySelector('.cancel-edit-knockout').addEventListener('click', () => {
        // Rebuild the completed match display
        displayRound(roundId, knockoutMatches, 
            roundId === 'quarterfinals' ? 'quarterfinals-matches' :
            roundId === 'semifinals' ? 'semifinals-matches' :
            roundId === 'finals' ? 'final-match' : 'bronze-match'
        );
    });
}

function submitEditedKnockoutMatch(match, matchDiv, roundId, index, oldScore1, oldScore2, oldOvertime) {
    const inputs = matchDiv.querySelectorAll('.score-input');
    const newScore1 = parseInt(inputs[0].value) || 0;
    const newScore2 = parseInt(inputs[1].value) || 0;
    if (newScore1 < 0 || newScore2 < 0) {
        alert('Scores cannot be negative.');
        return;
    }
    const newOvertime = matchDiv.querySelector('.overtime-check').checked;

    // Validation
    if (newOvertime) {
        if (Math.abs(newScore1 - newScore2) !== 1) {
            alert('Overtime games must have a score difference of exactly 1.');
            return;
        }
    } else {
        if (newScore1 === newScore2) {
            alert('Games cannot end in a draw. Check overtime if needed.');
            return;
        }
    }

    // Undo old stats
    match.player1.goals -= oldScore1;
    match.player1.conceded -= oldScore2;
    match.player2.goals -= oldScore2;
    match.player2.conceded -= oldScore1;

    // Apply new stats
    match.score1 = newScore1;
    match.score2 = newScore2;
    match.overtime = newOvertime;
    match.winner = newScore1 > newScore2 ? match.player1 : match.player2;

    match.player1.goals += newScore1;
    match.player1.conceded += newScore2;
    match.player1.gd = match.player1.goals - match.player1.conceded;

    match.player2.goals += newScore2;
    match.player2.conceded += newScore1;
    match.player2.gd = match.player2.goals - match.player2.conceded;

    // Update display
    matchDiv.innerHTML = `<span>${match.player1.name} ${newScore1} - ${newScore2} ${match.player2.name} - Winner: ${match.winner.name}${newOvertime ? ' (Overtime)' : ''}</span>
        <button class="edit-knockout-btn">Edit</button>`;
    matchDiv.classList.add('completed');
    matchDiv.querySelector('.edit-knockout-btn').addEventListener('click', () => startEditKnockoutMatch(match, matchDiv, roundId, index));

    checkRoundComplete(roundId);
    saveState();
}