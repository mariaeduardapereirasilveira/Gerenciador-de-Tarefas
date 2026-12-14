import { validarTarefa } from "./validator.js";

const STORAGE_KEY = "tarefas";
const BACKUP_KEY = "lume_tarefas_backup";


export function gravarTarefas(tarefas) {
    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(tarefas)
    );
}


export function carregarTarefasArmazenadas(gerarId) {
    const dados = localStorage.getItem(STORAGE_KEY);

    if (dados === null) {
        return {
            tarefas: [],
            backupCriado: false,
            erro: null
        };
    }

    let dadosConvertidos;

    try {
        dadosConvertidos = JSON.parse(dados);
    } catch {
        dadosConvertidos = null;
    }

    const dadosValidos = Array.isArray(dadosConvertidos)
        ? dadosConvertidos.filter(validarTarefa)
        : [];

    const dadosCorrompidos =
        !Array.isArray(dadosConvertidos) ||
        dadosValidos.length !== dadosConvertidos.length;

    const ids = new Set();

    const tarefas = dadosValidos.map((tarefa) => {
        let id = tarefa.id;

        if (
            typeof id !== "string" ||
            !id.trim() ||
            ids.has(id)
        ) {
            do {
                id = gerarId();
            } while (ids.has(id));
        }

        ids.add(id);

        return {
            ...tarefa,
            id,
            descricao: tarefa.descricao.trim(),
            dataConclusao: tarefa.dataConclusao ?? null
        };
    });

    let backupCriado = false;

    try {
        if (dadosCorrompidos) {
            localStorage.setItem(
                `${BACKUP_KEY}_${gerarId()}`,
                dados
            );

            backupCriado = true;
        }

        if (
            dadosCorrompidos ||
            JSON.stringify(tarefas) !== dados
        ) {
            gravarTarefas(tarefas);
        }

        return {
            tarefas,
            backupCriado,
            erro: null
        };

    } catch (erro) {
        return {
            tarefas,
            backupCriado,
            erro
        };
    }
}