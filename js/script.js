// Variáveis globais
const gridSizeX = 10;
const gridSizeY = 10;

var posicaoX = 9;
var posicaoY = 4;

var vidas = 3;

var rios = [1, 3, 6, 8];
var balsa = [2, 4, 6, 8];
var direcao = [1, -1, 1, -1];


function setDefaults() {
    posicaoX = 9;
    posicaoY = 4;
    vidas = 3;
}

// Registro de eventos:

document.addEventListener('DOMContentLoaded', inicializaJogo);
document.addEventListener('keydown', processaTecla);

// Funções:

function removeVida() {
    vidas--;
    if (vidas === 0) {
        let ambiente = document.querySelector(".ambiente");
        ambiente.innerHTML = "";

        alert("Game Over");
        window.location.href = "index.html";
    }

    else {
        atualizaVidas();
    }
}

function criaGrid() {
    let ambiente = document.querySelector(".ambiente");

    for (let i = 0; i < gridSizeX; i++) {
        for (let j = 0; j < gridSizeY; j++) {
            let div = document.createElement("div");
            div.classList.add("bloco");
            div.classList.add("cinza");
            div.id = "bloco" + i + j;

            if (j == 0) {
                div.classList.add("left");
            }

            if (i == 0) {
                div.classList.add("top");
            }

            if (j == gridSizeY - 1) {
                div.classList.add("right");
            }

            if (i == gridSizeX - 1) {
                div.classList.add("bottom");
            }

            ambiente.appendChild(div);
        }
    }

}

function processaTecla(event) {
    let atual = document.querySelector("#bloco" + posicaoX + posicaoY);
    atual.classList.remove("vermelho");

    if (event.key == "ArrowDown") {
        let novaPosicao = document.querySelector("#bloco" + (posicaoX + 1) + posicaoY);

        if (posicaoX < (gridSizeX - 1) && !novaPosicao.classList.contains("azul")) {
            atual.classList.remove("jogador");
            novaPosicao.classList.add("jogador");
            posicaoX += 1;
        }

        else {
            atual.classList.add("vermelho");
            removeVida();
        }
    }

    else if (event.key == "ArrowRight") {
        let novaPosicao = document.querySelector("#bloco" + posicaoX + (posicaoY + 1));

        if (posicaoY < (gridSizeY - 1) && !novaPosicao.classList.contains("azul")) {
            atual.classList.remove("jogador");
            novaPosicao.classList.add("jogador");
            posicaoY += 1;
        }

        else {
            atual.classList.add("vermelho");
            removeVida();
        }
    }

    else if (event.key == "ArrowUp") {
        let novaPosicao = document.querySelector("#bloco" + (posicaoX - 1) + posicaoY);

        if (posicaoX > 0 && !novaPosicao.classList.contains("azul")) {
            atual.classList.remove("jogador");
            novaPosicao.classList.add("jogador");
            posicaoX -= 1;
        }

        else {
            atual.classList.add("vermelho");
            removeVida();
        }
    }

    else if (event.key == "ArrowLeft") {
        let novaPosicao = document.querySelector("#bloco" + posicaoX + (posicaoY - 1));

        if (posicaoY > 0 && !novaPosicao.classList.contains("azul")) {
            atual.classList.remove("jogador");
            novaPosicao.classList.add("jogador");
            posicaoY -= 1;
        }

        else {
            atual.classList.add("vermelho");
            removeVida();
        }
    }

}

function atualizaVidas() {
    let spanVidas = document.querySelector("#vidas");
    spanVidas.innerText = vidas;
}

function inicializaJogo() {

    recarregaPagina();

    setDefaults();
    criaGrid();
    setInterval(movimentaBalsa, 1000);

    // Criar jogador.
    let jogador = document.querySelector("#bloco" + posicaoX + posicaoY);
    jogador.classList.add("jogador");

    // Criar rios.
    rios.forEach((rio, cont_rio) => {
        for (let i = 0; i < gridSizeX; i++) {
            let elem = document.querySelector("#bloco" + rio + i);
            elem.classList.remove("cinza");
            if (balsa[cont_rio] == i) {
                elem.classList.add("amarelo");
            } else {
                elem.classList.add("azul");
            }
        }
    });

    atualizaVidas();
}

function recarregaPagina() {
    // Verifica se veio do login (sessionStorage é limpo ao recarregar)
    const sessaoAtiva = sessionStorage.getItem('sessaoJogo');

    if (!sessaoAtiva) {
        // Se não há sessão ativa, volta para o login
        localStorage.removeItem('nomeJogador');
        window.location.href = 'index.html';
        return;
    }

    // Remove o sinalizador para que ao recarregar, volte ao login
    sessionStorage.removeItem('sessaoJogo');
}

function movimentaBalsa() {
    rios.forEach((rio, index) => {
        let balsaAtual = document.querySelector("#bloco" + rio + balsa[index]);

        if (direcao[index] == 1) {
            balsa[index] += 1;
            if (balsa[index] == gridSizeY - 1) {
                direcao[index] = -1;
            }
        } else {
            balsa[index] -= 1;
            if (balsa[index] == 0) {
                direcao[index] = 1;
            }
        }
        let balsaNova = document.querySelector("#bloco" + rio + balsa[index]);
        balsaAtual.classList.remove("amarelo");
        balsaAtual.classList.add("azul");
        balsaNova.classList.remove("azul");
        balsaNova.classList.add("amarelo");
    });
}