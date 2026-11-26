import { configurarNavegacaoAutenticada } from "./navegacao.js";

const cliente = configurarNavegacaoAutenticada();
const listaCompras = document.querySelector("#listaCompras");
const mensagem = document.querySelector("#mensagemHistorico");

function formatarMoeda(valor) {
    return Number(valor).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

function formatarData(valor) {
    const data = new Date(valor);
    return Number.isNaN(data.getTime())
        ? "Data indisponível"
        : data.toLocaleString("pt-BR");
}

function criarCompra(compra) {
    const artigo = document.createElement("article");
    artigo.className = "compra";

    const cabecalho = document.createElement("header");
    cabecalho.className = "compra-cabecalho";

    const titulo = document.createElement("h2");
    titulo.textContent = compra.codigo;

    const data = document.createElement("p");
    data.textContent = formatarData(compra.data_compra);
    cabecalho.append(titulo, data);

    const detalhes = document.createElement("div");
    detalhes.className = "compra-detalhes";

    const estado = document.createElement("span");
    estado.textContent = `Status: ${compra.estado}`;
    detalhes.append(estado);

    if (compra.nota_fiscal) {
        const nota = document.createElement("span");
        nota.textContent = `Nota fiscal: ${compra.nota_fiscal.codigo}`;

        const pagamento = document.createElement("span");
        pagamento.textContent =
            `Pagamento: ${compra.nota_fiscal.tipo_pagamento || "não informado"}`;

        detalhes.append(nota, pagamento);
    }

    const itens = document.createElement("div");
    itens.className = "itens-compra";

    compra.itens.forEach((item) => {
        const linha = document.createElement("div");
        linha.className = "item-compra";

        const descricao = document.createElement("span");
        descricao.textContent = `${item.nome} × ${item.quantidade}`;

        const subtotal = document.createElement("span");
        subtotal.textContent = formatarMoeda(item.subtotal);

        linha.append(descricao, subtotal);
        itens.append(linha);
    });

    const total = document.createElement("p");
    total.className = "total-compra";
    total.textContent = `Total: ${formatarMoeda(compra.valor_total)}`;

    artigo.append(cabecalho, detalhes, itens, total);
    return artigo;
}

async function carregarHistorico() {
    if (!cliente) {
        window.location.href = "../formularios/login.html";
        return;
    }

    try {
        const resposta = await fetch(
            `http://localhost:3000/compras/cliente/${cliente.id}`
        );
        const compras = await resposta.json();
        if (!resposta.ok) {
            throw new Error(compras.msg || "Não foi possível carregar o histórico");
        }
        if (!Array.isArray(compras)) {
            throw new Error("A API retornou um histórico em formato inválido");
        }

        if (compras.length === 0) {
            mensagem.textContent = "Você ainda não realizou nenhuma compra.";
            return;
        }

        mensagem.textContent = "";
        listaCompras.append(...compras.map(criarCompra));
    } catch (erro) {
        console.error("Erro ao carregar o histórico de compras:", erro);
        mensagem.textContent = erro.message || "Não foi possível carregar o histórico.";
    }
}

carregarHistorico();
