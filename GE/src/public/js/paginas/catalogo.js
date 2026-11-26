import { atualizarContadorCarrinho, configurarNavegacaoAutenticada } from "./navegacao.js";

const lista = document.querySelector('#listaProdutos');
const mensagem = document.querySelector('#mensagemProdutos');
const buscaProdutos = document.querySelector("#buscaProdutos");
const filtroCategoria = document.querySelector("#filtroCategoria");
const API_PRODUTOS = 'http://localhost:3000/produtos';
const API_CATEGORIAS = 'http://localhost:3000/categorias';

const cliente = configurarNavegacaoAutenticada();
let produtosCatalogo = [];
let categoriasCatalogo = [];

function criarCard(produto) {
    const card = document.createElement('article');

    const nome = document.createElement('h2')
    nome.textContent = produto.nome

    const descricao = document.createElement('p');
    descricao.textContent = produto.descricao;

    const preco = document.createElement('strong');
    preco.textContent = Number(produto.preco).toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    });

    const estoque = document.createElement('p');
    estoque.className = 'product-stock';
    estoque.textContent = `Disponíveis: ${Number(produto.estoque)}`;

    const adicionarProduto = document.createElement('button');
    adicionarProduto.textContent = "Adicionar ao carrinho";

    adicionarProduto.addEventListener("click", async () => {
        if (!cliente) {
            window.location.href = "../formularios/login.html"
            return;
        }

        const API_CARRINHO = `http://localhost:3000/carrinhos/cliente/${cliente.id}`;
        const resposta_car = await fetch(API_CARRINHO);
        const carrinho = await resposta_car.json();

        const API_ITENS_CARRINHO = `http://localhost:3000/itens-carrinho/`;
        const resposta_ic = await fetch(API_ITENS_CARRINHO, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                id_carrinho: carrinho.id,
                id_produto: produto.id,
                quantidade: 1
            })
        });

        const itens = await resposta_ic.json();
        if (!resposta_ic.ok) {
            throw new Error(itens.msg || "Não foi possível adicionar o produto ao carrinho");
        }
        await atualizarContadorCarrinho(cliente);
    });

    let visual = document.createElement('div');
    visual.className = 'product-visual';
    visual.textContent = '🌿';

    if (produto.imagem_url) {
        visual = document.createElement('img');
        visual.src = produto.imagem_url;
        visual.alt = produto.nome;
    }

    card.append(visual, nome, descricao, preco, estoque, adicionarProduto);
    return card;
}

function renderizarProdutos() {
    const termo = buscaProdutos.value.trim().toLocaleLowerCase("pt-BR");
    const categoriaSelecionada = filtroCategoria.value;
    let quantidadeResultados = 0;
    lista.replaceChildren();

    categoriasCatalogo.forEach(categoria => {
        if (categoriaSelecionada && String(categoria.id) !== categoriaSelecionada) {
            return;
        }

        const secao = document.createElement('section');

        const nome = document.createElement('h2');
        nome.textContent = categoria.nome;

        const produtosCategoria = produtosCatalogo.filter(
            produto => Number(produto.id_categoria) === Number(categoria.id)
                && `${produto.nome} ${produto.descricao}`.toLocaleLowerCase("pt-BR").includes(termo)
        );

        if (produtosCategoria.length === 0) return;

        secao.append(nome);
        produtosCategoria.forEach(produto => {
            secao.append(criarCard(produto));
        })

        lista.append(secao);
        quantidadeResultados += produtosCategoria.length;
    });

    mensagem.textContent = quantidadeResultados
        ? ""
        : "Nenhum produto encontrado com esses filtros.";
}

async function carregarProdutos() {
    try {
        const [respostaProdutos, respostaCategorias] = await Promise.all([
            fetch(API_PRODUTOS),
            fetch(API_CATEGORIAS)
        ]);
        if (!respostaProdutos.ok || !respostaCategorias.ok) {
            throw new Error("A API não conseguiu carregar produtos e categorias.");
        }

        [produtosCatalogo, categoriasCatalogo] = await Promise.all([
            respostaProdutos.json(),
            respostaCategorias.json()
        ]);

        if (!Array.isArray(produtosCatalogo) || !Array.isArray(categoriasCatalogo)) {
            throw new Error("A API retornou dados inválidos para o catálogo.");
        }

        categoriasCatalogo.forEach(categoria => {
            const opcao = document.createElement("option");
            opcao.value = String(categoria.id);
            opcao.textContent = categoria.nome;
            filtroCategoria.append(opcao);
        });

        renderizarProdutos();
    } catch (erro) {
        console.error("Erro ao carregar produtos e categorias:", erro);
        mensagem.textContent = "Não foi possível carregar o catálogo. Verifique se a API está em execução.";
    }
}

buscaProdutos.addEventListener("input", renderizarProdutos);
filtroCategoria.addEventListener("change", renderizarProdutos);

carregarProdutos();
