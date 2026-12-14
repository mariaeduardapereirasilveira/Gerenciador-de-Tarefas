export function confirmarAcao({
    titulo,
    mensagem,
    textoConfirmar = "Confirmar"
}) {
    const modal = document.querySelector("#modal-confirmacao");

    if (modal.open) {
        return Promise.resolve(false);
    }

    const tituloModal = document.querySelector("#modal-titulo");

    const mensagemModal = document.querySelector("#modal-mensagem");

    const btnConfirmar = document.querySelector("#modal-confirmar");

    tituloModal.textContent = titulo;
    mensagemModal.textContent = mensagem;
    btnConfirmar.textContent = textoConfirmar;

    modal.returnValue = "cancelar";

    return new Promise(resolve => {
        modal.addEventListener("close", () => {
            resolve(modal.returnValue === "confirmar");
        }, { once: true });

        modal.showModal();
    });
}