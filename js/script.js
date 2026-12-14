import { toast } from "./toast.js";

import {
    obterLimitesData,
    obterDataLocal
} from "./date-utils.js";

import {
    gravarTarefas,
    carregarTarefasArmazenadas
} from "./storage.js";

import {
    gerarId,
    criarTarefa,
    obterTarefa,
    editarTarefa as editar,
    reabrirTarefa as reabrir,
    concluirTarefa as concluir,
    excluirTarefa as excluir,
    arquivarTarefasAntigas as arquivar,
    filtrarTarefas,
    obterIndicadores,
    alterarStatusTarefa,
} from "./tasks.js";

import {
    renderizarIndicadores,
    renderizarListaTarefas,
    renderizarQuadroKanban,
    renderizarCalendario
} from "./render.js";

import {
    carregarCategoriasArmazenadas,
    gravarCategorias,
    listarCategorias,
    categoriaPadrao,
    validarCategoria
} from "./categories.js";
import { configurarTema } from "./theme.js";
import { confirmarAcao } from "./modal.js";


let tarefas = [];
let aplicacaoInicializada = false;
let ultimoDiaVerificado = obterDataLocal();
let armazenamentoDisponivel = true;
let tarefaEmEdicao = null;
let visualizacaoAtual = "lista";
let mesCalendario = new Date();

let diaCalendario = obterDataLocal(mesCalendario);
let categoriasPersonalizadas = [];
let categoriasDisponiveis = true;

const formTarefa = document.querySelector("#form-tarefa");
const tituloFormulario = document.querySelector(
    "#titulo-formulario"
);

const descricaoFormulario = document.querySelector(
    "#descricao-formulario"
);
const descricao = document.querySelector("#descricao");
const categoria = document.querySelector("#categoria");
const prioridade = document.querySelector("#prioridade");
const data = document.querySelector("#data");

const btnAdicionar = formTarefa.querySelector(
    'button[type="submit"]'
);

const btnCancelarEdicao = document.querySelector(
    "#cancelar-edicao"
);

const selectSituacao = document.querySelector("#filtro-status");
const selectCategoria = document.querySelector("#filtro-categoria");
const inputBusca = document.querySelector("#busca-tarefa");
const selectPrioridade = document.querySelector("#filtro-prioridade");
const selectOrdenacao = document.querySelector("#ordenacao");
const percentualProgresso = document.querySelector("#percentual-progresso");
const textoProgresso = document.querySelector("#texto-progresso");
const barraProgressoPreenchimento = document.querySelector("#barra-progresso-preenchimento");
const nomeCategoria = document.querySelector("#nome-categoria");

const selectGerenciarCategoria = document.querySelector(
    "#gerenciar-categoria"
);

const btnAdicionarCategoria = document.querySelector(
    "#adicionar-categoria"
);

const btnRenomearCategoria = document.querySelector(
    "#renomear-categoria"
);

const btnExcluirCategoria = document.querySelector(
    "#excluir-categoria"
);
const listaTarefas = document.querySelector("#lista-tarefas");

const quadroKanban = document.querySelector("#quadro-kanban");
const calendario = document.querySelector("#calendario");

const btnMesAnterior = document.querySelector("#mes-anterior");

const btnMesSeguinte = document.querySelector("#mes-seguinte");

const btnCalendarioHoje = document.querySelector("#calendario-hoje");
const dicaGestos = document.querySelector(".dica-gestos");

const botoesVisualizacao = document.querySelectorAll(
    "[data-visualizacao]"
);
const filtro = {
    situacao: "todas",
    categoria: "todas",
    prioridade: "todas",
    busca: "",
    ordenacao: "cadastro"
};


function configurarData() {
    const limites = obterLimitesData();

    data.value = limites.hoje;
    data.min = limites.minimo;
    data.max = limites.maximo;
}


