import {
    formatarData,
    obterDataLocal,
    obterDiasDoMes,
    formatarMes,
    formatarDiaCompleto
} from "./date-utils.js";
import { tarefaEstaAtrasada } from "./tasks.js";
import { configurarGestos } from "./gestures.js";

const listaTarefas = document.querySelector("#lista-tarefas");

const templateTarefa = document.querySelector("#template-tarefa");
const templateEstadoVazio = document.querySelector("#template-estado-vazio");

const totalTarefas = document.querySelector("#total-tarefas");
const tarefasPendentes = document.querySelector("#tarefas-pendentes");
const tarefasConcluidas = document.querySelector("#tarefas-concluidas");
const contadorTarefas = document.querySelector("#contador-tarefas");


export function renderizarIndicadores(
    indicadores,
    quantidadeVisivel
) {
    totalTarefas.textContent = indicadores.total;

    tarefasPendentes.textContent =
        indicadores.pendentes;

    tarefasConcluidas.textContent =
        indicadores.concluidas;

    contadorTarefas.textContent =
        quantidadeVisivel === 1
            ? "1 tarefa exibida"
            : `${quantidadeVisivel} tarefas exibidas`;

    document.querySelector("#tarefas-atrasadas")
        .textContent = indicadores.atrasadas;

    document.querySelector("#progresso-porcentagem")
        .textContent = `${indicadores.progresso}%`;

    document.querySelector("#progresso-descricao")
        .textContent =
        `${indicadores.concluidas} de ${indicadores.total} tarefas concluídas`;

    document.querySelector("#progresso-barra")
        .value = indicadores.progresso;
}

function renderizarEstadoVazio(semTarefas) {
    const fragmento =
        templateEstadoVazio.content.cloneNode(true);

    const titulo = fragmento.querySelector("h3");
    const mensagem = fragmento.querySelector("p");

    titulo.textContent = semTarefas
        ? "Nenhuma tarefa cadastrada"
        : "Nenhuma tarefa encontrada";

    mensagem.textContent = semTarefas
        ? "Adicione uma tarefa para começar!"
        : "Não existem tarefas que correspondam aos filtros selecionados.";

    listaTarefas.appendChild(fragmento);
}


function criarCardTarefa(tarefa, acoes, modo = "lista") {
    const fragmento =
        templateTarefa.content.cloneNode(true);

    const card = fragmento.querySelector(".tarefa");

    const descricao = card.querySelector(".tarefa-descricao");
    const categoria = card.querySelector(".tarefa-categoria");
    const prioridade = card.querySelector(".tarefa-prioridade");
    const data = card.querySelector(".tarefa-data");

    const btnEditar = card.querySelector(".botao-editar");
    const btnConcluir = card.querySelector(".botao-concluir");
    const btnExcluir = card.querySelector(".botao-excluir");

    card.dataset.id = tarefa.id;
    card.dataset.status = tarefa.status;

    descricao.textContent = tarefa.descricao;
    btnEditar.setAttribute(
        "aria-label",
        `Editar tarefa: ${tarefa.descricao}`
    );

    btnExcluir.setAttribute(
        "aria-label",
        `Excluir tarefa: ${tarefa.descricao}`
    );

    btnConcluir.setAttribute(
        "aria-label",
        `Concluir tarefa: ${tarefa.descricao}`
    );
    categoria.textContent = tarefa.categoria;
    prioridade.textContent = tarefa.prioridade;
    prioridade.dataset.prioridade = tarefa.prioridade;
    data.textContent = formatarData(tarefa.data);

    const concluida =
        tarefa.status === "concluida" ||
        tarefa.status === "arquivada";

    card.classList.toggle("concluida", concluida);
    const atrasada = tarefaEstaAtrasada(tarefa);

    card.classList.toggle("atrasada", atrasada);

    if (atrasada) {
        const aviso = document.createElement("span");

        aviso.className = "tarefa-atraso";
        aviso.textContent = "Atrasada";

        card.querySelector(
            ".tarefa-informacoes"
        ).appendChild(aviso);
    }

    if (concluida) {
        btnEditar.remove();

        btnConcluir.textContent = "Reabrir";
        btnConcluir.setAttribute(
            "aria-label",
            `Reabrir tarefa: ${tarefa.descricao}`
        );
        btnConcluir.addEventListener("click", () => {
            acoes.reabrir(tarefa.id);
        });

    } else {
        btnEditar.addEventListener("click", () => {
            acoes.editar(tarefa.id);
        });

        btnConcluir.addEventListener("click", () => {
            acoes.concluir(tarefa.id);
        });
    }

    btnExcluir.addEventListener("click", () => {
        acoes.excluir(tarefa.id);
    });
    if (modo === "lista") {
        configurarGestos(card, tarefa, acoes);
    }

    if (
        modo !== "kanban" &&
        tarefa.status === "em_andamento"
    ) {
        const status = document.createElement("span");

        status.className = "tarefa-em-andamento";
        status.textContent = "Em andamento";

        card.querySelector(
            ".tarefa-informacoes"
        ).appendChild(status);
    }

    return fragmento;
}


