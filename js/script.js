// Variáveis globais
const gridSizeX = 10;
const gridSizeY = 10;

var asfalto = [5, 6, 7, 8];
var carros = [2, 4, 6, 8];
var rio = [1, 2, 3];
var direcao = [1, -1, 1, -1];
var bloqueado = false;

// Controle de tempo para requestAnimationFrame
var lastTime = 0;
var dropCounter = 0;
var dropInterval = 1000; // 1 segundo

// Controle de Troncos
var troncos = [
    [1, 2, 5, 6], // Linha Rio 0 (Rápidos)
    [], // Linha Rio 1 (Vazia - Agora ocupada por tartarugas)
    [1, 2, 5, 6]  // Linha Rio 2 (Pares para troncos duplos)
];
// Controle de Tartarugas (Linha do Meio - Rio[1])
var tartarugas = [
    { y: 1, type: 'safe' }, { y: 2, type: 'safe' }, { y: 3, type: 'safe' }, // Grupo 1 (Safe)
    { y: 6, type: 'diving' }, { y: 7, type: 'diving' }, { y: 8, type: 'diving' } // Grupo 2 (Diving)
];

var logTime = 0;
var logCounter = 0;
var logInterval = 500; // 0.5s para troncos

var turtleCounter = 0;
var turtleInterval = 400; // 0.4s para tartarugas (mais rápido)

var fastLogCounter = 0;
var fastLogInterval = 333; // ~0.33s (1.5x mais rápido que 0.5s)

// Controle de Mergulho
var diveTimer = 0;
var diveInterval = 2000; // 2 segundos
var isSubmerged = false;


function setDefaults() {
    posicaoX = 9;
    posicaoY = 4;
    vidas = 5;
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

    // Limpa troncos antigos (para redesenho após reset) e redesenha padrão
    // Na verdade, troncos continuam seu ciclo, apenas o jogador reseta.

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
            }
            else if (novaPosicao.classList.contains("rio")) {
                // Verifica se tem tronco ou tartaruga
                let segura = novaPosicao.classList.contains("tronco") ||
                    novaPosicao.classList.contains("tronco-esq") ||
                    novaPosicao.classList.contains("tronco-dir") ||
                    novaPosicao.classList.contains("tartaruga");

                if (segura) {
                    atual.classList.remove(...classesSapo);
                    novaPosicao.classList.add("jogador-baixo");
                    posicaoX += 1;
                } else {
                    atual.classList.remove(...classesSapo);
                    spawnCaveira(posicaoX + 1, posicaoY);
                    posicaoX += 1;
                    removeVida();
                }
            }
            else {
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
            }
            else if (novaPosicao.classList.contains("rio")) {
                let segura = novaPosicao.classList.contains("tronco") ||
                    novaPosicao.classList.contains("tronco-esq") ||
                    novaPosicao.classList.contains("tronco-dir") ||
                    novaPosicao.classList.contains("tartaruga");

                if (segura) {
                    atual.classList.remove(...classesSapo);
                    novaPosicao.classList.add("jogador-direita");
                    posicaoY += 1;
                } else {
                    atual.classList.remove(...classesSapo);
                    spawnCaveira(posicaoX, posicaoY + 1);
                    posicaoY += 1;
                    removeVida();
                }
            }
            else {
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
            }
            else if (novaPosicao.classList.contains("rio")) {
                let segura = novaPosicao.classList.contains("tronco") ||
                    novaPosicao.classList.contains("tronco-esq") ||
                    novaPosicao.classList.contains("tronco-dir") ||
                    novaPosicao.classList.contains("tartaruga");

                if (segura) {
                    atual.classList.remove(...classesSapo);
                    novaPosicao.classList.add("jogador");
                    posicaoX -= 1;
                } else {
                    atual.classList.remove(...classesSapo);
                    spawnCaveira(posicaoX - 1, posicaoY);
                    posicaoX -= 1;
                    removeVida();
                }
            }
            else {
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
            }
            else if (novaPosicao.classList.contains("rio")) {
                let segura = novaPosicao.classList.contains("tronco") ||
                    novaPosicao.classList.contains("tronco-esq") ||
                    novaPosicao.classList.contains("tronco-dir") ||
                    novaPosicao.classList.contains("tartaruga");

                if (segura) {
                    atual.classList.remove(...classesSapo);
                    novaPosicao.classList.add("jogador-esquerda");
                    posicaoY -= 1;
                } else {
                    atual.classList.remove(...classesSapo);
                    spawnCaveira(posicaoX, posicaoY - 1);
                    posicaoY -= 1;
                    removeVida();
                }
            }
            else {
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
    criarAsfalto();
    criarRio();
    gerenciarRio('all'); // Desenha troncos e tartarugas iniciais sem mover

    // Criar jogador.
    let jogador = document.querySelector("#bloco" + posicaoX + posicaoY);
    jogador.classList.add("jogador");

    atualizaVidas();

    // Inicia o loop do jogo
    requestAnimationFrame(update);
}

function update(time = 0) {
    const deltaTime = time - lastTime;
    lastTime = time;

    dropCounter += deltaTime;

    if (dropCounter > dropInterval) {
        movimentaCarros();
        dropCounter = 0;
    }

    logCounter += deltaTime;

    // Controle do mergulho
    diveTimer += deltaTime;
    if (diveTimer > diveInterval) {
        isSubmerged = !isSubmerged;
        diveTimer = 0;
    }

    if (logCounter > logInterval) {
        gerenciarRio('troncos');
        logCounter = 0;
    }

    turtleCounter += deltaTime;
    if (turtleCounter > turtleInterval) {
        gerenciarRio('tartarugas');
        turtleCounter = 0;
    }

    fastLogCounter += deltaTime;
    if (fastLogCounter > fastLogInterval) {
        gerenciarRio('fastLogs');
        fastLogCounter = 0;
    }

    requestAnimationFrame(update);
}