function salvarTarefas(novasTarefas = tarefas) {
    if (!armazenamentoDisponivel) {
        toast("O armazenamento está indisponível.", "warning");
        return false;
    }

    try {
        gravarTarefas(novasTarefas);

        tarefas = novasTarefas;

        return true;

    } catch (error) {
        console.error("Erro ao salvar tarefas:", error);

        toast("Não foi possível salvar as tarefas.", "warning");

        return false;
    }
}


function carregarTarefas() {
    try {
        const resultado =
            carregarTarefasArmazenadas(gerarId);

        tarefas = resultado.tarefas;

        if (resultado.backupCriado) {
            toast(
                "Foram encontrados dados inválidos. Uma cópia de segurança foi criada.",
                "warning"
            );
        }

        if (resultado.erro) {
            throw resultado.erro;
        }

    } catch (error) {
        armazenamentoDisponivel = false;

        console.error("Erro ao carregar tarefas:", error);

        toast(
            "Não foi possível acessar ou atualizar as tarefas armazenadas.",
            "warning"
        );
    }

    atualizarInterface();
}


function atualizarInterface() {
    const tarefasFiltradas = filtrarTarefas(tarefas, filtro);

    const indicadores = obterIndicadores(tarefas);

    const acoes = {
        editar: iniciarEdicao,
        concluir: concluirTarefa,
        reabrir: reabrirTarefa,
        excluir: excluirTarefa,
        mover: moverTarefa
    };

    listaTarefas.hidden =
        visualizacaoAtual !== "lista";

    dicaGestos.hidden =
        visualizacaoAtual !== "lista";

    quadroKanban.hidden =
        visualizacaoAtual !== "kanban";

    calendario.hidden =
        visualizacaoAtual !== "calendario";

    let quantidadeVisivel = tarefasFiltradas.length;

    switch (visualizacaoAtual) {
        case "lista":
            renderizarListaTarefas(
                tarefasFiltradas,
                tarefas.length,
                acoes
            );

            break;

        case "kanban":
            renderizarQuadroKanban(
                tarefasFiltradas,
                acoes,
                filtro.situacao === "arquivada"
            );

            break;

        case "calendario":
            quantidadeVisivel = renderizarCalendario(
                tarefasFiltradas,
                mesCalendario,
                diaCalendario,
                acoes,
                selecionarDiaCalendario
            );

            break;
    }

    renderizarIndicadores(
        indicadores,
        quantidadeVisivel
    );
}

function limparFormulario() {
    tarefaEmEdicao = null;

    formTarefa.reset();

    configurarData();

    btnAdicionar.textContent = "Adicionar tarefa";
    tituloFormulario.textContent = "Nova tarefa";

    descricaoFormulario.textContent =
        "Preencha os dados para adicionar uma tarefa.";
    btnCancelarEdicao.hidden = true;
}


function iniciarEdicao(id) {
    const tarefa = obterTarefa(tarefas, id);

    if (
        !tarefa ||
        !["pendente", "em_andamento"].includes(tarefa.status)
    ) {
        return;
    }

    tarefaEmEdicao = id;

    configurarData();

    if (tarefa.data < data.min) {
        data.min = tarefa.data;
    }

    if (tarefa.data > data.max) {
        data.max = tarefa.data;
    }

    descricao.value = tarefa.descricao;
    categoria.value = tarefa.categoria;
    prioridade.value = tarefa.prioridade;
    data.value = tarefa.data;

    btnAdicionar.textContent = "Salvar alterações";
    tituloFormulario.textContent = "Editar tarefa";

    descricaoFormulario.textContent =
        "Atualize as informações da tarefa selecionada.";
    btnCancelarEdicao.hidden = false;

    formTarefa.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

    descricao.focus({ preventScroll: true });
}

