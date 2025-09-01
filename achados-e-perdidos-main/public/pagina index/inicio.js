const botaoMenu = document.getElementById("btn-menu");
const menuLateral = document.getElementById("menuLateral");

botaoMenu.addEventListener("click", () => {
  if (window.innerWidth <= 900) {
    // Mobile: abre/fecha menu lateral sobre o conteúdo
    menuLateral.classList.toggle("aberto");
  } else {
    // Desktop: mostra/esconde menu lateral
    menuLateral.classList.toggle("escondido");
  }
});

// Fecha menu lateral mobile ao clicar fora dele
document.addEventListener("click", (e) => {
  if (window.innerWidth <= 900) {
    if (!menuLateral.contains(e.target) && !botaoMenu.contains(e.target)) {
      menuLateral.classList.remove("aberto");
    }
  }
});

// Ajusta o menu lateral no redimensionamento da janela
window.addEventListener("resize", () => {
  if (window.innerWidth > 900) {
    menuLateral.classList.remove("aberto");
    menuLateral.classList.remove("escondido"); // Garante que o menu fique visível no desktop
  } else {
    menuLateral.classList.remove("escondido");
  }
});

// Função para carregar estatísticas do dashboard
async function carregarEstatisticas() {
  try {
    const response = await fetch("http://localhost:3000/api/estatisticas");
    if (!response.ok) throw new Error("Erro ao buscar estatísticas");
    const data = await response.json();

    // Atualizar os valores no DOM
    document.getElementById("produtos-cadastrados").textContent =
      data.produtosCadastrados;
    document.getElementById("itens-devolvidos").textContent =
      data.itensDevolvidos;
    document.getElementById("usuarios-ativos").textContent = data.usuariosAtivos;
    document.getElementById("ultima-atualizacao").textContent =
      data.ultimaAtualizacao;
  } catch (error) {
    console.error("Erro ao carregar estatísticas:", error);
    document.getElementById("produtos-cadastrados").textContent = "Erro";
    document.getElementById("itens-devolvidos").textContent = "Erro";
    document.getElementById("usuarios-ativos").textContent = "Erro";
    document.getElementById("ultima-atualizacao").textContent = "Erro";
  }
}

// Função para carregar itens recentes perdidos
async function carregarItensRecentes() {
  try {
    const response = await fetch("http://localhost:3000/items");
    if (!response.ok) throw new Error("Erro ao buscar itens");
    const itens = await response.json();

    // Filtrar itens com status 'perdido', ordenar por data_encontro decrescente e limitar a 8
    const itensPerdidos = itens
      .filter((item) => item.status === "PENDENTE")
      .slice(0, 8);

    const gridItems = document.getElementById("grid-items");
    gridItems.innerHTML = ""; // Limpar o contêiner

    // Mapeamento de categorias para ícones do Font Awesome
    const iconesPorCategoria = {
      garrafa: "fa-solid fa-glass-water",
      casaco: "fa-solid fa-shirt",
      óculos: "fa-solid fa-glasses",
      estojo: "fa-solid fa-pencil",
      lancheira: "fa-solid fa-utensils",
      fone: "fa-solid fa-headphones",
      default: "fa-solid fa-box", // Ícone padrão para categorias não mapeadas
    };

    itensPerdidos.forEach((item) => {
      // Formatar a data para DD/MM/YYYY
      const data = new Date(item.data_encontro);
      const dataFormatada = `${String(data.getDate()).padStart(2, "0")}/${String(
        data.getMonth() + 1
      ).padStart(2, "0")}/${data.getFullYear()}`;

      // Determinar o ícone com base na categoria (ajuste conforme suas categorias reais)
      const categoria = item.categoria ? item.categoria.toLowerCase() : "default";
      const iconeClasse = iconesPorCategoria[categoria] || iconesPorCategoria.default;

      // Criar o elemento do item
      const cardItem = document.createElement("div");
      cardItem.className = "card-item";
      cardItem.innerHTML = `
        <div class="icon"><i class="${iconeClasse}"></i></div>
        <a href="#" class="item-title">${item.nome}</a>
        <p class="item-details">
          ${item.local} <span class="item-date">${dataFormatada}</span>
        </p>
      `;
      gridItems.appendChild(cardItem);
    });

    // Se não houver itens, exibir uma mensagem
    if (itensPerdidos.length === 0) {
      gridItems.innerHTML = '<p class="no-items">Nenhum item perdido recente encontrado.</p>';
    }
  } catch (error) {
    console.error("Erro ao carregar itens recentes:", error);
    document.getElementById("grid-items").innerHTML =
      '<p class="no-items">Erro ao carregar itens.</p>';
  }
}

// Carregar estatísticas e itens ao carregar a página
window.addEventListener("load", () => {
  carregarEstatisticas();
  carregarItensRecentes();
});