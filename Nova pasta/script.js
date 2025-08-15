document.addEventListener('DOMContentLoaded', () => {
    // --- DOM Elements ---
    const petImage = document.getElementById('pet-image');
    const petNameEl = document.getElementById('pet-name');

    const hungerBar = document.getElementById('hunger-bar');
    const hungerText = document.getElementById('hunger-text');
    const happinessBar = document.getElementById('happiness-bar');
    const happinessText = document.getElementById('happiness-text');
    const energyBar = document.getElementById('energy-bar');
    const energyText = document.getElementById('energy-text');
    const hygieneBar = document.getElementById('hygiene-bar');
    const hygieneText = document.getElementById('hygiene-text');

    const feedBtn = document.getElementById('feed-btn');
    const playBtn = document.getElementById('play-btn');
    const cleanBtn = document.getElementById('clean-btn');
    const sleepBtn = document.getElementById('sleep-btn');

    const petLevelEl = document.getElementById('pet-level');
    const xpBar = document.getElementById('xp-bar');
    const xpText = document.getElementById('xp-text');

    const messageBox = document.getElementById('message-box');
    const messageText = document.getElementById('message-text');
    const closeMessageBtn = document.getElementById('close-message-btn');
    const themeToggleBtn = document.getElementById('theme-toggle-btn');
    
    // Elementos do minijogo
    const mainGameContainer = document.querySelector('.game-container');
    const minigameContainer = document.getElementById('minigame-container');
    const minigameStartBtn = document.getElementById('minigame-start-btn');
    const minigameEndBtn = document.getElementById('minigame-end-btn');
    const gameArea = document.getElementById('game-area');
    const minigameTimerEl = document.getElementById('minigame-timer');
    const minigameScoreEl = document.getElementById('minigame-score');


    // --- Variáveis de Estado do Pet ---
    let pet = {
        name: 'Buddy',
        hunger: 100,
        happiness: 100,
        energy: 100,
        hygiene: 100,
        level: 1,
        xp: 0,
        xpToNextLevel: 100
    };

    const decayRates = {
        hunger: 0.5,
        happiness: 0.3,
        energy: 0.8,
        hygiene: 0.2
    };

    const actionEffects = {
        play: { hunger: -10, happiness: +30, energy: -20, hygiene: -10, xp: 25 },
        clean: { hunger: -5, happiness: +10, energy: -5, hygiene: +40, xp: 20 },
        sleep: { hunger: -10, happiness: +10, energy: +50, hygiene: -5, xp: 10 }
    };

    let gameInterval = null;

    // --- Variáveis e Funções do Minijogo ---
    const FRUITS = ['🍎', '🍌', '🍇', '🍉', '🍓', '🍍'];
    const GAME_DURATION = 30; // segundos
    let minigameState = {
        score: 0,
        timer: GAME_DURATION,
        interval: null,
        fruitInterval: null
    };

    function startMinigame() {
        minigameStartBtn.classList.add('hidden');
        minigameEndBtn.classList.remove('hidden');
        
        minigameState.score = 0;
        minigameState.timer = GAME_DURATION;
        minigameScoreEl.textContent = minigameState.score;
        minigameTimerEl.textContent = `${minigameState.timer}s`;
        gameArea.innerHTML = '';
        
        minigameState.interval = setInterval(() => {
            minigameState.timer--;
            minigameTimerEl.textContent = `${minigameState.timer}s`;
            if (minigameState.timer <= 0) {
                endMinigame();
            }
        }, 1000);
        
        minigameState.fruitInterval = setInterval(createFruit, 700);
    }

    function endMinigame() {
        clearInterval(minigameState.interval);
        clearInterval(minigameState.fruitInterval);
        gameArea.innerHTML = ''; // Remove todas as frutas restantes

        const hungerIncrease = clamp(minigameState.score * 5, 0, 100);
        const happinessIncrease = clamp(minigameState.score * 3, 0, 100);
        const xpEarned = minigameState.score * 2;
        
        pet.hunger = clamp(pet.hunger + hungerIncrease, 0, 100);
        pet.happiness = clamp(pet.happiness + happinessIncrease, 0, 100);
        pet.xp += xpEarned;
        checkLevelUp();
        
        updateUI();
        
        showMessage(`Fim de jogo! Você alimentou ${minigameState.score} frutas. ${pet.name} recebeu +${hungerIncrease} de Fome e +${happinessIncrease} de Felicidade, e +${xpEarned} de XP!`);
        
        minigameContainer.classList.add('hidden');
        mainGameContainer.classList.remove('hidden');
        minigameStartBtn.classList.remove('hidden');
        minigameEndBtn.classList.add('hidden');
    }

    function createFruit() {
        const fruit = document.createElement('div');
        fruit.classList.add('fruit');
        fruit.textContent = FRUITS[Math.floor(Math.random() * FRUITS.length)];
        
        const gameAreaRect = gameArea.getBoundingClientRect();
        const maxX = gameAreaRect.width - 50;
        const maxY = gameAreaRect.height - 50;

        const randomX = Math.random() * maxX;
        const randomY = Math.random() * maxY;
        
        fruit.style.left = `${randomX}px`;
        fruit.style.top = `${randomY}px`;
        
        fruit.addEventListener('click', () => {
            minigameState.score++;
            minigameScoreEl.textContent = minigameState.score;
            fruit.remove();
        });
        
        gameArea.appendChild(fruit);

        setTimeout(() => {
            if (gameArea.contains(fruit)) {
                fruit.remove();
            }
        }, 2000);
    }
    
    // --- Funções Auxiliares ---

    function showMessage(message) {
        messageText.textContent = message;
        messageBox.style.display = 'flex';
    }

    function hideMessage() {
        messageBox.style.display = 'none';
    }

    function clamp(value, min, max) {
        return Math.max(min, Math.min(value, max));
    }

    function updateUI() {
        hungerBar.style.width = `${pet.hunger}%`;
        hungerText.textContent = `${Math.round(pet.hunger)}%`;
        hungerBar.style.backgroundColor = getStatusColor(pet.hunger);

        happinessBar.style.width = `${pet.happiness}%`;
        happinessText.textContent = `${Math.round(pet.happiness)}%`;
        happinessBar.style.backgroundColor = getStatusColor(pet.happiness);

        energyBar.style.width = `${pet.energy}%`;
        energyText.textContent = `${Math.round(pet.energy)}%`;
        energyBar.style.backgroundColor = getStatusColor(pet.energy);

        hygieneBar.style.width = `${pet.hygiene}%`;
        hygieneText.textContent = `${Math.round(pet.hygiene)}%`;
        hygieneBar.style.backgroundColor = getStatusColor(pet.hygiene);

        petLevelEl.textContent = pet.level;
        const xpPercentage = (pet.xp / pet.xpToNextLevel) * 100;
        xpBar.style.width = `${xpPercentage}%`;
        xpText.textContent = `${pet.xp}/${pet.xpToNextLevel} XP`;

        if (pet.hunger <= 50 || pet.happiness <= 50 || pet.energy <= 50 || pet.hygiene <= 50) {
            petImage.src = "./img/coalatriste.webp";
        } else {
            petImage.src = "./img/coalafeliz.webp";
        }

        playBtn.disabled = pet.energy < 20;
        feedBtn.disabled = pet.hunger > 90;
        sleepBtn.disabled = pet.energy > 80;
        cleanBtn.disabled = pet.hygiene > 90;
    }

    function getStatusColor(percentage) {
        if (percentage > 70) return '#4caf50';
        if (percentage > 30) return '#ffeb3b';
        return '#f44336';
    }
    
    function applyActionEffects(effects) {
        for (const stat in effects) {
            if (pet.hasOwnProperty(stat) && stat !== 'xp') {
                pet[stat] = clamp(pet[stat] + effects[stat], 0, 100);
            }
        }
        if (effects.xp) {
            pet.xp += effects.xp;
            checkLevelUp();
        }
        updateUI();
    }
    
    function checkLevelUp() {
        if (pet.xp >= pet.xpToNextLevel) {
            pet.level++;
            pet.xp -= pet.xpToNextLevel;
            pet.xpToNextLevel = Math.round(pet.xpToNextLevel * 1.5);
            
            showMessage(`Parabéns! ${pet.name} subiu para o Nível ${pet.level}!`);
            
            pet.hunger = clamp(pet.hunger + 15, 0, 100);
            pet.happiness = clamp(pet.happiness + 15, 0, 100);
            pet.energy = clamp(pet.energy + 15, 0, 100);
            pet.hygiene = clamp(pet.hygiene + 15, 0, 100);
        }
    }

    function timeProgression() {
        pet.hunger = clamp(pet.hunger - decayRates.hunger, 0, 100);
        pet.happiness = clamp(pet.happiness - decayRates.happiness, 0, 100);
        pet.energy = clamp(pet.energy - decayRates.energy, 0, 100);
        pet.hygiene = clamp(pet.hygiene - decayRates.hygiene, 0, 100);

        updateUI();
        checkPetStatus();
    }

    function checkPetStatus() {
        if (pet.hunger <= 0) {
            showMessage(`${pet.name} está faminto! Alimente-o logo!`);
            pet.happiness = clamp(pet.happiness - 0.5, 0, 100);
        }
        if (pet.happiness <= 0) {
            showMessage(`${pet.name} está muito triste! Brinque com ele!`);
            pet.energy = clamp(pet.energy - 0.5, 0, 100);
        }
        if (pet.energy <= 0) {
            showMessage(`${pet.name} está exausto! Ele precisa dormir!`);
            pet.happiness = clamp(pet.happiness - 0.5, 0, 100);
        }
        if (pet.hygiene <= 0) {
            showMessage(`${pet.name} está sujo! Dê um banho nele!`);
            pet.happiness = clamp(pet.happiness - 0.5, 0, 100);
        }
    }
    
    // --- Funções para o Tema ---
    function toggleTheme() {
        document.body.classList.toggle('dark-mode');
        if (document.body.classList.contains('dark-mode')) {
            themeToggleBtn.innerHTML = '<span>🌙</span>';
            localStorage.setItem('theme', 'dark');
        } else {
            themeToggleBtn.innerHTML = '<span>☀️</span>';
            localStorage.setItem('theme', 'light');
        }
    }

    function initializeTheme() {
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme === 'dark') {
            document.body.classList.add('dark-mode');
            themeToggleBtn.innerHTML = '<span>🌙</span>';
        } else {
            document.body.classList.remove('dark-mode');
            themeToggleBtn.innerHTML = '<span>☀️</span>';
        }
    }

    // --- Inicialização ---
    function initializeGame() {
        petNameEl.style.display = 'none';
        updateUI();
        gameInterval = setInterval(timeProgression, 1000);
        initializeTheme();
    }

    // --- Event Listeners ---
    // O botão de "Alimentar" agora abre o minijogo
    feedBtn.addEventListener('click', () => {
        if (pet.hunger > 90) {
            showMessage(`${pet.name} não está com fome agora. O jogo não será iniciado.`);
            return;
        }
        mainGameContainer.classList.add('hidden');
        minigameContainer.classList.remove('hidden');
    });

    playBtn.addEventListener('click', () => applyActionEffects(actionEffects.play));
    cleanBtn.addEventListener('click', () => applyActionEffects(actionEffects.clean));
    sleepBtn.addEventListener('click', () => applyActionEffects(actionEffects.sleep));
    
    themeToggleBtn.addEventListener('click', toggleTheme);
    minigameStartBtn.addEventListener('click', startMinigame);
    minigameEndBtn.addEventListener('click', endMinigame);

    closeMessageBtn.addEventListener('click', hideMessage);
    messageBox.addEventListener('click', (e) => {
        if (e.target === messageBox) {
            hideMessage();
        }
    });

    initializeGame();
});