function configurarFormulario() {
    btnCancelarEdicao.onclick = () => {
        limparFormulario();
    };

    formTarefa.onsubmit = (event) => {
        event.preventDefault();

        if (
            descricao.value.trim() === "" ||
            categoria.value === "" ||
            prioridade.value === "" ||
            data.value === ""
        ) {
            toast("Preencha todos os campos.", "warning");
            return;
        }

        if (
            data.value < data.min ||
            data.value > data.max
        ) {
            toast("A data escolhida não é válida.", "warning");
            return;
        }

        const dados = {
            descricao: descricao.value,
            categoria: categoria.value,
            prioridade: prioridade.value,
            data: data.value
        };

        if (tarefaEmEdicao !== null) {
            salvarEdicao(dados);
        } else {
            adicionarTarefa(dados);
        }
    };
}


function adicionarTarefa(dados) {
    const tarefa = criarTarefa(dados);

    if (!tarefa) {
        toast("Os dados da tarefa são inválidos.", "warning");
        return;
    }

    const novasTarefas = [...tarefas, tarefa];

    if (!salvarTarefas(novasTarefas)) {
        return;
    }

    limparFormulario();

    atualizarInterface();

    toast("Tarefa adicionada com sucesso!", "success");
}


function salvarEdicao(dados) {
    const novasTarefas = editar(
        tarefas,
        tarefaEmEdicao,
        dados
    );

    if (novasTarefas === null) {
        toast("Os dados da tarefa são inválidos.", "warning");
        return;
    }

    if (novasTarefas === tarefas) {
        toast("Não foi possível editar esta tarefa.", "warning");

        limparFormulario();
        return;
    }

    if (!salvarTarefas(novasTarefas)) {
        return;
    }

    limparFormulario();

    atualizarInterface();

    toast("Tarefa atualizada com sucesso!", "success");
}


function concluirTarefa(id) {
    const novasTarefas = concluir(tarefas, id);

    if (novasTarefas === tarefas) {
        return;
    }

    if (!salvarTarefas(novasTarefas)) {
        return;
    }

    if (tarefaEmEdicao === id) {
        limparFormulario();
    }

    atualizarInterface();

    toast("Tarefa concluída!", "success");
}


function reabrirTarefa(id) {
    const novasTarefas = reabrir(tarefas, id);

    if (novasTarefas === tarefas) {
        return;
    }

    if (!salvarTarefas(novasTarefas)) {
        return;
    }

    if (
        ["concluida", "arquivada"].includes(filtro.situacao)
    ) {
        filtro.situacao = "pendente";
        selectSituacao.value = "pendente";
    }

    atualizarInterface();

    toast("Tarefa reaberta com sucesso!", "success");
}


async function excluirTarefa(id) {
    const tarefa = obterTarefa(tarefas, id);

    if (!tarefa) {
        return;
    }

    const confirmacao = await confirmarAcao({
        titulo: "Excluir tarefa?",
        mensagem: `Você está prestes a excluir a tarefa "${tarefa.descricao}". Essa ação não poderá ser desfeita.`,
        textoConfirmar: "Excluir tarefa"
    });

    if (!confirmacao) {
        return;
    }

    const novasTarefas = excluir(tarefas, id);

    if (novasTarefas === tarefas) {
        return;
    }

    if (!salvarTarefas(novasTarefas)) {
        return;
    }

    if (tarefaEmEdicao === id) {
        limparFormulario();
    }

    atualizarInterface();

    toast("Tarefa excluída!", "success");
}


function arquivarTarefasAntigas() {
    const novasTarefas = arquivar(tarefas);

    if (novasTarefas === tarefas) {
        return;
    }

    if (!salvarTarefas(novasTarefas)) {
        return;
    }

    atualizarInterface();
}


function configurarFiltros() {
    const controles = [
        {
            elemento: selectSituacao,
            propriedade: "situacao",
            evento: "change"
        },
        {
            elemento: selectCategoria,
            propriedade: "categoria",
            evento: "change"
        },
        {
            elemento: selectPrioridade,
            propriedade: "prioridade",
            evento: "change"
        },
        {
            elemento: inputBusca,
            propriedade: "busca",
            evento: "input"
        },
        {
            elemento: selectOrdenacao,
            propriedade: "ordenacao",
            evento: "change"
        }
    ];

    controles.forEach((controle) => {
        filtro[controle.propriedade] =
            controle.elemento.value;

        controle.elemento.addEventListener(
            controle.evento,
            () => {
                filtro[controle.propriedade] =
                    controle.elemento.value;

                atualizarInterface();
            }
        );
    });
}
function obterCategorias() {
    return listarCategorias(
        categoriasPersonalizadas,
        tarefas
    );
}


