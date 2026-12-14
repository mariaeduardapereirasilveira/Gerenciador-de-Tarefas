import { validarData } from "./date-utils.js";

export function validarTarefa(tarefa) {
    return (
        tarefa !== null &&
        typeof tarefa === "object" &&
        !Array.isArray(tarefa) &&

        typeof tarefa.descricao === "string" &&
        tarefa.descricao.trim() !== "" &&

        typeof tarefa.categoria === "string" &&
        tarefa.categoria.trim() !== "" &&

        ["Baixa", "Média", "Alta"].includes(
            tarefa.prioridade
        ) &&

        validarData(tarefa.data) &&

        ["pendente", "em_andamento","concluida", "arquivada"].includes(
            tarefa.status
        )
    );
}