// Cria o asfalto.
function criarAsfalto() {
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

}

// Cria o rio.
function criarRio() {
    rio.forEach((faixa) => {
        for (let i = 0; i < gridSizeX; i++) {
            let elem = document.querySelector("#bloco" + faixa + i);
            elem.classList.remove("cinza");
            elem.classList.add("rio");
        }
    });
}

// Movimenta e desenha os troncos E tartarugas
function gerenciarRio(modo = 'all') {
    rio.forEach((faixa, index) => {
        // Determina se deve processar esta faixa específica
        let deveProcessar = (modo === 'all') ||
            (modo === 'troncos' && index === 2) ||
            (modo === 'tartarugas' && index === 1) ||
            (modo === 'fastLogs' && index === 0);

        if (!deveProcessar) return;

        // --- 1. LIMPEZA ---
        if (index === 0 || index === 2) { // TRONCOS
            troncos[index].forEach(posY => {
                let bloco = document.querySelector("#bloco" + faixa + posY);
                if (bloco) bloco.classList.remove("tronco", "tronco-esq", "tronco-dir");
            });
        } else if (index === 1) { // TARTARUGAS
            for (let y = 0; y < gridSizeY; y++) {
                let bloco = document.querySelector("#bloco" + faixa + y);
                if (bloco) bloco.classList.remove("tartaruga");
            }
        }

        // --- 2. MOVIMENTO E LÓGICA ---
        if (modo !== 'all') {
            // == TRONCOS (Index 0 e 2) ==
            if (index === 0 || index === 2) {
                let sapoNoTroncoIndex = troncos[index].indexOf(posicaoY);
                let sapoNestaFaixa = (posicaoX === faixa);

                troncos[index] = troncos[index].map(y => {
                    let novoY = y - 1;
                    if (novoY < 0) novoY = gridSizeY - 1;
                    return novoY;
                });

                if (sapoNestaFaixa && sapoNoTroncoIndex !== -1) {
                    moverSapoComRio(posicaoX, posicaoY);
                }
            }

            // == TARTARUGAS (Index 1) ==
            if (index === 1) {
                let sapoNestaFaixa = (posicaoX === faixa);
                let sapoEmTartaruga = tartarugas.find(t => t.y === posicaoY);

                tartarugas.forEach(t => {
                    t.y -= 1;
                    if (t.y < 0) t.y = gridSizeY - 1;
                });

                if (sapoNestaFaixa && sapoEmTartaruga) {
                    moverSapoComRio(posicaoX, posicaoY);
                }
            }
        }

        // --- 3. RENDERIZAÇÃO ---
        if (index === 0 || index === 2) {
            troncos[index].forEach(posY => {
                let bloco = document.querySelector("#bloco" + faixa + posY);
                let temDir = troncos[index].includes((posY + 1) % gridSizeY);
                let temEsq = troncos[index].includes((posY - 1 + gridSizeY) % gridSizeY);

                if (temDir && !temEsq) {
                    bloco.classList.add("tronco-esq");
                } else if (temEsq && !temDir) {
                    bloco.classList.add("tronco-dir");
                } else {
                    bloco.classList.add("tronco");
                }
            });
        }

        if (index === 1) {
            tartarugas.forEach(t => {
                let visible = true;
                if (t.type === 'diving' && isSubmerged) visible = false;

                if (visible) {
                    let bloco = document.querySelector("#bloco" + faixa + t.y);
                    if (bloco) bloco.classList.add("tartaruga");
                }
            });
        }
    });

    // --- 4. SEGURANÇA GERAL PÓS-MOVIMENTO ---
    if (!bloqueado && modo !== 'all') {
        let blocoSapo = document.querySelector("#bloco" + posicaoX + posicaoY);
        let safe = blocoSapo.classList.contains("tronco") ||
            blocoSapo.classList.contains("tronco-esq") ||
            blocoSapo.classList.contains("tronco-dir") ||
            blocoSapo.classList.contains("tartaruga");

        if (blocoSapo.classList.contains("rio") && !safe) {
            const classesSapo = ["jogador", "jogador-baixo", "jogador-esquerda", "jogador-direita"];
            blocoSapo.classList.remove(...classesSapo);

            let skullX = posicaoX - 1;
            if (skullX < 0) skullX = posicaoX + 1;
            let blocoCaveira = document.querySelector("#bloco" + skullX + posicaoY);
            if (blocoCaveira) blocoCaveira.classList.add("caveira");

            removeVida();
        }
    }
}

// Helper para mover o sapo junto com o fluxo do rio
function moverSapoComRio(x, y) {
    let blocoAntigoSapo = document.querySelector("#bloco" + x + y);
    const classesSapo = ["jogador", "jogador-baixo", "jogador-esquerda", "jogador-direita"];
    let classeAtual = "";
    classesSapo.forEach(cls => {
        if (blocoAntigoSapo.classList.contains(cls)) classeAtual = cls;
    });
    blocoAntigoSapo.classList.remove(...classesSapo);

    posicaoY -= 1; // Acompanha movimento para a esquerda

    if (posicaoY < 0) {
        removeVida();
        return;
    }

    let blocoNovoSapo = document.querySelector("#bloco" + posicaoX + posicaoY);
    if (classeAtual) blocoNovoSapo.classList.add(classeAtual);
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