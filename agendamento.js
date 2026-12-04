import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

// Conexão com o Supabase
const SUPABASE_URL = "https://pcbgjetxrpqnekyppyid.supabase.co";
const SUPABASE_PUBLIC_KEY = "sb_publishable_4RvnnA482ijpj0WG-jhW9A_-pMcfr5_";

const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLIC_KEY);

// Elementos da página
const form = document.querySelector("#booking-form");
const mensagem = document.querySelector("#form-message");
const campoData = document.querySelector("#data");

// Impede escolher datas anteriores a hoje
function dataAtual() {
    const hoje = new Date();
    const ano = hoje.getFullYear();
    const mes = String(hoje.getMonth() + 1).padStart(2, "0");
    const dia = String(hoje.getDate()).padStart(2, "0");

    return `${ano}-${mes}-${dia}`;
}

campoData.min = dataAtual();

// Verifica se o cliente está logado
async function verificarLogin() {
    const { data, error } = await supabase.auth.getUser();

    if (error || !data.user) {
        window.location.href = "login.html";
        return null;
    }

    return data.user;
}

// Envia o agendamento
form.addEventListener("submit", async (event) => {
    event.preventDefault();

    mensagem.textContent = "Salvando agendamento...";
    mensagem.className = "form-message";

    const botao = form.querySelector("button[type='submit']");
    botao.disabled = true;

    const usuario = await verificarLogin();

    if (!usuario) return;

    const servico = document.querySelector("#servico").value;
    const data = campoData.value;
    const horario = document.querySelector("#horario").value;

    if (data < dataAtual()) {
        mensagem.textContent = "Escolha uma data válida.";
        mensagem.className = "form-message error";
        botao.disabled = false;
        return;
    }

    const { error } = await supabase
        .from("agendamentos")
        .insert({
            usuario_id: usuario.id,
            servico: servico,
            data_agendamento: data,
            horario: horario
        });

    if (error) {
        if (error.code === "23505") {
            mensagem.textContent = "Esse horário já foi reservado. Escolha outro.";
        } else {
            mensagem.textContent = "Erro ao agendar: " + error.message;
        }

        mensagem.className = "form-message error";

    } else {
        mensagem.textContent = "Agendamento realizado com sucesso!";
        mensagem.className = "form-message success";

        form.reset();
        campoData.min = dataAtual();
    }

    botao.disabled = false;
});

// Verifica a conta ao abrir a página
verificarLogin();
