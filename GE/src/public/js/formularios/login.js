const formulario = document.querySelector("#formLogin");
const email = document.querySelector("#email");
const senha = document.querySelector("#senha");
const mensagem = document.querySelector("#mensagemLogin");

document.querySelectorAll("[data-toggle-password]").forEach((botao) => {
    const campoSenha = document.getElementById(botao.dataset.togglePassword);

    if (!campoSenha) {
        return;
    }

    botao.addEventListener("click", () => {
        const mostrarSenha = campoSenha.type === "password";
        campoSenha.type = mostrarSenha ? "text" : "password";
        botao.textContent = mostrarSenha ? "Ocultar" : "Mostrar";
        botao.setAttribute("aria-label", `${mostrarSenha ? "Ocultar" : "Mostrar"} senha`);
        botao.setAttribute("aria-pressed", String(mostrarSenha));
    });
});

formulario.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    const dados = {
        email: email.value.trim(),
        senha: senha.value
    };

    mensagem.textContent = "Entrando...";
    mensagem.className = "";

    try {
        const resposta = await fetch("http://localhost:3000/clientes/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(dados)
        });

        const resultado = await resposta.json();

        if (!resposta.ok) {
            mensagem.textContent = resultado.msg || "Email ou senha inválidos.";
            mensagem.className = "erro";
            return;
        }

        localStorage.setItem("cliente", JSON.stringify(resultado.cliente));
        mensagem.textContent = "Login realizado com sucesso!";
        mensagem.className = "sucesso";

        formulario.reset();

        setTimeout(() => {
            window.location.href = "../index.html";
        }, 1000);

    } catch (erro) {
        mensagem.textContent = "Não foi possível conectar à API.";
        mensagem.className = "erro";
    }
});