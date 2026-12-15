export function configurarGestos(card, tarefa, acoes) {
    let pointerId = null;
    let inicioX = 0;
    let inicioY = 0;
    let deslocamento = 0;
    let arrastando = false;

    const limite = 90;
    const deslocamentoMaximo = 130;

    function restaurarCard() {
        card.classList.remove(
            "arrastando",
            "gesto-concluir",
            "gesto-excluir"
        );

        card.style.removeProperty("--gesto-x");
    }

    function encerrarGesto() {
        const id = pointerId;

        pointerId = null;
        arrastando = false;
        deslocamento = 0;

        restaurarCard();

        if (
            id !== null &&
            card.hasPointerCapture(id)
        ) {
            card.releasePointerCapture(id);
        }
    }

    card.addEventListener("pointerdown", (event) => {
        if (
            pointerId !== null ||
            !event.isPrimary ||
            event.button !== 0 ||
            event.target.closest(
                "button, input, select, textarea, a"
            )
        ) {
            return;
        }

        pointerId = event.pointerId;
        inicioX = event.clientX;
        inicioY = event.clientY;

        card.setPointerCapture(pointerId);
    });

    card.addEventListener("pointermove", (event) => {
        if (event.pointerId !== pointerId) {
            return;
        }

        const movimentoX = event.clientX - inicioX;
        const movimentoY = event.clientY - inicioY;

        if (!arrastando) {
            if (
                Math.abs(movimentoX) < 10 &&
                Math.abs(movimentoY) < 10
            ) {
                return;
            }

            if (
                Math.abs(movimentoY) >
                Math.abs(movimentoX)
            ) {
                encerrarGesto();
                return;
            }

            arrastando = true;

            card.classList.add("arrastando");
        }

        deslocamento = Math.max(
            -deslocamentoMaximo,
            Math.min(
                deslocamentoMaximo,
                movimentoX
            )
        );

        if (
            !["pendente", "em_andamento"].includes(tarefa.status) &&
            deslocamento > 0
        ) {
            deslocamento = 0;
        }

        card.style.setProperty(
            "--gesto-x",
            `${deslocamento}px`
        );

        card.classList.toggle(
            "gesto-concluir",
            deslocamento > 0
        );

        card.classList.toggle(
            "gesto-excluir",
            deslocamento < 0
        );
    });

    card.addEventListener("pointerup", (event) => {
        if (event.pointerId !== pointerId) {
            return;
        }

        const concluir =
            arrastando &&
            deslocamento >= limite &&
            ["pendente", "em_andamento"].includes(tarefa.status);

        const excluir =
            arrastando &&
            deslocamento <= -limite;

        encerrarGesto();

        if (concluir) {
            acoes.concluir(tarefa.id);
        } else if (excluir) {
            acoes.excluir(tarefa.id);
        }
    });

    card.addEventListener("pointercancel", (event) => {
        if (event.pointerId === pointerId) {
            encerrarGesto();
        }
    });

    card.addEventListener("lostpointercapture", (event) => {
        if (event.pointerId === pointerId) {
            encerrarGesto();
        }
    });

    card.addEventListener("dragstart", (event) => {
        event.preventDefault();
    });
}