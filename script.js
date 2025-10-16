const senhaInput = document.getElementById("senha");
const feedback = document.getElementById("feedback");
const progressBar = document.getElementById("progress-bar");
const progressText = document.getElementById("progress-text");
const historyList = document.getElementById("history-list");
const desistirBtn = document.getElementById("desistir-btn");
const resetBtn = document.getElementById("reset-btn");
const timerDisplay = document.getElementById("timer");
const scoreDisplay = document.getElementById("score");

// Sons de feedback (usando Web Audio API para criar sons simples)
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
function playSound(frequency, duration, type = 'sine') {
  const oscillator = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();
  oscillator.connect(gainNode);
  gainNode.connect(audioCtx.destination);
  oscillator.frequency.value = frequency;
  oscillator.type = type;
  gainNode.gain.setValueAtTime(0.3, audioCtx.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);
  oscillator.start(audioCtx.currentTime);
  oscillator.stop(audioCtx.currentTime + duration);
}

// Sequência de regras absurdas e sem dicas
const rules = [
  {
    msg: "Digite pelo menos 8 caracteres (sem sequências repetidas)",
    validate: pwd => pwd.length >= 8 && !/(.)\1{2,}/.test(pwd),
    comment: "✅ Passou! Pelo menos não é '12345678' 🎉",
    failMessage: "Muito preguiçoso 😏"
  },
  {
    msg: "Inclua pelo menos uma letra maiúscula",
    validate: pwd => /[A-Z]/.test(pwd),
    comment: "✅ Passou! CAPS LOCK não tá quebrado! 🔥",
    failMessage: "Letra maiúscula, lembra? 🙄"
  },
  {
    msg: "Inclua pelo menos um número",
    validate: pwd => /[0-9]/.test(pwd),
    comment: "✅ Passou! Matemática básica OK! 🧮",
    failMessage: "Sem números não dá 😬"
  },
  {
    msg: "Inclua um símbolo especial (!@#$%)",
    validate: pwd => /[!@#$%^&*(),.?":{}|<>]/.test(pwd),
    comment: "✅ Passou! Shift + número = sucesso! 💪",
    failMessage: "Símbolo, lembra? 😏"
  },
  {
    msg: "Inclua pelo menos um emoji",
    validate: pwd => (pwd.match(/\p{Extended_Pictographic}/gu) || []).length > 0,
    comment: "✅ Passou! Emoji gang! 🎨",
    failMessage: "Emoji amigo, só isso 😜"
  },
  {
    msg: "Inclua a bandeira da Itália 🇮🇹",
    validate: pwd => pwd.includes("🇮🇹"),
    comment: "✅ Passou! Mamma mia! 🍝",
    failMessage: "Não, não é essa bandeira 🙄"
  },
  {
    msg: "Inclua pelo menos um símbolo matemático (+, -, ×, ÷)",
    validate: pwd => /[+\-×÷]/.test(pwd),
    comment: "✅ Passou! Einstein ficaria orgulhoso! 🧠",
    failMessage: "Matemática! Qualquer um desses símbolos 😏"
  },
  {
    msg: "Recite uma palavra de um poema famoso",
    validate: pwd => /amor|vida|vento|lua|estrela|sonho|mar|céu|flor/i.test(pwd),
    comment: "✅ Passou! Poeta das internets! 📜",
    failMessage: "Palavra poética é o mínimo 😜"
  },
  {
    msg: "Inclua um periférico de computador",
    validate: pwd => /mouse|teclado|monitor|impressora|webcam|fone|microfone/i.test(pwd),
    comment: "✅ Passou! Hardware expert! 🖥️",
    failMessage: "Você nem conhece hardware? 🙄"
  },
  {
    msg: "Inclua um planeta do sistema solar",
    validate: pwd => /Mercúrio|Vênus|Terra|Marte|Júpiter|Saturno|Urano|Netuno/i.test(pwd),
    comment: "✅ Passou! Astronauta confirmado! 🚀",
    failMessage: "Planeta real, por favor 😏"
  },
  {
    msg: "Inclua um sistema operacional (Windows, Linux, macOS)",
    validate: pwd => /Windows|Linux|macOS|Ubuntu|Debian|Fedora/i.test(pwd),
    comment: "✅ Passou! Nerd detectado! 💻",
    failMessage: "Escolha um sistema operacional de verdade 🙄"
  },
  {
    msg: "Inclua uma matéria escolar",
    validate: pwd => /Matemática|História|Química|Física|Geografia|Biologia|Português/i.test(pwd),
    comment: "✅ Passou! Estudante exemplar! 📚",
    failMessage: "Matéria escolar real, lembra? 😏"
  },
  {
    msg: "Inclua o ano em que JavaScript foi inventado",
    validate: pwd => pwd.includes("1995"),
    comment: "✅ Passou! História da programação! 🎓",
    failMessage: "Ano correto, por favor! 😜"
  },
  {
    msg: "Inclua o nome de um meme famoso",
    validate: pwd => /doge|pepe|trollface|stonks|success kid|grumpy cat|nyan/i.test(pwd),
    comment: "✅ Passou! Cultura de internet! 😹",
    failMessage: "Cadê o meme? Você vive em 1990? 🙄"
  },
  {
    msg: "Inclua um trocadilho ruim",
    validate: pwd => /pavê|pacomê|calcio|calada|osso|piadoca/i.test(pwd),
    comment: "✅ Passou! Humor de tiozão ativado! 😂",
    failMessage: "Cadê o trocadilho ruim? 😏"
  },
  {
    msg: "Inclua uma palavra engraçada",
    validate: pwd => /banana|pizza|unicornio|trololo|nhac|blerg|derp/i.test(pwd),
    comment: "✅ Passou! Comédia pura! 🤣",
    failMessage: "Quer divertido, não invente 🙄"
  },
  {
    msg: "A senha deve ter pelo menos 3 emojis diferentes",
    validate: pwd => {
      const emojis = pwd.match(/\p{Extended_Pictographic}/gu) || [];
      return new Set(emojis).size >= 3;
    },
    comment: "✅ Passou! Colecionador de emojis! 🎭",
    failMessage: "3 emojis DIFERENTES! Não repita! 😤"
  },
  {
    msg: "Inclua um palíndromo (ex: ovo, radar, arara)",
    validate: pwd => /ovo|radar|arara|osso|asa|ana|bob|ele|ala/i.test(pwd),
    comment: "✅ Passou! Gênio dos palíndromos! 🔄",
    failMessage: "Palíndromo, meu amigo! 😜"
  },
  {
    msg: "Digite 'mega' seguido de um número primo",
    validate: pwd => /mega2|mega3|mega5|mega7|mega11|mega13|mega17/i.test(pwd),
    comment: "✅ Passou! Matemático de elite! 🎯",
    failMessage: "MEGA + número primo! Tenta de novo! 🤔"
  },
  {
    msg: "Inclua uma linguagem de programação",
    validate: pwd => /python|javascript|java|ruby|go|rust|php|swift|kotlin/i.test(pwd),
    comment: "✅ Passou! Programador raiz! 👨‍💻",
    failMessage: "Linguagem de programação, por favor! 😏"
  },
  {
    msg: "DESAFIO FINAL: A senha deve ter mais de 100 caracteres!",
    validate: pwd => pwd.length > 100,
    comment: "🎉🎊 PARABÉNS! Você é INSANO! SENHA ACEITA! 🏆🔥",
    failMessage: "Ainda faltam caracteres... continue! �"
  }
];

let state = { 
  currentIndex: 0, 
  history: [], 
  startTime: Date.now(),
  score: 0,
  attempts: 0
};

// Easter eggs e mensagens especiais
const easterEggs = {
  "🖕": "🖕 Seu mal educado! Assim você me ofende... 😏",
  "senha123": "🤦‍♂️ Sério? 'senha123'? Você pode fazer melhor que isso!",
  "admin": "🚨 Hackerman detected! Mas não vai funcionar aqui não... 😎",
  "password": "🙄 Criatividade level: 0",
  "123456": "😂 A senha mais usada do mundo! Parabéns pela originalidade!",
  "qwerty": "⌨️ Olha, você descobriu o teclado! Agora tenta usar direito...",
};

// Timer
let timerInterval;
function startTimer() {
  timerInterval = setInterval(() => {
    const elapsed = Math.floor((Date.now() - state.startTime) / 1000);
    const minutes = Math.floor(elapsed / 60);
    const seconds = elapsed % 60;
    if (timerDisplay) {
      timerDisplay.textContent = `⏱️ ${minutes}:${seconds.toString().padStart(2, '0')}`;
    }
  }, 1000);
}

// Mostra a regra atual
function showCurrentRule() {
  if (state.currentIndex >= rules.length) return;
  
  feedback.innerHTML = `<span class="rule-emoji">🔒</span> <span class="rule-msg">${rules[state.currentIndex].msg}</span>`;
  feedback.className = 'feedback';
  
  if (progressBar) {
    progressBar.value = state.currentIndex;
    progressBar.max = rules.length;
  }
  
  if (progressText) {
    progressText.textContent = `${state.currentIndex}/${rules.length} regras completadas`;
  }
  
  if (historyList) {
    historyList.innerHTML = state.history
      .map((h, i) => `<li class='${h.pass ? "pass" : "fail"}'>${i + 1}. ${h.msg} ${h.pass ? '✅' : '❌'}</li>`)
      .join("");
  }
  
  if (scoreDisplay) {
    scoreDisplay.textContent = `🏆 Pontuação: ${state.score}`;
  }
}

// Checa se o usuário cumpriu a regra atual
function checkCurrentRule(pwd) {
  state.attempts++;
  
  // Easter eggs
  for (const [key, msg] of Object.entries(easterEggs)) {
    if (pwd.toLowerCase().includes(key.toLowerCase())) {
      feedback.innerHTML = `<span class='easter-egg'>${msg}</span>`;
      feedback.className = 'feedback easter-egg';
      playSound(200, 0.3, 'square');
      return;
    }
  }
  
  if (state.currentIndex >= rules.length) return;

  const currentRule = rules[state.currentIndex];
  const passed = currentRule.validate(pwd, state);

  state.history[state.currentIndex] = { msg: currentRule.msg, pass: passed };
  
  if (historyList) {
    historyList.innerHTML = state.history
      .map((h, i) => `<li class='${h.pass ? "pass" : "fail"}'>${i + 1}. ${h.msg} ${h.pass ? '✅' : '❌'}</li>`)
      .join("");
  }

  if (passed) {
    feedback.innerHTML = `<span class='pass'>${currentRule.comment}</span>`;
    feedback.className = 'feedback pass';
    playSound(523.25, 0.2); // C5
    state.currentIndex++;
    state.score += 100;
    
    if (progressBar) {
      progressBar.value = state.currentIndex;
    }
    
    if (progressText) {
      progressText.textContent = `${state.currentIndex}/${rules.length} regras completadas`;
    }
    
    if (scoreDisplay) {
      scoreDisplay.textContent = `🏆 Pontuação: ${state.score}`;
    }
    
    if (state.currentIndex < rules.length) {
      setTimeout(showCurrentRule, 1200);
    } else {
      clearInterval(timerInterval);
      const elapsed = Math.floor((Date.now() - state.startTime) / 1000);
      const bonus = Math.max(0, 1000 - elapsed * 5);
      state.score += bonus;
      setTimeout(() => {
        feedback.innerHTML = `<span class='victory'>🎉🎊 PARABÉNS! 🎊🎉<br>Você completou todas as regras absurdas!<br>⏱️ Tempo: ${elapsed}s | 🏆 Score: ${state.score}<br>🔥 Você é uma LENDA! 🔥</span>`;
        feedback.className = 'feedback victory';
        playSound(659.25, 0.5); // E5
        setTimeout(() => playSound(783.99, 0.5), 200); // G5
        setTimeout(() => playSound(1046.50, 0.8), 400); // C6
      }, 1200);
    }
  } else {
    if (currentRule.failMessage) {
      feedback.innerHTML = `<span class='fail'>${currentRule.failMessage}</span>`;
      feedback.className = 'feedback fail';
      playSound(130.81, 0.3, 'sawtooth'); // C3
    }
  }
}

// Evento em tempo real
senhaInput.addEventListener("input", (e) => {
  checkCurrentRule(e.target.value);
});

// Botão desistir
if (desistirBtn) {
  desistirBtn.addEventListener("click", () => {
    const quitterMessages = [
      "Desistiu? Sério? 😂 Vai estudar!",
      "Fraco! Tenta de novo, vai! 💪",
      "Perdedor! Brincadeira... ou não 😏",
      "Covardia! Mas tudo bem, começar de novo! 🔄"
    ];
    const randomMsg = quitterMessages[Math.floor(Math.random() * quitterMessages.length)];
    feedback.innerHTML = `<span class='fail'>${randomMsg}</span>`;
    feedback.className = 'feedback fail';
    playSound(100, 0.5, 'sawtooth');
    senhaInput.value = "";
    clearInterval(timerInterval);
    state = { currentIndex: 0, history: [], startTime: Date.now(), score: 0, attempts: 0 };
    if (progressBar) progressBar.value = 0;
    if (historyList) historyList.innerHTML = "";
    setTimeout(() => {
      showCurrentRule();
      startTimer();
    }, 1500);
  });
}

// Botão reset
if (resetBtn) {
  resetBtn.addEventListener("click", () => {
    senhaInput.value = "";
    clearInterval(timerInterval);
    state = { currentIndex: 0, history: [], startTime: Date.now(), score: 0, attempts: 0 };
    if (progressBar) progressBar.value = 0;
    if (historyList) historyList.innerHTML = "";
    showCurrentRule();
    startTimer();
  });
}

// Mostra a primeira regra ao carregar
showCurrentRule();
startTimer();
