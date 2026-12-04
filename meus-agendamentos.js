import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

const SUPABASE_URL = "https://pcbgjetxrpqnekyppyid.supabase.co";
const SUPABASE_PUBLIC_KEY = "sb_publishable_4RvnnA482ijpj0WG-jhW9A_-pMcfr5_";

const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLIC_KEY);

const lista = document.querySelector("#lista-agendamentos");

// Formata a data para o padrão brasileiro
function formatarData(data) {
    const [ano, mes, dia] = data.split("-");
    return `${dia}/${mes}/${ano}`;
}

// Mostra os agendamentos
async function carregarAgendamentos() {
    lista.textContent = "Carregando seus agendamentos...";

    const { data: usuarioData, error: usuarioError } =
        await supabase.auth.getUser();

    if (usuarioError || !usuarioData.user) {
        window.location.href = "login.html";
        return;
    }

    const usuario = usuarioData.user;

    const { data, error } = await supabase
        .from("agendamentos")
        .select("*")
        .eq("usuario_id", usuario.id)
        .order("data_agendamento", { ascending: true });

    lista.replaceChildren();

    if (error) {
        lista.textContent = "Não foi possível carregar seus agendamentos.";
        console.error(error);
        return;
    }

    if (!data || data.length === 0) {
        lista.textContent = "Você ainda não possui agendamentos.";
        return;
    }

    data.forEach((agendamento) => {
        const card = document.createElement("div");

        card.style.borderTop = "1px solid #e3e7ea";
        card.style.padding = "18px 0";

        const titulo = document.createElement("h3");
        titulo.textContent = agendamento.servico;

        const dataTexto = document.createElement("p");
        dataTexto.textContent =
            "Data: " + formatarData(agendamento.data_agendamento);

        const horarioTexto = document.createElement("p");
        horarioTexto.textContent =
            "Horário: " + agendamento.horario.substring(0, 5);

        const status = document.createElement("p");
        status.textContent = "Status: " + agendamento.status;

        card.append(titulo, dataTexto, horarioTexto, status);

        if (agendamento.status !== "Cancelado") {
            const botao = document.createElement("button");

            botao.type = "button";
            botao.className = "button button-outline";
            botao.textContent = "Cancelar agendamento";

            botao.addEventListener("click", async () => {
                const confirmar = confirm(
                    "Tem certeza que deseja cancelar este agendamento?"
                );

                if (!confirmar) return;

                botao.disabled = true;
                botao.textContent = "Cancelando...";

                const { error } = await supabase
                    .from("agendamentos")
                    .update({ status: "Cancelado" })
                    .eq("id", agendamento.id)
                    .eq("usuario_id", usuario.id);

                if (error) {
                    alert("Não foi possível cancelar. Tente novamente.");
                    console.error(error);
                    botao.disabled = false;
                    botao.textContent = "Cancelar agendamento";
                    return;
                }

                alert("Agendamento cancelado!");
                carregarAgendamentos();
            });

            card.appendChild(botao);
        }

        lista.appendChild(card);
    });
}

carregarAgendamentos();