function preencherSelect(select, nomes, valorInicial, textoInicial, selecionado) {
    select.replaceChildren(
        new Option(textoInicial, valorInicial)
    );

    nomes.forEach(nome => {
        select.appendChild(new Option(nome, nome));
    });

    select.value = nomes.includes(selecionado)
        ? selecionado
        : valorInicial;
}


function sincronizarCategorias() {
    const categorias = obterCategorias();

    const personalizadas = categorias.filter(
        nome => !categoriaPadrao(nome)
    );

    preencherSelect(
        categoria,
        categorias,
        "",
        "Selecione uma categoria",
        categoria.value
    );

    preencherSelect(
        selectCategoria,
        categorias,
        "todas",
        "Todas",
        selectCategoria.value
    );

    preencherSelect(
        selectGerenciarCategoria,
        personalizadas,
        "",
        "Selecionar categoria",
        selectGerenciarCategoria.value
    );

    filtro.categoria = selectCategoria.value;
}


function carregarCategorias() {
    try {
        categoriasPersonalizadas =
            carregarCategoriasArmazenadas();

    } catch (error) {
        categoriasDisponiveis = false;

        console.error("Erro ao carregar categorias:", error);

        toast(
            "Não foi possível carregar as categorias.",
            "warning"
        );
    }

    sincronizarCategorias();
    atualizarInterface();
}


async function alterarCategoria(acao) {
    if (!categoriasDisponiveis || !armazenamentoDisponivel) {
        toast("O armazenamento está indisponível.", "warning");
        return;
    }

    const categorias = obterCategorias();

    const antiga = acao === "adicionar"
        ? null
        : selectGerenciarCategoria.value;

    if (
        acao !== "adicionar" &&
        (!antiga || categoriaPadrao(antiga))
    ) {
        toast("Selecione uma categoria personalizada.", "warning");
        return;
    }

    const nova = acao === "excluir"
        ? "Outros"
        : nomeCategoria.value.trim();

    if (
        acao !== "excluir" &&
        !validarCategoria(nova, categorias, antiga)
    ) {
        toast(
            "Informe um nome válido e não repetido.",
            "warning"
        );

        return;
    }

    if (antiga === nova) {
        return;
    }

    if (acao === "excluir") {
        const confirmacao = await confirmarAcao({
            titulo: "Excluir categoria?",
            mensagem: `As tarefas da categoria "${antiga}" serão transferidas para Outros. Nenhuma tarefa será excluída.`,
            textoConfirmar: "Excluir categoria"
        });

        if (!confirmacao) {
            return;
        }
    }

    const personalizadas = categorias.filter(
        nome => !categoriaPadrao(nome) && nome !== antiga
    );

    if (acao !== "excluir") {
        personalizadas.push(nova);
    }

    const precisaAtualizarTarefas =
        antiga !== null &&
        tarefas.some(tarefa => tarefa.categoria === antiga);

    if (precisaAtualizarTarefas) {
        const novasTarefas = tarefas.map(tarefa =>
            tarefa.categoria === antiga
                ? { ...tarefa, categoria: nova }
                : tarefa
        );

        if (!salvarTarefas(novasTarefas)) {
            return;
        }
    }

    let categoriaSalva = true;

    try {
        gravarCategorias(personalizadas);

        categoriasPersonalizadas = personalizadas;

    } catch (error) {
        categoriaSalva = false;

        console.error("Erro ao salvar categorias:", error);
    }

    if (!categoriaSalva && !precisaAtualizarTarefas) {
        toast("Não foi possível salvar a categoria.", "warning");
        return;
    }

    const categoriaFormulario = categoria.value;
    const categoriaFiltro = selectCategoria.value;

    sincronizarCategorias();

    if (antiga !== null && categoriaFormulario === antiga) {
        categoria.value = nova;
    }

    if (antiga !== null && categoriaFiltro === antiga) {
        selectCategoria.value = acao === "excluir"
            ? "todas"
            : nova;
    }

    filtro.categoria = selectCategoria.value;

    selectGerenciarCategoria.value = acao === "excluir"
        ? ""
        : nova;

    nomeCategoria.value = "";

    atualizarInterface();

    if (!categoriaSalva) {
        toast(
            "As tarefas foram atualizadas, mas não foi possível salvar a lista de categorias.",
            "warning"
        );

        return;
    }

    const mensagens = {
        adicionar: "Categoria adicionada com sucesso!",
        renomear: "Categoria renomeada com sucesso!",
        excluir: "Categoria excluída com sucesso!"
    };

    toast(mensagens[acao], "success");
}


