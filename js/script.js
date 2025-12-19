const tamanhoGradeX = 10;
const tamanhoGradeY = 10;

var asfalto = [5, 6, 7, 8];
var carros = [2, 4, 6, 8];
var rio = [1, 2, 3];
var direcao = [1, -1, 1, -1];
var bloqueado = false;
var vitoriaNasFolhas = [2, 5, 8]; // Posições 3, 6 e 9 (índices 2, 5, 8)
var folhasOcupadas = []; // Rastreia quais folhas já foram preenchidas

// Controle de tempo para requestAnimationFrame
var ultimoTempo = 0;
var contadorCronometro = 0;
var intervaloMovimento = 1000; // 1 segundo

// Controle de Troncos
var troncos = [
    [1, 2, 5, 6], // Linha Rio 0 (Rápidos)
    [], // Linha Rio 1 (Vazia - Agora ocupada por tartarugas)
    [1, 2, 5, 6]  // Linha Rio 2 (Pares para troncos duplos)
];
// Controle de Tartarugas (Linha do Meio - Rio[1])
var tartarugas = [
    { y: 1, tipo: 'segura' }, { y: 2, tipo: 'segura' }, { y: 3, tipo: 'segura' }, // Grupo 1 (Safe)
    { y: 6, tipo: 'mergulho' }, { y: 7, tipo: 'mergulho' }, { y: 8, tipo: 'mergulho' } // Grupo 2 (Diving)
];

var tempoTroncos = 0;
var contadorTroncos = 0;
var intervaloTroncos = 500; // 0.5s para troncos

var contadorTartarugas = 0;
var intervaloTartarugas = 400; // 0.4s para tartarugas (mais rápido)

var contadorTroncosRapidos = 0;
var intervaloTroncosRapidos = 333; // ~0.33s (1.5x mais rápido que 0.5s)

// Controle de Mergulho
var temporizadorMergulho = 0;
var intervaloMergulho = 2000; // 2 segundos
var estaSubmerso = false;


function configurarPadroes() {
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
            mostrarMensagem("Você perdeu!", "derrota");
        }, 500);
    } else {
        // Respawn automático após 1 segundo
        setTimeout(renascer, 1000);
    }
}

