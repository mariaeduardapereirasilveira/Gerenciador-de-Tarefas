import { toast } from "./toast.js";

const STORAGE_KEY = "lume_tema";

function carregarTema() {
    try {
        return localStorage.getItem(STORAGE_KEY) === "escuro"
            ? "escuro"
            : "claro";

    } catch (error) {
        console.error("Erro ao carregar tema:", error);

        return "claro";
    }
}

function aplicarTema(tema) {
    document.documentElement.dataset.tema = tema;

    const botao = document.querySelector("#alternar-tema");
    const icone = document.querySelector("#icone-tema");
    const titulo = document.querySelector("#botao-tema-titulo");
    const subtitulo = document.querySelector("#botao-tema-subtitulo");

    const escuro = tema === "escuro";

    botao.setAttribute("aria-pressed", String(escuro));

    icone.textContent = escuro ? "☀" : "☾";

    titulo.textContent = escuro
        ? "Tema claro"
        : "Tema escuro";

    subtitulo.textContent = escuro
        ? "Wine & Butter"
        : "Cherry & Pistachio";
}

export function configurarTema() {
    const botao = document.querySelector("#alternar-tema");

    let tema = carregarTema();

    aplicarTema(tema);

    botao.onclick = () => {
        tema = tema === "escuro"
            ? "claro"
            : "escuro";

        aplicarTema(tema);

        try {
            localStorage.setItem(STORAGE_KEY, tema);

        } catch (error) {
            console.error("Erro ao salvar tema:", error);

            toast(
                "Não foi possível salvar a preferência de tema.",
                "warning"
            );
        }
    };
}