export function renderizarListaTarefas(
    tarefasFiltradas,
    quantidadeTotal,
    acoes
) {
    listaTarefas.replaceChildren();

    if (tarefasFiltradas.length === 0) {
        renderizarEstadoVazio(quantidadeTotal === 0);
        return;
    }

    const fragmento = document.createDocumentFragment();

    tarefasFiltradas.forEach((tarefa) => {
        fragmento.appendChild(
            criarCardTarefa(tarefa, acoes)
        );
    });

    listaTarefas.appendChild(fragmento);
}
export function renderizarQuadroKanban(
    tarefas,
    acoes,
    mostrarArquivadas = false
) {
    const quadro = document.querySelector("#quadro-kanban");

    quadro.replaceChildren();

    const colunas = mostrarArquivadas
        ? [
            { status: "arquivada", titulo: "Arquivadas" }
        ]
        : [
            { status: "pendente", titulo: "Pendentes" },
            { status: "em_andamento", titulo: "Em andamento" },
            { status: "concluida", titulo: "Concluídas" }
        ];

    let idArrastado = null;

    colunas.forEach(coluna => {
        const tarefasColuna = tarefas.filter(
            tarefa => tarefa.status === coluna.status
        );

        const elemento = document.createElement("section");

        elemento.className = "kanban-coluna";
        elemento.dataset.status = coluna.status;

        const cabecalho = document.createElement("div");
        cabecalho.className = "kanban-cabecalho";

        const titulo = document.createElement("h3");
        titulo.textContent = coluna.titulo;

        const contador = document.createElement("span");
        contador.className = "kanban-contador";
        contador.textContent = tarefasColuna.length;

        cabecalho.append(titulo, contador);

        const lista = document.createElement("div");
        lista.className = "kanban-tarefas";

        if (tarefasColuna.length === 0) {
            const vazio = document.createElement("p");

            vazio.className = "kanban-vazio";
            vazio.textContent = "Nenhuma tarefa";

            lista.appendChild(vazio);
        }

        tarefasColuna.forEach(tarefa => {
            const fragmento = criarCardTarefa(
                tarefa,
                acoes,
                "kanban"
            );

            const card = fragmento.querySelector(".tarefa");

            if (tarefa.status !== "arquivada") {
                card.draggable = true;

                card.addEventListener("dragstart", event => {
                    idArrastado = tarefa.id;

                    event.dataTransfer.effectAllowed = "move";

                    event.dataTransfer.setData(
                        "text/plain",
                        tarefa.id
                    );

                    card.classList.add("kanban-arrastando");
                });

                card.addEventListener("dragend", () => {
                    idArrastado = null;

                    card.classList.remove("kanban-arrastando");

                    quadro.querySelectorAll(".kanban-coluna")
                        .forEach(item => {
                            item.classList.remove("recebendo-tarefa");
                        });
                });

                const select = document.createElement("select");

                select.className = "kanban-mover";

                select.setAttribute(
                    "aria-label",
                    `Alterar situação de ${tarefa.descricao}`
                );

                colunas.forEach(destino => {
                    select.appendChild(
                        new Option(destino.titulo, destino.status)
                    );
                });

                select.value = tarefa.status;

                select.addEventListener("change", () => {
                    const novoStatus = select.value;

                    select.value = tarefa.status;

                    acoes.mover(tarefa.id, novoStatus);
                });

                card.appendChild(select);
            }

            lista.appendChild(fragmento);
        });

        if (coluna.status !== "arquivada") {
            elemento.addEventListener("dragover", event => {
                if (idArrastado === null) {
                    return;
                }

                event.preventDefault();

                event.dataTransfer.dropEffect = "move";

                elemento.classList.add("recebendo-tarefa");
            });

            elemento.addEventListener("dragleave", event => {
                if (!elemento.contains(event.relatedTarget)) {
                    elemento.classList.remove("recebendo-tarefa");
                }
            });

            elemento.addEventListener("drop", event => {
                if (idArrastado === null) {
                    return;
                }

                event.preventDefault();

                const id = idArrastado;

                idArrastado = null;

                elemento.classList.remove("recebendo-tarefa");

                acoes.mover(id, coluna.status);
            });
        }

        elemento.append(cabecalho, lista);

        quadro.appendChild(elemento);
    });
}

