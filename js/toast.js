const TIPOS = {
    success: {
        titulo: "Sucesso!",
        icone: "✓"
    },
    warning: {
        titulo: "Atenção",
        icone: "!"
    },
    error: {
        titulo: "Erro",
        icone: "×"
    },
    info: {
        titulo: "Informação",
        icone: "i"
    }
};


export function toast(mensagem, tipo = "info") {
    const container = document.querySelector("#lume-toasts");

    const regiaoLive = document.querySelector("#lume-toast-live");

    if (!container) {
        console.warn(mensagem);
        return;
    }

    const tipoValido = Object.hasOwn(TIPOS, tipo)
        ? tipo
        : "info";

    const configuracao = TIPOS[tipoValido];
    const duplicada = [...container.children].some(item =>
        item.classList.contains(`lume-toast-${tipoValido}`) &&
        item.querySelector("p")?.textContent === mensagem
    );

    if (duplicada) {
        return;
    }
    const elemento = document.createElement("article");

    elemento.className = `lume-toast lume-toast-${tipoValido}`;

    const icone = document.createElement("span");

    icone.className = "lume-toast-icone";
    icone.textContent = configuracao.icone;
    icone.setAttribute("aria-hidden", "true");

    const conteudo = document.createElement("div");

    conteudo.className = "lume-toast-conteudo";

    const titulo = document.createElement("strong");

    titulo.textContent = configuracao.titulo;

    const texto = document.createElement("p");

    texto.textContent = mensagem;

    const fechar = document.createElement("button");

    fechar.type = "button";
    fechar.className = "lume-toast-fechar";
    fechar.textContent = "×";

    fechar.setAttribute(
        "aria-label",
        "Fechar notificação"
    );

    conteudo.append(titulo, texto);

    elemento.append(icone, conteudo, fechar);

    container.appendChild(elemento);

    if (regiaoLive) {
        regiaoLive.textContent =
            `${configuracao.titulo} ${mensagem}`;
    }

    let temporizador;

    function removerToast() {
        clearTimeout(temporizador);

        elemento.remove();
    }

    function iniciarTemporizador() {
        clearTimeout(temporizador);

        if (
            elemento.matches(":hover") ||
            elemento.contains(document.activeElement)
        ) {
            return;
        }

        temporizador = setTimeout(
            removerToast,
            tipoValido === "error" ? 8000 : 5000
        );
    }
    fechar.addEventListener("click", removerToast);

    elemento.addEventListener("mouseenter", () => {
        clearTimeout(temporizador);
    });

    elemento.addEventListener(
        "mouseleave",
        iniciarTemporizador
    );

    elemento.addEventListener("focusin", () => {
        clearTimeout(temporizador);
    });

    elemento.addEventListener("focusout", () => {
        queueMicrotask(iniciarTemporizador);
    });

    iniciarTemporizador();
}