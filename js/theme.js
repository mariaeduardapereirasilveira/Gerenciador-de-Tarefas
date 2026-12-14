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

    botao.setAttribute(
        "aria-pressed",
        String(tema === "escuro")
    );

    document.querySelector("#icone-tema").textContent =
        tema === "escuro" ? "☀" : "☾";
}


export function configurarTema() {
    const botao = document.querySelector("#alternar-tema");

    let tema = carregarTema();

    aplicarTema(tema);

    botao.addEventListener("click", () => {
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
    });
}