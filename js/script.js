// Variáveis globais
const gridSizeX = 10;
const gridSizeY = 10;

var posicaoX = 9;
var posicaoY = 4;

var vidas = 3;

var asfalto = [5, 6, 7, 8];
var carros = [2, 4, 6, 8];
var direcao = [1, -1, 1, -1];
var bloqueado = false;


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
    bloqueado = true;
    vidas--;
    atualizaVidas();

    if (vidas === 0) {
        // Pequeno delay para ver a caveira antes do Game Over
        setTimeout(() => {
            let ambiente = document.querySelector(".ambiente");
            ambiente.innerHTML = "";
            alert("Game Over");
            window.location.href = "index.html";
        }, 500);
    } else {
        // Respawn automático após 1 segundo
        setTimeout(respawn, 1000);
    }
}

function respawn() {
    // Limpa a caveira de qualquer lugar do grid
    let caveira = document.querySelector(".caveira");
    if (caveira) {
        caveira.classList.remove("caveira");
    }

    // Reseta posição
    posicaoX = 9;
    posicaoY = 4;

    // Recoloca o jogador
    let blocoNovo = document.querySelector("#bloco" + posicaoX + posicaoY);
    blocoNovo.classList.add("jogador");

    bloqueado = false;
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
    if (bloqueado) return;

    let atual = document.querySelector("#bloco" + posicaoX + posicaoY);
    atual.classList.remove("vermelho");

    // Lista de todas as classes de direção do sapo para facilitar a limpeza
    const classesSapo = ["jogador", "jogador-baixo", "jogador-esquerda", "jogador-direita"];

    // Função auxiliar para colocar a caveira na posição correta (offset)
    function spawnCaveira(x, y) {
        let skullX = x - 1;
        if (skullX < 0) skullX = x + 1; // Se morrer no topo, aparece embaixo
        let blocoCaveira = document.querySelector("#bloco" + skullX + y);
        if (blocoCaveira) blocoCaveira.classList.add("caveira");
    }

    if (event.key == "ArrowDown") {
        if (posicaoX < (gridSizeX - 1)) {
            let novaPosicao = document.querySelector("#bloco" + (posicaoX + 1) + posicaoY);

            if (novaPosicao.classList.contains("asfalto")) {
                let temVeiculo = novaPosicao.classList.contains("carro") ||
                    novaPosicao.classList.contains("carro2") ||
                    novaPosicao.classList.contains("caminhao-frente") ||
                    novaPosicao.classList.contains("caminhao-tras") ||
                    novaPosicao.classList.contains("trator") ||
                    novaPosicao.classList.contains("amarelo");

                if (temVeiculo) {
                    atual.classList.remove(...classesSapo);
                    // Não põe caveira no veículo, põe no offset
                    spawnCaveira(posicaoX + 1, posicaoY);

                    posicaoX += 1; // Atualiza lógica para o bloco da morte (mas sem visual)
                    removeVida();
                } else {
                    atual.classList.remove(...classesSapo);
                    novaPosicao.classList.add("jogador-baixo");
                    posicaoX += 1;
                }
            } else {
                atual.classList.remove(...classesSapo);
                novaPosicao.classList.add("jogador-baixo");
                posicaoX += 1;
            }
        }
    }

    else if (event.key == "ArrowRight") {
        if (posicaoY < (gridSizeY - 1)) {
            let novaPosicao = document.querySelector("#bloco" + posicaoX + (posicaoY + 1));
            if (novaPosicao.classList.contains("asfalto")) {
                let temVeiculo = novaPosicao.classList.contains("carro") ||
                    novaPosicao.classList.contains("carro2") ||
                    novaPosicao.classList.contains("caminhao-frente") ||
                    novaPosicao.classList.contains("caminhao-tras") ||
                    novaPosicao.classList.contains("trator") ||
                    novaPosicao.classList.contains("amarelo");
                if (temVeiculo) {
                    atual.classList.remove(...classesSapo);
                    spawnCaveira(posicaoX, posicaoY + 1);
                    posicaoY += 1;
                    removeVida();
                } else {
                    atual.classList.remove(...classesSapo);
                    novaPosicao.classList.add("jogador-direita");
                    posicaoY += 1;
                }
            } else {
                atual.classList.remove(...classesSapo);
                novaPosicao.classList.add("jogador-direita");
                posicaoY += 1;
            }
        }
    }

    else if (event.key == "ArrowUp") {
        if (posicaoX > 0) {
            let novaPosicao = document.querySelector("#bloco" + (posicaoX - 1) + posicaoY);
            if (novaPosicao.classList.contains("asfalto")) {
                let temVeiculo = novaPosicao.classList.contains("carro") ||
                    novaPosicao.classList.contains("carro2") ||
                    novaPosicao.classList.contains("caminhao-frente") ||
                    novaPosicao.classList.contains("caminhao-tras") ||
                    novaPosicao.classList.contains("trator") ||
                    novaPosicao.classList.contains("amarelo");
                if (temVeiculo) {
                    atual.classList.remove(...classesSapo);
                    spawnCaveira(posicaoX - 1, posicaoY);
                    posicaoX -= 1;
                    removeVida();
                } else {
                    atual.classList.remove(...classesSapo);
                    novaPosicao.classList.add("jogador");
                    posicaoX -= 1;
                }
            } else {
                atual.classList.remove(...classesSapo);
                novaPosicao.classList.add("jogador");
                posicaoX -= 1;
            }
        }
    }

    else if (event.key == "ArrowLeft") {
        if (posicaoY > 0) {
            let novaPosicao = document.querySelector("#bloco" + posicaoX + (posicaoY - 1));
            if (novaPosicao.classList.contains("asfalto")) {
                let temVeiculo = novaPosicao.classList.contains("carro") ||
                    novaPosicao.classList.contains("carro2") ||
                    novaPosicao.classList.contains("caminhao-frente") ||
                    novaPosicao.classList.contains("caminhao-tras") ||
                    novaPosicao.classList.contains("amarelo");
                if (temVeiculo) {
                    atual.classList.remove(...classesSapo);
                    spawnCaveira(posicaoX, posicaoY - 1);
                    posicaoY -= 1;
                    removeVida();
                } else {
                    atual.classList.remove(...classesSapo);
                    novaPosicao.classList.add("jogador-esquerda");
                    posicaoY -= 1;
                }
            } else {
                atual.classList.remove(...classesSapo);
                novaPosicao.classList.add("jogador-esquerda");
                posicaoY -= 1;
            }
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
    setInterval(movimentaCarros, 1000);

    // Criar jogador.
    let jogador = document.querySelector("#bloco" + posicaoX + posicaoY);
    jogador.classList.add("jogador");

    // Criar asfalto.
    asfalto.forEach((faixa, cont_faixa) => {
        for (let i = 0; i < gridSizeX; i++) {
            let elem = document.querySelector("#bloco" + faixa + i);
            elem.classList.remove("cinza");
            elem.classList.add("asfalto");

            // Verifica se este bloco deve ser ocupado por um veículo
            let isHead = (carros[cont_faixa] == i);
            let isTail = (cont_faixa == 1 && (carros[cont_faixa] + 1) % gridSizeY == i);

            if (isHead) {
                if (cont_faixa == 3) {
                    elem.classList.add("carro");
                } else if (cont_faixa == 2) {
                    elem.classList.add("carro2");
                } else if (cont_faixa == 1) {
                    elem.classList.add("caminhao-frente");
                } else if (cont_faixa == 0) {
                    elem.classList.add("trator");
                } else {
                    elem.classList.add("amarelo");
                }
            } else if (isTail) {
                elem.classList.add("caminhao-tras");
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

function movimentaCarros() {
    asfalto.forEach((faixa, index) => {
        let posCabeca = carros[index];
        let posCauda = (posCabeca + 1) % gridSizeY;

        // Limpa classes de veículo dos blocos atuais (Mantém asfalto!)
        let blocoCabeca = document.querySelector("#bloco" + faixa + posCabeca);
        blocoCabeca.classList.remove("amarelo", "carro", "carro2", "caminhao-frente", "trator");

        if (index == 1) {
            let blocoCauda = document.querySelector("#bloco" + faixa + posCauda);
            blocoCauda.classList.remove("caminhao-tras");
        }

        // Calcula nova posição
        let novaPos;
        if (direcao[index] == 1) {
            novaPos = (carros[index] + 1) % gridSizeY;
            // Se for caminhão (2 blocos), pula o estado de split (H=9, T=0)
            if (index == 1 && novaPos == gridSizeY - 1) {
                novaPos = 0;
            }
        } else {
            novaPos = (carros[index] - 1 + gridSizeY) % gridSizeY;
            // Se for caminhão (2 blocos), pula o estado de split (H=9, T=0)
            if (index == 1 && novaPos == gridSizeY - 1) {
                novaPos = gridSizeY - 2;
            }
        }
        carros[index] = novaPos;

        // Aplica classes de veículo nas novas posições
        let novaCabeca = carros[index];
        let novaCauda = (novaCabeca + 1) % gridSizeY;
        let blocoNovoCabeca = document.querySelector("#bloco" + faixa + novaCabeca);

        if (index == 3) {
            blocoNovoCabeca.classList.add("carro");
        } else if (index == 2) {
            blocoNovoCabeca.classList.add("carro2");
        } else if (index == 1) {
            blocoNovoCabeca.classList.add("caminhao-frente");
            let blocoNovoCauda = document.querySelector("#bloco" + faixa + novaCauda);
            blocoNovoCauda.classList.add("caminhao-tras");
        } else if (index == 0) {
            blocoNovoCabeca.classList.add("trator");
        } else {
            blocoNovoCabeca.classList.add("amarelo");
        }

        atropelamento();
    });

    function atropelamento() {
        if (bloqueado) return;

        let blocoSapo = document.querySelector("#bloco" + posicaoX + posicaoY);

        if (blocoSapo.classList.contains("carro") ||
            blocoSapo.classList.contains("carro2") ||
            blocoSapo.classList.contains("caminhao-frente") ||
            blocoSapo.classList.contains("caminhao-tras") ||
            blocoSapo.classList.contains("trator")) {

            // Remove o sapo e coloca a caveira no lugar CORRETO (offset)
            const classesSapo = ["jogador", "jogador-baixo", "jogador-esquerda", "jogador-direita"];
            blocoSapo.classList.remove(...classesSapo);

            // Função auxiliar simulada (idealmente seria global, mas repetindo lógica aqui por segurança)
            let skullX = posicaoX - 1;
            if (skullX < 0) skullX = posicaoX + 1; // Se morrer no topo, aparece embaixo
            let blocoCaveira = document.querySelector("#bloco" + skullX + posicaoY);
            if (blocoCaveira) blocoCaveira.classList.add("caveira");

            removeVida();
        }
    }

}