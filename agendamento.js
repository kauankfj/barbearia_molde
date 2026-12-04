import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

const SUPABASE_URL = "https://pcbgjetxrpqnekyppyid.supabase.co";

// Cole aqui a mesma chave pública do seu app.js
const SUPABASE_PUBLIC_KEY = "sb_publishable_4RvnnA482ijpj0WG-jhW9A_-pMcfr5_";

const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLIC_KEY);

const form = document.querySelector("#booking-form");
const mensagem = document.querySelector("#form-message");
const campoData = document.querySelector("#data");
const campoHorario = document.querySelector("#horario");

const horarios = [
    "09:00", "10:00", "11:00", "13:00",
    "14:00", "15:00", "16:00", "17:00"
];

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

// Busca os horários já reservados
async function carregarHorarios() {
    const dataEscolhida = campoData.value;

    campoHorario.innerHTML = '<option value="">Carregando horários...</option>';
    campoHorario.disabled = true;

    if (!dataEscolhida) {
        campoHorario.innerHTML = '<option value="">Escolha uma data primeiro</option>';
        return;
    }

    const { data, error } = await supabase
        .from("agendamentos")
        .select("horario")
        .eq("data_agendamento", dataEscolhida)
        .neq("status", "Cancelado");

    if (error) {
        campoHorario.innerHTML = '<option value="">Erro ao carregar horários</option>';
        console.error(error);
        return;
    }

    const ocupados = data.map(item => item.horario.substring(0, 5));
    const disponiveis = horarios.filter(horario => !ocupados.includes(horario));

    campoHorario.innerHTML = "";

    if (disponiveis.length === 0) {
        campoHorario.innerHTML = '<option value="">Todos os horários estão ocupados</option>';
        return;
    }

    campoHorario.innerHTML = '<option value="">Selecione um horário</option>';

    disponiveis.forEach(horario => {
        const opcao = document.createElement("option");
        opcao.value = horario;
        opcao.textContent = horario;
        campoHorario.appendChild(opcao);
    });

    campoHorario.disabled = false;
}

// Atualiza os horários quando a data muda
campoData.addEventListener("change", carregarHorarios);

// Salva o agendamento
form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const botao = form.querySelector("button[type='submit']");
    botao.disabled = true;
    mensagem.textContent = "Salvando agendamento...";

    const usuario = await verificarLogin();

    if (!usuario) return;

    const servico = document.querySelector("#servico").value;
    const data = campoData.value;
    const horario = campoHorario.value;

    if (!data || !horario || data < dataAtual()) {
        mensagem.textContent = "Confira a data e o horário escolhidos.";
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
            mensagem.textContent = "Esse horário acabou de ser reservado. Escolha outro.";
        } else {
            mensagem.textContent = "Erro ao agendar: " + error.message;
        }

        botao.disabled = false;
        await carregarHorarios();
        return;
    }

    mensagem.textContent = "Agendamento realizado com sucesso!";
    form.reset();
    campoData.min = dataAtual();

    campoHorario.innerHTML = '<option value="">Escolha uma data primeiro</option>';
    campoHorario.disabled = false;

    botao.disabled = false;
});

// Verifica a conta ao abrir a página
verificarLogin();
