export function obterDataLocal(data = new Date()) {
    const ano = data.getFullYear();
    const mes = String(data.getMonth() + 1).padStart(2, "0");
    const dia = String(data.getDate()).padStart(2, "0");

    return `${ano}-${mes}-${dia}`;
}


export function validarData(data) {
    if (
        typeof data !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(data)
    ) {
        return false;
    }

    const dataConvertida = new Date(`${data}T00:00:00`);

    return (
        Number.isFinite(dataConvertida.getTime()) &&
        obterDataLocal(dataConvertida) === data
    );
}


export function formatarData(data) {
    if (!validarData(data)) {
        return "Data indisponível";
    }

    const [ano, mes, dia] = data.split("-");

    return `${dia}/${mes}/${ano}`;
}


export function obterLimitesData() {
    const hoje = new Date();

    const limitePassado = new Date(hoje);
    limitePassado.setFullYear(hoje.getFullYear() - 1);

    const limiteFuturo = new Date(hoje);
    limiteFuturo.setFullYear(hoje.getFullYear() + 5);

    return {
        hoje: obterDataLocal(hoje),
        minimo: obterDataLocal(limitePassado),
        maximo: obterDataLocal(limiteFuturo)
    };
}


export function dataEstaAtrasada(data) {
    return validarData(data) && data < obterDataLocal();
}
export function obterDiasDoMes(data) {
    const ano = data.getFullYear();
    const mes = data.getMonth();

    const primeiroDia = new Date(ano, mes, 1);

    const ultimoDia = new Date(ano, mes + 1, 0);

    const dias = Array.from(
        { length: primeiroDia.getDay() },
        () => null
    );

    for (let dia = 1; dia <= ultimoDia.getDate(); dia++) {
        dias.push(
            obterDataLocal(
                new Date(ano, mes, dia)
            )
        );
    }

    while (dias.length % 7 !== 0) {
        dias.push(null);
    }

    return dias;
}


export function formatarMes(data) {
    return data.toLocaleDateString("pt-BR", {
        month: "long",
        year: "numeric"
    });
}


export function formatarDiaCompleto(data) {
    if (!validarData(data)) {
        return "Data indisponível";
    }

    const [ano, mes, dia] = data.split("-").map(Number);

    return new Date(ano, mes - 1, dia)
        .toLocaleDateString("pt-BR", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        });
}