function obterStatusCalendario(tarefa) {
    return tarefaEstaAtrasada(tarefa)
        ? "atrasada"
        : tarefa.status;
}


export function renderizarCalendario(
    tarefas,
    mesAtual,
    diaSelecionado,
    acoes,
    selecionarDia
) {
    const calendarioDias = document.querySelector(
        "#calendario-dias"
    );

    const calendarioMes = document.querySelector(
        "#calendario-mes"
    );

    const calendarioDia = document.querySelector(
        "#calendario-dia-selecionado"
    );

    const calendarioQuantidade = document.querySelector(
        "#calendario-quantidade"
    );

    const calendarioTarefas = document.querySelector(
        "#calendario-tarefas"
    );

    const hoje = obterDataLocal();

    const chaveMes = obterDataLocal(mesAtual).slice(0, 7);

    const tarefasMes = tarefas.filter(
        tarefa => tarefa.data.startsWith(chaveMes)
    );

    calendarioMes.textContent = formatarMes(mesAtual);

    calendarioDias.replaceChildren();

    const dias = obterDiasDoMes(mesAtual);

    const fragmento = document.createDocumentFragment();

    dias.forEach(data => {
        if (data === null) {
            const vazio = document.createElement("div");

            vazio.className = "calendario-dia-vazio";
            vazio.setAttribute("aria-hidden", "true");

            fragmento.appendChild(vazio);

            return;
        }

        const tarefasDia = tarefasMes.filter(
            tarefa => tarefa.data === data
        );

        const botao = document.createElement("button");

        botao.type = "button";
        botao.className = "calendario-dia";
        botao.dataset.data = data;

        botao.setAttribute(
            "aria-label",
            `${formatarDiaCompleto(data)}, ${tarefasDia.length} tarefa(s)`
        );

        botao.setAttribute(
            "aria-pressed",
            String(data === diaSelecionado)
        );

        botao.classList.toggle(
            "dia-selecionado",
            data === diaSelecionado
        );

        botao.classList.toggle(
            "dia-hoje",
            data === hoje
        );

        if (data === hoje) {
            botao.setAttribute("aria-current", "date");
        }

        const numero = document.createElement("strong");

        numero.textContent = Number(data.split("-")[2]);

        const marcadores = document.createElement("div");

        marcadores.className = "calendario-marcadores";

        tarefasDia.slice(0, 4).forEach(tarefa => {
            const marcador = document.createElement("span");

            marcador.dataset.status =
                obterStatusCalendario(tarefa);

            marcador.setAttribute("aria-hidden", "true");

            marcadores.appendChild(marcador);
        });

        if (tarefasDia.length > 0) {
            const quantidade = document.createElement("small");

            quantidade.className = "calendario-contagem";

            quantidade.textContent = tarefasDia.length;

            quantidade.setAttribute("aria-hidden", "true");

            botao.append(numero, marcadores, quantidade);

        } else {
            botao.appendChild(numero);
        }

        botao.addEventListener("click", () => {
            selecionarDia(data);
        });

        fragmento.appendChild(botao);
    });

    calendarioDias.appendChild(fragmento);

    const tarefasSelecionadas = tarefasMes.filter(
        tarefa => tarefa.data === diaSelecionado
    );

    calendarioDia.textContent =
        formatarDiaCompleto(diaSelecionado);

    calendarioQuantidade.textContent =
        tarefasSelecionadas.length === 1
            ? "1 tarefa para este dia"
            : `${tarefasSelecionadas.length} tarefas para este dia`;

    calendarioTarefas.replaceChildren();

    if (tarefasSelecionadas.length === 0) {
        const vazio = document.createElement("p");

        vazio.className = "calendario-vazio";
        vazio.textContent =
            "Nenhuma tarefa encontrada para este dia.";

        calendarioTarefas.appendChild(vazio);

    } else {
        tarefasSelecionadas.forEach(tarefa => {
            calendarioTarefas.appendChild(
                criarCardTarefa(
                    tarefa,
                    acoes,
                    "calendario"
                )
            );
        });
    }

    return tarefasMes.length;
}