function configurarCategorias() {
    btnAdicionarCategoria.onclick = () => {
        alterarCategoria("adicionar");
    };

    btnRenomearCategoria.onclick = () => {
        alterarCategoria("renomear");
    };

    btnExcluirCategoria.onclick = () => {
        alterarCategoria("excluir");
    };

    selectGerenciarCategoria.onchange = () => {
        nomeCategoria.value = selectGerenciarCategoria.value;
    };
}

function moverTarefa(id, status) {
    const novasTarefas = alterarStatusTarefa(
        tarefas,
        id,
        status
    );

    if (novasTarefas === tarefas) {
        return;
    }

    if (!salvarTarefas(novasTarefas)) {
        atualizarInterface();
        return;
    }

    if (
        tarefaEmEdicao === id &&
        status === "concluida"
    ) {
        limparFormulario();
    }

    atualizarInterface();

    toast("Situação atualizada com sucesso!", "success");
}


function configurarVisualizacoes() {
    botoesVisualizacao.forEach(botao => {
        botao.addEventListener("click", () => {
            visualizacaoAtual = botao.dataset.visualizacao;

            botoesVisualizacao.forEach(item => {
                item.setAttribute(
                    "aria-pressed",
                    String(
                        item.dataset.visualizacao === visualizacaoAtual
                    )
                );
            });

            atualizarInterface();
        });
    });
}


function selecionarDiaCalendario(data) {
    diaCalendario = data;

    atualizarInterface();

    document.querySelector(
        `.calendario-dia[data-data="${data}"]`
    )?.focus({ preventScroll: true });
}


function alterarMesCalendario(direcao) {
    const ano = mesCalendario.getFullYear();
    const mes = mesCalendario.getMonth();

    mesCalendario = new Date(ano, mes + direcao, 1);

    diaCalendario = obterDataLocal(mesCalendario);

    atualizarInterface();
}


function configurarCalendario() {
    btnMesAnterior.onclick = () => {
        alterarMesCalendario(-1);
    };

    btnMesSeguinte.onclick = () => {
        alterarMesCalendario(1);
    };

    btnCalendarioHoje.onclick = () => {
        const hoje = new Date();

        mesCalendario = new Date(
            hoje.getFullYear(),
            hoje.getMonth(),
            1
        );

        diaCalendario = obterDataLocal(hoje);

        atualizarInterface();
    };
}

function verificarAtualizacoes() {
    const hoje = obterDataLocal();

    arquivarTarefasAntigas();

    if (hoje !== ultimoDiaVerificado) {
        ultimoDiaVerificado = hoje;

        atualizarInterface();
    }
}

function inicializar() {
    if (aplicacaoInicializada) {
        return;
    }

    aplicacaoInicializada = true;

    configurarTema();
    limparFormulario();
    configurarFiltros();
    configurarFormulario();
    configurarVisualizacoes();
    configurarCalendario();
    carregarTarefas();
    carregarCategorias();
    configurarCategorias();

    verificarAtualizacoes();

    setInterval(
        verificarAtualizacoes,
        60 * 1000
    );
}

inicializar();