function renascer() {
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

function criarGrade() {
    let ambiente = document.querySelector(".ambiente");

    for (let i = 0; i < tamanhoGradeX; i++) {
        for (let j = 0; j < tamanhoGradeY; j++) {
            let div = document.createElement("div");
            div.classList.add("bloco");
            div.classList.add("cinza");
            div.id = "bloco" + i + j;

            if (i === 9) {
                div.classList.remove("cinza");
                div.classList.add("grama-inicio");
            }

            if (i === 4) {
                div.classList.remove("cinza");
                div.classList.add("calcada-meio");
            }

            if (j == 0) {
                div.classList.add("left");
            }

            if (i == 0) {
                div.classList.add("top");
            }

            if (j == tamanhoGradeY - 1) {
                div.classList.add("right");
            }

            if (i == tamanhoGradeX - 1) {
                div.classList.add("bottom");
            }

            ambiente.appendChild(div);
        }
    }

}

function processaTecla(evento) {
    if (bloqueado) return;

    let atual = document.querySelector("#bloco" + posicaoX + posicaoY);
    atual.classList.remove("vermelho");

    // Lista de todas as classes de direção do sapo para facilitar a limpeza
    const classesSapo = ["jogador", "jogador-baixo", "jogador-esquerda", "jogador-direita"];

    // Função auxiliar para colocar a caveira na posição correta (offset)
    function criarCaveira(x, y) {
        let caveiraX = x - 1;
        if (caveiraX < 0) caveiraX = x + 1; // Se morrer no topo, aparece embaixo
        let blocoCaveira = document.querySelector("#bloco" + caveiraX + y);
        if (blocoCaveira) blocoCaveira.classList.add("caveira");
    }

    if (evento.key == "ArrowDown") {
        if (posicaoX < (tamanhoGradeX - 1)) {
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
                    criarCaveira(posicaoX + 1, posicaoY);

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
                    criarCaveira(posicaoX + 1, posicaoY);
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

    else if (evento.key == "ArrowRight") {
        if (posicaoY < (tamanhoGradeY - 1)) {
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
                    criarCaveira(posicaoX, posicaoY + 1);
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
                    criarCaveira(posicaoX, posicaoY + 1);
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

    else if (evento.key == "ArrowUp") {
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
                    criarCaveira(posicaoX - 1, posicaoY);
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
                    criarCaveira(posicaoX - 1, posicaoY);
                    posicaoX -= 1;
                    removeVida();
                }
            }
            else {
                if (posicaoX === 1) {
                    if (novaPosicao.classList.contains("folha")) {
                        atual.classList.remove(...classesSapo);
                        novaPosicao.classList.add("jogador");
                        posicaoX -= 1;
                        ganhouJogo(novaPosicao, posicaoY);
                    } else {
                        // Se cair nos arbustos ou folha ocupada, morre na linha 1
                        atual.classList.remove(...classesSapo);
                        atual.classList.add("caveira");
                        removeVida();
                    }
                } else {
                    atual.classList.remove(...classesSapo);
                    novaPosicao.classList.add("jogador");
                    posicaoX -= 1;
                }
            }
        }
    }

    else if (evento.key == "ArrowLeft") {
        if (posicaoY > 0) {
            let novaPosicao = document.querySelector("#bloco" + posicaoX + (posicaoY - 1));
            if (novaPosicao.classList.contains("asfalto")) {
                let temVeiculo = novaPosicao.classList.contains("carro") ||
                    novaPosicao.classList.contains("carro2") ||
                    novaPosicao.classList.contains("caminhao-frente") ||
                    novaPosicao.classList.contains("caminhao-tras") ||
                    novaPosicao.classList.contains("trator") ||
                    novaPosicao.classList.contains("amarelo");
                if (temVeiculo) {
                    atual.classList.remove(...classesSapo);
                    criarCaveira(posicaoX, posicaoY - 1);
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
                    criarCaveira(posicaoX, posicaoY - 1);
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

    // Atualiza nome do jogador se existir no localStorage
    let nome = localStorage.getItem('nomeJogador');
    if (nome) {
        let divNome = document.querySelector("#nome-jogador");
        if (divNome) divNome.innerText = nome;
    }
}

function inicializaJogo() {

    recarregaPagina();

    configurarPadroes();
    criarGrade();
    criarObjetivos();
    criarAsfalto();
    criarRio();
    gerenciarRio('all'); // Desenha troncos e tartarugas iniciais sem mover

    // Criar jogador.
    let jogador = document.querySelector("#bloco" + posicaoX + posicaoY);
    jogador.classList.add("jogador");

    atualizaVidas();

    // Inicia o loop do jogo
    requestAnimationFrame(atualizar);
}

function atualizar(tempo = 0) {
    const tempoDecorrido = tempo - ultimoTempo;
    ultimoTempo = tempo;

    contadorCronometro += tempoDecorrido;

    if (contadorCronometro > intervaloMovimento) {
        movimentaCarros();
        contadorCronometro = 0;
    }

    contadorTroncos += tempoDecorrido;

    // Controle do mergulho
    temporizadorMergulho += tempoDecorrido;
    if (temporizadorMergulho > intervaloMergulho) {
        estaSubmerso = !estaSubmerso;
        temporizadorMergulho = 0;
    }

    if (contadorTroncos > intervaloTroncos) {
        gerenciarRio('troncos');
        contadorTroncos = 0;
    }

    contadorTartarugas += tempoDecorrido;
    if (contadorTartarugas > intervaloTartarugas) {
        gerenciarRio('tartarugas');
        contadorTartarugas = 0;
    }

    contadorTroncosRapidos += tempoDecorrido;
    if (contadorTroncosRapidos > intervaloTroncosRapidos) {
        gerenciarRio('troncosRapidos');
        contadorTroncosRapidos = 0;
    }

    requestAnimationFrame(atualizar);
}

// Cria o asfalto.
function criarAsfalto() {
    asfalto.forEach((faixa, contFaixa) => {
        for (let i = 0; i < tamanhoGradeX; i++) {
            let elemento = document.querySelector("#bloco" + faixa + i);
            elemento.classList.remove("cinza");
            elemento.classList.add("asfalto");

            // Verifica se este bloco deve ser ocupado por um veículo
            let ehCabeca = (carros[contFaixa] == i);
            let ehCauda = (contFaixa == 1 && (carros[contFaixa] + 1) % tamanhoGradeY == i);

            if (ehCabeca) {
                if (contFaixa == 3) {
                    elemento.classList.add("carro");
                } else if (contFaixa == 2) {
                    elemento.classList.add("carro2");
                } else if (contFaixa == 1) {
                    elemento.classList.add("caminhao-frente");
                } else if (contFaixa == 0) {
                    elemento.classList.add("trator");
                } else {
                    elemento.classList.add("amarelo");
                }
            } else if (ehCauda) {
                elemento.classList.add("caminhao-tras");
            }
        }
    });

}

// Cria o rio.
function criarRio() {
    rio.forEach((faixa) => {
        for (let i = 0; i < tamanhoGradeX; i++) {
            let elemento = document.querySelector("#bloco" + faixa + i);
            elemento.classList.remove("cinza");
            elemento.classList.add("rio");
        }
    });
}

function criarObjetivos() {
    for (let i = 0; i < tamanhoGradeY; i++) {
        let elemento = document.querySelector("#bloco0" + i);
        elemento.classList.remove("cinza", "folha", "folha-ocupada", "grama-vitoria");
        if (vitoriaNasFolhas.includes(i)) {
            if (folhasOcupadas.includes(i)) {
                elemento.classList.add("folha-ocupada");
            } else {
                elemento.classList.add("folha");
            }
        } else {
            elemento.classList.add("grama-vitoria");
        }
    }
}

function ganhouJogo(bloco, indiceY) {
    bloqueado = true;
    bloco.classList.add("vitoria");
    folhasOcupadas.push(indiceY);

    setTimeout(() => {
        bloco.classList.remove("vitoria");
        criarObjetivos(); // Atualiza para mostrar a folha ocupada

        if (folhasOcupadas.length === vitoriaNasFolhas.length) {
            mostrarMensagem("Você Venceu!", "vitoria");
        } else {
            // Volta para o início para pegar a próxima folha
            const classesSapo = ["jogador", "jogador-baixo", "jogador-esquerda", "jogador-direita"];
            bloco.classList.remove(...classesSapo);
            renascer();
        }
    }, 500);
}

function mostrarMensagem(titulo, tipo) {
    const ambiente = document.querySelector(".ambiente");

    // Limpa o grid do jogo e muda o layout para tela de mensagem
    ambiente.innerHTML = "";
    ambiente.classList.add("fim-de-jogo");

    // Define o texto informativo
    let texto = "";
    if (tipo === "vitoria") {
        ambiente.classList.add("vitoria-caixa");
        texto = "Parabéns! Você chegou ao outro lado do rio!";
    } else {
        ambiente.classList.add("derrota-caixa");
        texto = "Você ficou sem vidas. Tente novamente!";
    }

    // Injeta a estrutura da mensagem
    ambiente.innerHTML = `
        <div id="mensagem-caixa">
            <h1 id="mensagem-titulo">${titulo}</h1>
            <p id="mensagem-texto">${texto}</p>
            <button id="botao-reiniciar" onclick="reiniciaJogo()">Jogar Novamente</button>
        </div>
    `;

    bloqueado = true; // Garante que o jogo pare
}

function reiniciaJogo() {
    window.location.reload();
}

// Movimenta e desenha os troncos E tartarugas
function gerenciarRio(modo = 'all') {
    rio.forEach((faixa, indice) => {
        // Determina se deve processar esta faixa específica
        let deveProcessar = (modo === 'all') ||
            (modo === 'troncos' && indice === 2) ||
            (modo === 'tartarugas' && indice === 1) ||
            (modo === 'troncosRapidos' && indice === 0);

        if (!deveProcessar) return;

        // --- 1. LIMPEZA ---
        if (indice === 0 || indice === 2) { // TRONCOS
            troncos[indice].forEach(posY => {
                let bloco = document.querySelector("#bloco" + faixa + posY);
                if (bloco) bloco.classList.remove("tronco", "tronco-esq", "tronco-dir");
            });
        } else if (indice === 1) { // TARTARUGAS
            for (let y = 0; y < tamanhoGradeY; y++) {
                let bloco = document.querySelector("#bloco" + faixa + y);
                if (bloco) bloco.classList.remove("tartaruga");
            }
        }

        // --- 2. MOVIMENTO E LÓGICA ---
        if (modo !== 'all') {
            // == TRONCOS (Index 0 e 2) ==
            if (indice === 0 || indice === 2) {
                let sapoNoTroncoIndice = troncos[indice].indexOf(posicaoY);
                let sapoCestaFaixa = (posicaoX === faixa);

                troncos[indice] = troncos[indice].map(y => {
                    let novoY = y - 1;
                    if (novoY < 0) novoY = tamanhoGradeY - 1;
                    return novoY;
                });

                if (sapoCestaFaixa && sapoNoTroncoIndice !== -1) {
                    moverSapoComRio(posicaoX, posicaoY, -1);
                }
            }

            // == TARTARUGAS (Index 1) ==
            if (indice === 1) {
                let sapoCestaFaixa = (posicaoX === faixa);
                let sapoEmTartaruga = tartarugas.find(t => t.y === posicaoY);

                tartarugas.forEach(t => {
                    t.y += 1;
                    if (t.y >= tamanhoGradeY) t.y = 0;
                });

                if (sapoCestaFaixa && sapoEmTartaruga) {
                    moverSapoComRio(posicaoX, posicaoY, 1);
                }
            }
        }

        // --- 3. RENDERIZAÇÃO ---
        if (indice === 0 || indice === 2) {
            troncos[indice].forEach(posY => {
                let bloco = document.querySelector("#bloco" + faixa + posY);
                let temDir = troncos[indice].includes((posY + 1) % tamanhoGradeY);
                let temEsq = troncos[indice].includes((posY - 1 + tamanhoGradeY) % tamanhoGradeY);

                if (temDir && !temEsq) {
                    bloco.classList.add("tronco-esq");
                } else if (temEsq && !temDir) {
                    bloco.classList.add("tronco-dir");
                } else {
                    bloco.classList.add("tronco");
                }
            });
        }

        if (indice === 1) {
            tartarugas.forEach(t => {
                let visivel = true;
                if (t.tipo === 'mergulho' && estaSubmerso) visivel = false;

                if (visivel) {
                    let bloco = document.querySelector("#bloco" + faixa + t.y);
                    if (bloco) bloco.classList.add("tartaruga");
                }
            });
        }
    });

    // --- 4. SEGURANÇA GERAL PÓS-MOVIMENTO ---
    if (!bloqueado && modo !== 'all') {
        let blocoSapo = document.querySelector("#bloco" + posicaoX + posicaoY);
        let estaSeguro = blocoSapo.classList.contains("tronco") ||
            blocoSapo.classList.contains("tronco-esq") ||
            blocoSapo.classList.contains("tronco-dir") ||
            blocoSapo.classList.contains("tartaruga");

        if (blocoSapo.classList.contains("rio") && !estaSeguro) {
            const classesSapo = ["jogador", "jogador-baixo", "jogador-esquerda", "jogador-direita"];
            blocoSapo.classList.remove(...classesSapo);

            let caveiraX = posicaoX - 1;
            if (caveiraX < 0) caveiraX = posicaoX + 1;
            let blocoCaveira = document.querySelector("#bloco" + caveiraX + posicaoY);
            if (blocoCaveira) blocoCaveira.classList.add("caveira");

            removeVida();
        }
    }
}

// Helper para mover o sapo junto com o fluxo do rio
function moverSapoComRio(x, y, direcaoFluxo) {
    let blocoAntigoSapo = document.querySelector("#bloco" + x + y);
    const classesSapo = ["jogador", "jogador-baixo", "jogador-esquerda", "jogador-direita"];
    let classeAtual = "";
    classesSapo.forEach(cls => {
        if (blocoAntigoSapo.classList.contains(cls)) classeAtual = cls;
    });
    blocoAntigoSapo.classList.remove(...classesSapo);

    posicaoY += direcaoFluxo; // Acompanha movimento do rio

    if (posicaoY < 0 || posicaoY >= tamanhoGradeY) {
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
    asfalto.forEach((faixa, indice) => {
        let posCabeca = carros[indice];
        let posCauda = (posCabeca + 1) % tamanhoGradeY;

        // Limpa classes de veículo dos blocos atuais (Mantém asfalto!)
        let blocoCabeca = document.querySelector("#bloco" + faixa + posCabeca);
        blocoCabeca.classList.remove("amarelo", "carro", "carro2", "caminhao-frente", "trator");

        if (indice == 1) {
            let blocoCauda = document.querySelector("#bloco" + faixa + posCauda);
            blocoCauda.classList.remove("caminhao-tras");
        }

        // Calcula nova posição
        let novaPosicao;
        if (direcao[indice] == 1) {
            novaPosicao = (carros[indice] + 1) % tamanhoGradeY;
            // Se for caminhão (2 blocos), pula o estado de split (H=9, T=0)
            if (indice == 1 && novaPosicao == tamanhoGradeY - 1) {
                novaPosicao = 0;
            }
        } else {
            novaPosicao = (carros[indice] - 1 + tamanhoGradeY) % tamanhoGradeY;
            // Se for caminhão (2 blocos), pula o estado de split (H=9, T=0)
            if (indice == 1 && novaPosicao == tamanhoGradeY - 1) {
                novaPosicao = tamanhoGradeY - 2;
            }
        }
        carros[indice] = novaPosicao;

        // Aplica classes de veículo nas novas posições
        let novaCabeca = carros[indice];
        let novaCauda = (novaCabeca + 1) % tamanhoGradeY;
        let blocoNovoCabeca = document.querySelector("#bloco" + faixa + novaCabeca);

        if (indice == 3) {
            blocoNovoCabeca.classList.add("carro");
        } else if (indice == 2) {
            blocoNovoCabeca.classList.add("carro2");
        } else if (indice == 1) {
            blocoNovoCabeca.classList.add("caminhao-frente");
            let blocoNovoCauda = document.querySelector("#bloco" + faixa + novaCauda);
            blocoNovoCauda.classList.add("caminhao-tras");
        } else if (indice == 0) {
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