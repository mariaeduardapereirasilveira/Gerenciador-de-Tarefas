import { validarTarefa } from "./validator.js";
import { dataEstaAtrasada } from "./date-utils.js";

export function gerarId() {
    return crypto.randomUUID();
}


export function criarTarefa(dados) {
    const tarefa = {
        id: gerarId(),
        descricao: dados.descricao.trim(),
        categoria: dados.categoria,
        prioridade: dados.prioridade,
        data: dados.data,
        status: "pendente",
        dataConclusao: null,
        dataArquivamento: null
    };

    if (!validarTarefa(tarefa)) {
        return null;
    }

    return tarefa;
}


export function obterTarefa(tarefas, id) {
    return tarefas.find(
        tarefa => tarefa.id === id
    ) ?? null;
}


export function concluirTarefa(tarefas, id) {
    const tarefa = obterTarefa(tarefas, id);

    if (
        !tarefa ||
        !["pendente", "em_andamento"].includes(tarefa.status)
    ) {
        return tarefas;
    }

    return alterarStatusTarefa(
        tarefas,
        id,
        "concluida"
    );
}


export function excluirTarefa(tarefas, id) {
    if (!obterTarefa(tarefas, id)) {
        return tarefas;
    }

    return tarefas.filter(
        tarefa => tarefa.id !== id
    );
}


export function arquivarTarefasAntigas(tarefas) {
    const agora = Date.now();
    const seteDias = 7 * 24 * 60 * 60 * 1000;

    let houveAlteracao = false;

    const novasTarefas = tarefas.map((tarefa) => {
        if (
            tarefa.status !== "concluida" ||
            !tarefa.dataConclusao
        ) {
            return tarefa;
        }

        const conclusao = new Date(
            tarefa.dataConclusao
        ).getTime();

        if (
            !Number.isFinite(conclusao) ||
            agora - conclusao < seteDias
        ) {
            return tarefa;
        }

        houveAlteracao = true;

        return {
            ...tarefa,
            status: "arquivada",
            dataArquivamento: new Date().toISOString()
        };
    });

    return houveAlteracao
        ? novasTarefas
        : tarefas;
}


export function tarefaEstaAtrasada(tarefa) {
    return (
        ["pendente", "em_andamento"].includes(tarefa.status) &&
        dataEstaAtrasada(tarefa.data)
    );
}


function normalizarTexto(texto) {
    return texto
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim();
}


export function ordenarTarefas(tarefas, ordenacao) {
    const resultado = [...tarefas];

    const prioridades = {
        Alta: 3,
        Média: 2,
        Baixa: 1
    };

    switch (ordenacao) {
        case "data-asc":
            resultado.sort((a, b) =>
                a.data.localeCompare(b.data)
            );
            break;

        case "data-desc":
            resultado.sort((a, b) =>
                b.data.localeCompare(a.data)
            );
            break;

        case "prioridade":
            resultado.sort((a, b) =>
                prioridades[b.prioridade] -
                prioridades[a.prioridade] ||
                a.data.localeCompare(b.data)
            );
            break;

        case "alfabetica":
            resultado.sort((a, b) =>
                a.descricao.localeCompare(
                    b.descricao,
                    "pt-BR",
                    { sensitivity: "base" }
                )
            );
            break;
    }

    return resultado;
}


export function filtrarTarefas(tarefas, filtros) {
    const busca = normalizarTexto(filtros.busca ?? "");

    const tarefasFiltradas = tarefas.filter((tarefa) => {
        let situacaoOk;

        if (filtros.situacao === "todas") {
            situacaoOk = tarefa.status !== "arquivada";
        } else if (filtros.situacao === "atrasadas") {
            situacaoOk = tarefaEstaAtrasada(tarefa);
        } else {
            situacaoOk = tarefa.status === filtros.situacao;
        }

        const categoriaOk =
            filtros.categoria === "todas" ||
            tarefa.categoria === filtros.categoria;

        const prioridadeOk =
            !filtros.prioridade ||
            filtros.prioridade === "todas" ||
            tarefa.prioridade === filtros.prioridade;

        const buscaOk = normalizarTexto(
            tarefa.descricao
        ).includes(busca);

        return (
            situacaoOk &&
            categoriaOk &&
            prioridadeOk &&
            buscaOk
        );
    });

    return ordenarTarefas(
        tarefasFiltradas,
        filtros.ordenacao
    );
}


export function obterIndicadores(tarefas) {
    const ativas = tarefas.filter(
        tarefa => tarefa.status !== "arquivada"
    );

    const pendentes = ativas.filter(
        tarefa => ["pendente", "em_andamento"].includes(tarefa.status)
    ).length;

    const concluidas = ativas.filter(
        tarefa => tarefa.status === "concluida"
    ).length;

    const arquivadas = tarefas.filter(
        tarefa => tarefa.status === "arquivada"
    ).length;

    const atrasadas = ativas.filter(
        tarefaEstaAtrasada
    ).length;

    const progresso = ativas.length > 0
        ? Math.round(concluidas / ativas.length * 100)
        : 0;

    return {
        total: ativas.length,
        pendentes,
        concluidas,
        arquivadas,
        atrasadas,
        progresso
    };
}
export function editarTarefa(tarefas, id, dados) {
    const tarefa = obterTarefa(tarefas, id);
    if (
        !tarefa ||
        !["pendente", "em_andamento"].includes(tarefa.status)
    ) {
        return tarefas;
    }

    const tarefaAtualizada = {
        ...tarefa,
        descricao: dados.descricao.trim(),
        categoria: dados.categoria,
        prioridade: dados.prioridade,
        data: dados.data
    };

    if (!validarTarefa(tarefaAtualizada)) {
        return null;
    }

    return tarefas.map(item =>
        item.id === id ? tarefaAtualizada : item
    );
}


export function reabrirTarefa(tarefas, id) {
    const tarefa = obterTarefa(tarefas, id);

    if (
        !tarefa ||
        !["concluida", "arquivada"].includes(tarefa.status)
    ) {
        return tarefas;
    }

    return tarefas.map((item) => {
        if (item.id !== id) {
            return item;
        }

        return {
            ...item,
            status: "pendente",
            dataConclusao: null,
            dataArquivamento: null
        };
    });
}
export function alterarStatusTarefa(tarefas, id, status) {
    const tarefa = obterTarefa(tarefas, id);

    const statusPermitidos = [
        "pendente",
        "em_andamento",
        "concluida"
    ];

    if (
        !tarefa ||
        tarefa.status === "arquivada" ||
        tarefa.status === status ||
        !statusPermitidos.includes(status)
    ) {
        return tarefas;
    }

    return tarefas.map(item => {
        if (item.id !== id) {
            return item;
        }

        return {
            ...item,
            status,
            dataConclusao: status === "concluida"
                ? new Date().toISOString()
                : null,
            dataArquivamento: null
        };
    });
}