const STORAGE_KEY = "lume_categorias";

export const CATEGORIAS_PADRAO = [
    "Estudos",
    "Trabalho",
    "Pessoal",
    "Casa",
    "Outros"
];


export function carregarCategoriasArmazenadas() {
    const dados = localStorage.getItem(STORAGE_KEY);

    if (dados === null) {
        return [];
    }

    const categorias = JSON.parse(dados);

    if (
        !Array.isArray(categorias) ||
        categorias.some(item =>
            typeof item !== "string" || !item.trim()
        )
    ) {
        throw new Error("Categorias inválidas.");
    }

    return categorias;
}


export function gravarCategorias(categorias) {
    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(categorias)
    );
}


export function listarCategorias(personalizadas, tarefas) {
    return [...new Set([
        ...CATEGORIAS_PADRAO,
        ...personalizadas,
        ...tarefas.map(tarefa => tarefa.categoria)
    ])];
}


export function categoriaPadrao(nome) {
    return CATEGORIAS_PADRAO.includes(nome);
}


export function normalizarCategoria(nome) {
    return nome
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim();
}


export function validarCategoria(nome, categorias, antiga = null) {
    if (
        !nome.trim() ||
        nome.length > 40 ||
        normalizarCategoria(nome) === "todas"
    ) {
        return false;
    }

    return !categorias.some(categoria =>
        categoria !== antiga &&
        normalizarCategoria(categoria) ===
        normalizarCategoria(nome)
    );
}