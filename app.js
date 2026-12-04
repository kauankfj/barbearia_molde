import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

// COLE AQUI a URL e a CHAVE PUBLICA do seu projeto Supabase.
const SUPABASE_URL = "https://pcbgjetxrpqnekyppyid.supabase.co";
const SUPABASE_PUBLIC_KEY = "sb_publishable_4RvnnA482ijpj0WG-jhW9A_-pMcfr5_";

const isConfigured = !SUPABASE_URL.startsWith("COLE_") && !SUPABASE_PUBLIC_KEY.startsWith("COLE_");
const supabase = isConfigured ? createClient(SUPABASE_URL, SUPABASE_PUBLIC_KEY) : null;

function message(text, type = "") {
  const el = document.querySelector("#form-message");
  if (el) { el.textContent = text; el.className = `form-message ${type}`; }
}
function checkConfig() {
  if (isConfigured) return true;
  message("Configure a URL e a chave pública no arquivo app.js antes de testar.", "error");
  return false;
}

const signup = document.querySelector("#signup-form");
signup?.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!checkConfig()) return;
  const nome = document.querySelector("#nome").value.trim();
  const telefone = document.querySelector("#telefone").value.trim();
  const email = document.querySelector("#email").value.trim();
  const password = document.querySelector("#senha").value;
  const button = signup.querySelector("button[type=submit]");
  button.disabled = true; button.textContent = "Cadastrando...";

  const { data, error } = await supabase.auth.signUp({
    email, password,
    options: { data: { nome, telefone } }
  });

  if (error) message(error.message, "error");
  else if (data.session) {
    const { error: profileError } = await supabase.from("clientes").insert({
      usuario_id: data.user.id, nome, telefone, email
    });
    if (profileError) message(`Conta criada, mas houve um erro ao salvar o perfil: ${profileError.message}`, "error");
    else window.location.href = "painel.html";
  } else {
    message("Conta criada! Confirme seu e-mail pelo link enviado. Depois, entre com sua conta para concluir seu perfil.", "success");
    signup.reset();
  }
  button.disabled = false; button.textContent = "Cadastrar";
});

const login = document.querySelector("#login-form");
login?.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!checkConfig()) return;
  const email = document.querySelector("#email").value.trim();
  const password = document.querySelector("#senha").value;
  const button = login.querySelector("button[type=submit]");
  button.disabled = true; button.textContent = "Entrando...";
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) message(error.message, "error");
  else {
    const user = data.user;
    const { data: existing, error: readError } = await supabase.from("clientes")
      .select("usuario_id").eq("usuario_id", user.id).maybeSingle();
    if (readError) message(readError.message, "error");
    else if (!existing) {
      const meta = user.user_metadata || {};
      const { error: insertError } = await supabase.from("clientes").insert({
        usuario_id: user.id, nome: meta.nome || user.email, telefone: meta.telefone || "", email: user.email
      });
      if (insertError) message(`Login feito, mas não foi possível criar seu perfil: ${insertError.message}`, "error");
      else window.location.href = "painel.html";
    } else window.location.href = "painel.html";
  }
  button.disabled = false; button.textContent = "Entrar";
});

if (document.querySelector("#client-name")) {
  async function loadCustomer() {
    if (!checkConfig()) return;
    const { data: auth, error: authError } = await supabase.auth.getUser();
    if (authError || !auth.user) { window.location.href = "login.html"; return; }
    const { data, error } = await supabase.from("clientes")
      .select("nome,email,telefone").eq("usuario_id", auth.user.id).single();
    if (error) { message(error.message, "error"); return; }
    document.querySelector("#client-name").textContent = (data.nome || "cliente").split(" ")[0];
    document.querySelector("#profile-name").textContent = data.nome || "—";
    document.querySelector("#profile-email").textContent = data.email || "—";
    document.querySelector("#profile-phone").textContent = data.telefone || "—";
  }
  loadCustomer();
  document.querySelector("#logout-button")?.addEventListener("click", async () => {
    await supabase.auth.signOut(); window.location.href = "index.html";
  });
}
