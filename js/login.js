// Consulta o formulário.
const form = document.querySelector("form");

// Adiciona evento de submit.

form.addEventListener('submit', function (evento) {
    evento.preventDefault();

    const nomeJogador = document.getElementById('jogador').value;

    if (nomeJogador.trim() !== '') {
        localStorage.setItem('nomeJogador', nomeJogador);
        // Define sinalizador de sessão para permitir carregar o jogo uma vez
        sessionStorage.setItem('sessaoJogo', 'true');
        window.location.href = 'game.html';
    }
})